"""FastAPI entrypoint for the RateReplay backend."""

from __future__ import annotations

import asyncio
from datetime import date

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from schemas.requests import CompareRequest
from schemas.responses import CompareResponse, TimeSeriesPoint, TimeSeriesResponse
from services.calculations import build_comparison_insights, evaluate_scenario
from services.exchange_rates import (
    ExchangeRateUpstreamError,
    FrankfurterClient,
    NoExchangeRateAvailableError,
)

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Historical USD-to-INR currency exposure and payment decision simulator "
        "powered by Frankfurter reference rates."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_origin_regex=settings.allowed_origin_regex,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def get_exchange_rate_client() -> FrankfurterClient:
    """Dependency provider for the Frankfurter API client (overridable in tests)."""
    return FrankfurterClient()


@app.get("/", tags=["Status"])
async def root() -> dict[str, str]:
    """Basic API status message."""
    return {
        "service": settings.app_name,
        "status": "ok",
        "version": settings.app_version,
        "message": "RateReplay API is running. Visit /docs for OpenAPI documentation.",
    }


@app.get("/api/health", tags=["Status"])
async def health_check() -> dict[str, str]:
    """Backend health check endpoint for Render and monitoring."""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "data_provider": "Frankfurter API",
    }


@app.post("/api/compare", response_model=CompareResponse, tags=["Simulation"])
async def compare_scenarios(
    payload: CompareRequest,
    rate_client: FrankfurterClient = Depends(get_exchange_rate_client),
) -> CompareResponse:
    """Compare the INR cost and budget impact of paying a USD invoice on two historical dates."""
    try:
        obs_a, obs_b = await asyncio.gather(
            rate_client.get_rate_for_date(payload.payment_date_a),
            rate_client.get_rate_for_date(payload.payment_date_b),
        )
    except NoExchangeRateAvailableError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ExchangeRateUpstreamError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    scenario_a = evaluate_scenario(
        scenario_label="Scenario A",
        observation=obs_a,
        invoice_amount_usd=payload.invoice_amount_usd,
        budget_inr=payload.budget_inr,
    )
    scenario_b = evaluate_scenario(
        scenario_label="Scenario B",
        observation=obs_b,
        invoice_amount_usd=payload.invoice_amount_usd,
        budget_inr=payload.budget_inr,
    )
    insights = build_comparison_insights(scenario_a, scenario_b)

    return CompareResponse(
        scenario_a=scenario_a,
        scenario_b=scenario_b,
        insights=insights,
    )


@app.get("/api/timeseries", response_model=TimeSeriesResponse, tags=["Market Data"])
async def get_timeseries(
    start_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    rate_client: FrankfurterClient = Depends(get_exchange_rate_client),
) -> TimeSeriesResponse:
    """Return historical USD-to-INR exchange rates for the requested date range."""
    today = date.today()
    if start_date > end_date:
        raise HTTPException(
            status_code=422,
            detail="start_date must be on or before end_date.",
        )
    if end_date > today:
        raise HTTPException(
            status_code=422,
            detail="Future dates are not allowed in historical time-series requests.",
        )
    if start_date < settings.min_supported_date:
        raise HTTPException(
            status_code=422,
            detail=(
                f"Historical exchange-rate data is only available from "
                f"{settings.min_supported_date.isoformat()} onward."
            ),
        )
    span_days = (end_date - start_date).days
    if span_days > settings.max_timeseries_days:
        raise HTTPException(
            status_code=422,
            detail=(
                f"Requested date range ({span_days} days) exceeds the maximum allowed "
                f"window of {settings.max_timeseries_days} days."
            ),
        )

    try:
        points = await rate_client.get_timeseries(start_date, end_date)
    except ExchangeRateUpstreamError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return TimeSeriesResponse(
        start_date=start_date,
        end_date=end_date,
        count=len(points),
        rates=[TimeSeriesPoint(date=obs_date, rate=rate) for obs_date, rate in points],
    )
