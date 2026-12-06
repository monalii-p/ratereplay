"""Frankfurter API client and historical USD-to-INR rate resolution."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation
from typing import Any

import httpx

from config import settings


class ExchangeRateError(Exception):
    """Base error raised when historical exchange rates cannot be retrieved."""


class NoExchangeRateAvailableError(ExchangeRateError):
    """Raised when no published observation satisfies the 7-day lookback policy."""


class ExchangeRateUpstreamError(ExchangeRateError):
    """Raised when the upstream Frankfurter API times out, errors, or returns malformed data."""


@dataclass(frozen=True)
class RateObservation:
    """Resolved historical USD-to-INR exchange-rate observation."""

    requested_date: date
    effective_date: date
    rate: Decimal
    used_fallback: bool
    fallback_days: int


class FrankfurterClient:
    """Async client for fetching historical USD-to-INR exchange rates from Frankfurter."""

    def __init__(
        self,
        base_url: str | None = None,
        timeout_seconds: float | None = None,
        max_fallback_days: int | None = None,
        client: httpx.AsyncClient | None = None,
    ) -> None:
        self.base_url = (base_url or settings.frankfurter_base_url).rstrip("/")
        self.timeout_seconds = (
            timeout_seconds
            if timeout_seconds is not None
            else settings.frankfurter_timeout_seconds
        )
        self.max_fallback_days = (
            max_fallback_days
            if max_fallback_days is not None
            else settings.max_fallback_days
        )
        self._client = client

    async def _get_json(self, path: str, params: dict[str, str]) -> dict[str, Any]:
        url = f"{self.base_url}/{path.lstrip('/')}"
        try:
            if self._client is not None:
                response = await self._client.get(url, params=params)
            else:
                async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                    response = await client.get(url, params=params)
        except httpx.TimeoutException as exc:
            raise ExchangeRateUpstreamError(
                "The Frankfurter exchange-rate service timed out. Please retry in a moment."
            ) from exc
        except httpx.RequestError as exc:
            raise ExchangeRateUpstreamError(
                "Unable to reach the Frankfurter exchange-rate service. Please check connectivity and try again."
            ) from exc

        if response.status_code == 404:
            raise NoExchangeRateAvailableError(
                "No published USD-to-INR exchange-rate observations were found for the requested period."
            )

        if response.status_code >= 400:
            raise ExchangeRateUpstreamError(
                f"Frankfurter API returned an unexpected status ({response.status_code}). Please try again."
            )

        try:
            data = response.json()
        except ValueError as exc:
            raise ExchangeRateUpstreamError(
                "Received invalid JSON from the Frankfurter exchange-rate service."
            ) from exc

        if not isinstance(data, dict) or "rates" not in data:
            raise ExchangeRateUpstreamError(
                "Frankfurter API response is missing expected exchange-rate data."
            )

        return data

    @staticmethod
    def _parse_rate(raw_value: Any) -> Decimal:
        try:
            parsed = Decimal(str(raw_value))
        except (InvalidOperation, TypeError, ValueError) as exc:
            raise ExchangeRateUpstreamError(
                f"Received an invalid exchange-rate value: {raw_value!r}"
            ) from exc
        if not parsed.is_finite() or parsed <= Decimal("0"):
            raise ExchangeRateUpstreamError(
                f"Received a non-positive exchange-rate value: {raw_value!r}"
            )
        return parsed

    @classmethod
    def _extract_dated_rates(
        cls,
        payload: dict[str, Any],
        symbol: str,
    ) -> dict[date, Decimal]:
        raw_rates = payload.get("rates")
        if not isinstance(raw_rates, dict):
            raise ExchangeRateUpstreamError("Unexpected 'rates' structure in API response.")

        extracted: dict[date, Decimal] = {}

        # Single-date endpoint shape: {"date": "2025-01-02", "rates": {"INR": 85.582}}
        if symbol in raw_rates and not isinstance(raw_rates[symbol], dict):
            date_str = payload.get("date")
            if not isinstance(date_str, str):
                raise ExchangeRateUpstreamError("Missing observation date in API response.")
            try:
                obs_date = date.fromisoformat(date_str)
            except ValueError as exc:
                raise ExchangeRateUpstreamError(
                    f"Invalid observation date returned by API: {date_str!r}"
                ) from exc
            extracted[obs_date] = cls._parse_rate(raw_rates[symbol])
            return extracted

        # Range endpoint shape: {"rates": {"2025-01-02": {"INR": 85.582}, ...}}
        for date_str, currencies in raw_rates.items():
            if not isinstance(currencies, dict) or symbol not in currencies:
                continue
            try:
                obs_date = date.fromisoformat(date_str)
            except ValueError:
                continue
            extracted[obs_date] = cls._parse_rate(currencies[symbol])

        return extracted

    async def get_rate_for_date(
        self,
        requested_date: date,
        base: str = "USD",
        symbol: str = "INR",
    ) -> RateObservation:
        """Resolve the USD-to-INR rate for requested_date using a <=7-day backward fallback."""
        window_start = max(
            settings.min_supported_date,
            requested_date - timedelta(days=self.max_fallback_days),
        )
        path = (
            requested_date.isoformat()
            if window_start == requested_date
            else f"{window_start.isoformat()}..{requested_date.isoformat()}"
        )

        payload = await self._get_json(path, params={"base": base, "symbols": symbol})
        dated_rates = self._extract_dated_rates(payload, symbol=symbol)

        # Enforce missing-date policy: never use a future observation or one older than max_fallback_days.
        eligible: dict[date, Decimal] = {
            obs_date: rate
            for obs_date, rate in dated_rates.items()
            if obs_date <= requested_date
            and (requested_date - obs_date).days <= self.max_fallback_days
        }

        if not eligible:
            raise NoExchangeRateAvailableError(
                f"No published {base}-to-{symbol} exchange rate is available on "
                f"{requested_date.isoformat()} or within the preceding {self.max_fallback_days} calendar days."
            )

        effective_date = max(eligible.keys())
        fallback_days = (requested_date - effective_date).days
        return RateObservation(
            requested_date=requested_date,
            effective_date=effective_date,
            rate=eligible[effective_date],
            used_fallback=effective_date != requested_date,
            fallback_days=fallback_days,
        )

    async def get_timeseries(
        self,
        start_date: date,
        end_date: date,
        base: str = "USD",
        symbol: str = "INR",
    ) -> list[tuple[date, Decimal]]:
        """Fetch chronological historical exchange-rate observations for [start_date, end_date]."""
        path = (
            start_date.isoformat()
            if start_date == end_date
            else f"{start_date.isoformat()}..{end_date.isoformat()}"
        )
        try:
            payload = await self._get_json(path, params={"base": base, "symbols": symbol})
        except NoExchangeRateAvailableError:
            return []

        dated_rates = self._extract_dated_rates(payload, symbol=symbol)
        return sorted(
            (obs_date, rate)
            for obs_date, rate in dated_rates.items()
            if start_date <= obs_date <= end_date
        )
