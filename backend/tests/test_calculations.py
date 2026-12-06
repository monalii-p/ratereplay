"""Unit and integration tests for RateReplay calculations, Frankfurter fallback policy, and FastAPI endpoints."""

from __future__ import annotations

import asyncio
from datetime import date, timedelta
from decimal import Decimal

import httpx
import pytest
from fastapi.testclient import TestClient

from main import app, get_exchange_rate_client
from services.calculations import (
    build_comparison_insights,
    determine_budget_status,
    evaluate_scenario,
    quantize_inr,
)
from services.exchange_rates import (
    ExchangeRateUpstreamError,
    FrankfurterClient,
    NoExchangeRateAvailableError,
    RateObservation,
)


def _make_mock_client(handler) -> FrankfurterClient:
    transport = httpx.MockTransport(handler)
    async_client = httpx.AsyncClient(transport=transport, base_url="https://api.frankfurter.dev/v1")
    return FrankfurterClient(client=async_client)


def test_basic_currency_conversion_and_rounding() -> None:
    obs = RateObservation(
        requested_date=date(2025, 1, 15),
        effective_date=date(2025, 1, 15),
        rate=Decimal("86.4325"),
        used_fallback=False,
        fallback_days=0,
    )
    result = evaluate_scenario(
        scenario_label="Scenario A",
        observation=obs,
        invoice_amount_usd=Decimal("1000.00"),
        budget_inr=Decimal("90000.00"),
    )
    assert result.inr_cost == Decimal("86432.50")
    assert result.exchange_rate == Decimal("86.4325")
    assert result.used_fallback is False
    assert result.fallback_note is None

    # Verify half-up rounding at .005 boundary
    assert quantize_inr(Decimal("100.005")) == Decimal("100.01")


def test_positive_budget_difference_within_budget() -> None:
    obs = RateObservation(
        requested_date=date(2025, 2, 3),
        effective_date=date(2025, 2, 3),
        rate=Decimal("87.00"),
        used_fallback=False,
        fallback_days=0,
    )
    result = evaluate_scenario(
        scenario_label="Scenario A",
        observation=obs,
        invoice_amount_usd=Decimal("1000"),
        budget_inr=Decimal("90000"),
    )
    assert result.inr_cost == Decimal("87000.00")
    assert result.budget_difference == Decimal("3000.00")
    assert result.budget_status == "Within Budget"


def test_negative_budget_difference_over_budget() -> None:
    obs = RateObservation(
        requested_date=date(2025, 2, 10),
        effective_date=date(2025, 2, 10),
        rate=Decimal("87.50"),
        used_fallback=False,
        fallback_days=0,
    )
    result = evaluate_scenario(
        scenario_label="Scenario B",
        observation=obs,
        invoice_amount_usd=Decimal("1000"),
        budget_inr=Decimal("85000"),
    )
    assert result.inr_cost == Decimal("87500.00")
    assert result.budget_difference == Decimal("-2500.00")
    assert result.budget_status == "Over Budget"


def test_exactly_on_budget_condition() -> None:
    obs = RateObservation(
        requested_date=date(2025, 2, 11),
        effective_date=date(2025, 2, 11),
        rate=Decimal("85.00"),
        used_fallback=False,
        fallback_days=0,
    )
    result = evaluate_scenario(
        scenario_label="Scenario A",
        observation=obs,
        invoice_amount_usd=Decimal("1000"),
        budget_inr=Decimal("85000"),
    )
    assert result.inr_cost == Decimal("85000.00")
    assert result.budget_difference == Decimal("0.00")
    assert result.budget_status == "Exactly on Budget"
    assert determine_budget_status(Decimal("0.00")) == "Exactly on Budget"


