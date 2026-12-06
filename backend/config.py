"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import date


def _parse_origins(raw: str) -> list[str]:
    origins = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]


@dataclass(frozen=True)
class Settings:
    app_name: str = "RateReplay API"
    app_version: str = "1.0.0"
    frankfurter_base_url: str = os.getenv(
        "FRANKFURTER_BASE_URL", "https://api.frankfurter.dev/v1"
    ).rstrip("/")
    frankfurter_timeout_seconds: float = float(
        os.getenv("FRANKFURTER_TIMEOUT_SECONDS", "10.0")
    )
    max_fallback_days: int = 7
    max_timeseries_days: int = int(os.getenv("MAX_TIMESERIES_DAYS", "1826"))
    min_supported_date: date = date(1999, 1, 4)
    allowed_origins: tuple[str, ...] = tuple(
        _parse_origins(
            os.getenv(
                "ALLOWED_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
            )
        )
    )
    allowed_origin_regex: str | None = (
        os.getenv("ALLOWED_ORIGIN_REGEX", "").strip() or None
    )


settings = Settings()