def test_cost_difference_and_insights_between_scenarios() -> None:
    obs_a = RateObservation(
        requested_date=date(2025, 1, 10),
        effective_date=date(2025, 1, 10),
        rate=Decimal("85.00"),
        used_fallback=False,
        fallback_days=0,
    )
    obs_b = RateObservation(
        requested_date=date(2025, 2, 10),
        effective_date=date(2025, 2, 10),
        rate=Decimal("87.55"),
        used_fallback=False,
        fallback_days=0,
    )
    scenario_a = evaluate_scenario("Scenario A", obs_a, Decimal("1000"), Decimal("86000"))
    scenario_b = evaluate_scenario("Scenario B", obs_b, Decimal("1000"), Decimal("86000"))
    insights = build_comparison_insights(scenario_a, scenario_b)

    assert insights.cost_difference_inr == Decimal("2550.00")
    assert insights.absolute_cost_difference_inr == Decimal("2550.00")
    assert insights.percentage_cost_difference == Decimal("3.00")
    assert insights.cheaper_scenario == "Scenario A"
    assert insights.budget_outcome_changed is True
    assert "increased the invoice cost by ₹2,550.00" in insights.explanation
    assert "Scenario A fits within the budget, while Scenario B exceeds it." in insights.explanation

    # Reverse order: Scenario B cheaper
    insights_rev = build_comparison_insights(scenario_b, scenario_a)
    assert insights_rev.cost_difference_inr == Decimal("-2550.00")
    assert insights_rev.cheaper_scenario == "Scenario B"
    assert "reduced the invoice cost by ₹2,550.00" in insights_rev.explanation


def test_weekend_fallback_uses_preceding_friday_and_never_future() -> None:
    # Sunday 2025-01-19 -> Friday 2025-01-17 (2 days earlier).
    # Even if response erroneously included Monday 2025-01-20, client must ignore future dates.
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "base": "USD",
                "start_date": "2025-01-12",
                "end_date": "2025-01-19",
                "rates": {
                    "2025-01-16": {"INR": 86.41},
                    "2025-01-17": {"INR": 86.52},
                    "2025-01-20": {"INR": 86.99},
                },
            },
        )

    client = _make_mock_client(handler)
    obs = asyncio.run(client.get_rate_for_date(date(2025, 1, 19)))

    assert obs.requested_date == date(2025, 1, 19)
    assert obs.effective_date == date(2025, 1, 17)
    assert obs.rate == Decimal("86.52")
    assert obs.used_fallback is True
    assert obs.fallback_days == 2


def test_fallback_older_than_7_days_raises_error() -> None:
    # Requesting 2025-01-19 when the latest observation is 2025-01-11 (8 days earlier) must fail.
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "base": "USD",
                "start_date": "2025-01-12",
                "end_date": "2025-01-19",
                "rates": {
                    "2025-01-11": {"INR": 85.95},
                },
            },
        )

    client = _make_mock_client(handler)
    with pytest.raises(NoExchangeRateAvailableError):
        asyncio.run(client.get_rate_for_date(date(2025, 1, 19)))


def test_fallback_older_than_7_days_returns_422_via_api() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(404, json={"message": "not found"})

    app.dependency_overrides[get_exchange_rate_client] = lambda: _make_mock_client(handler)
    try:
        with TestClient(app) as test_client:
            resp = test_client.post(
                "/api/compare",
                json={
                    "invoice_amount_usd": "1000",
                    "payment_date_a": "2025-01-15",
                    "payment_date_b": "2025-01-20",
                    "budget_inr": "90000",
                },
            )
        assert resp.status_code == 422
        assert "No published USD-to-INR" in resp.json()["detail"]
    finally:
        app.dependency_overrides.clear()


def test_invalid_inputs_rejected_by_api() -> None:
    future_date = (date.today() + timedelta(days=5)).isoformat()
    with TestClient(app) as test_client:
        # 1. Negative / zero invoice amount
        r1 = test_client.post(
            "/api/compare",
            json={
                "invoice_amount_usd": "0",
                "payment_date_a": "2025-01-10",
                "payment_date_b": "2025-01-20",
                "budget_inr": "90000",
            },
        )
        assert r1.status_code == 422

        # 2. Negative budget
        r2 = test_client.post(
            "/api/compare",
            json={
                "invoice_amount_usd": "1000",
                "payment_date_a": "2025-01-10",
                "payment_date_b": "2025-01-20",
                "budget_inr": "-500",
            },
        )
        assert r2.status_code == 422

        # 3. Identical dates
        r3 = test_client.post(
            "/api/compare",
            json={
                "invoice_amount_usd": "1000",
                "payment_date_a": "2025-01-10",
                "payment_date_b": "2025-01-10",
                "budget_inr": "90000",
            },
        )
        assert r3.status_code == 422

        # 4. Future date
        r4 = test_client.post(
            "/api/compare",
            json={
                "invoice_amount_usd": "1000",
                "payment_date_a": "2025-01-10",
                "payment_date_b": future_date,
                "budget_inr": "90000",
            },
        )
        assert r4.status_code == 422

        # 5. Timeseries invalid range (start > end)
        r5 = test_client.get(
            "/api/timeseries",
            params={"start_date": "2025-02-10", "end_date": "2025-01-10"},
        )
        assert r5.status_code == 422

        # 6. Timeseries excessively large range (> 5 years)
        r6 = test_client.get(
            "/api/timeseries",
            params={"start_date": "2010-01-01", "end_date": "2025-01-01"},
        )
        assert r6.status_code == 422


def test_api_unavailable_returns_503() -> None:
    def timeout_handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("Simulated upstream timeout", request=request)

    client = _make_mock_client(timeout_handler)
    with pytest.raises(ExchangeRateUpstreamError):
        asyncio.run(client.get_rate_for_date(date(2025, 1, 15)))

    app.dependency_overrides[get_exchange_rate_client] = lambda: _make_mock_client(timeout_handler)
    try:
        with TestClient(app) as test_client:
            resp = test_client.post(
                "/api/compare",
                json={
                    "invoice_amount_usd": "1000",
                    "payment_date_a": "2025-01-10",
                    "payment_date_b": "2025-01-20",
                    "budget_inr": "90000",
                },
            )
            assert resp.status_code == 503
            assert "timed out" in resp.json()["detail"].lower()

            ts_resp = test_client.get(
                "/api/timeseries",
                params={"start_date": "2025-01-01", "end_date": "2025-01-31"},
            )
            assert ts_resp.status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_compare_and_status_endpoints_end_to_end_mocked() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        url_str = str(request.url)
        if "2025-01-12..2025-01-19" in url_str:
            return httpx.Response(
                200,
                json={
                    "base": "USD",
                    "rates": {"2025-01-17": {"INR": 86.50}},
                },
            )
        if "2025-01-03..2025-01-10" in url_str:
            return httpx.Response(
                200,
                json={
                    "base": "USD",
                    "rates": {"2025-01-10": {"INR": 85.00}},
                },
            )
        return httpx.Response(
            200,
            json={
                "base": "USD",
                "rates": {
                    "2025-01-10": {"INR": 85.00},
                    "2025-01-17": {"INR": 86.50},
                },
            },
        )

    app.dependency_overrides[get_exchange_rate_client] = lambda: _make_mock_client(handler)
    try:
        with TestClient(app) as test_client:
            root_resp = test_client.get("/")
            assert root_resp.status_code == 200
            assert root_resp.json()["status"] == "ok"

            health_resp = test_client.get("/api/health")
            assert health_resp.status_code == 200
            assert health_resp.json()["status"] == "healthy"

            compare_resp = test_client.post(
                "/api/compare",
                json={
                    "invoice_amount_usd": "1000",
                    "payment_date_a": "2025-01-10",
                    "payment_date_b": "2025-01-19",
                    "budget_inr": "86000",
                },
            )
            assert compare_resp.status_code == 200
            data = compare_resp.json()
            assert data["scenario_a"]["inr_cost"] == "85000.00"
            assert data["scenario_a"]["budget_status"] == "Within Budget"
            assert data["scenario_a"]["used_fallback"] is False
            assert data["scenario_b"]["effective_date"] == "2025-01-17"
            assert data["scenario_b"]["used_fallback"] is True
            assert data["scenario_b"]["inr_cost"] == "86500.00"
            assert data["scenario_b"]["budget_status"] == "Over Budget"
            assert data["insights"]["cost_difference_inr"] == "1500.00"
            assert data["insights"]["cheaper_scenario"] == "Scenario A"
            assert data["insights"]["budget_outcome_changed"] is True

            ts_resp = test_client.get(
                "/api/timeseries",
                params={"start_date": "2025-01-10", "end_date": "2025-01-19"},
            )
            assert ts_resp.status_code == 200
            ts_data = ts_resp.json()
            assert ts_data["count"] == 2
            assert ts_data["rates"][0]["date"] == "2025-01-10"
            assert ts_data["rates"][1]["rate"] == "86.5"
    finally:
        app.dependency_overrides.clear()
