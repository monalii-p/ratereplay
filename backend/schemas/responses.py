"""Response schemas for RateReplay API endpoints."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, Field


BudgetStatus = Literal["Within Budget", "Over Budget", "Exactly on Budget"]
CheaperScenario = Literal["Scenario A", "Scenario B", "Equal"]


class ScenarioResult(BaseModel):
    """Calculated financial outcome for a single payment date scenario."""

    scenario_label: str
    requested_date: date
    effective_date: date
    used_fallback: bool
    fallback_days: int = Field(..., ge=0)
    fallback_note: Optional[str] = None
    exchange_rate: Decimal
    invoice_amount_usd: Decimal
    inr_cost: Decimal
    budget_inr: Decimal
    budget_difference: Decimal
    budget_status: BudgetStatus


class ComparisonInsights(BaseModel):
    """Comparative financial insights across Scenario A and Scenario B."""

    cost_difference_inr: Decimal
    absolute_cost_difference_inr: Decimal
    percentage_cost_difference: Decimal
    cheaper_scenario: CheaperScenario
    budget_outcome_changed: bool
    explanation: str


class CompareResponse(BaseModel):
    """Full comparison result returned by POST /api/compare."""

    scenario_a: ScenarioResult
    scenario_b: ScenarioResult
    insights: ComparisonInsights
    data_source: str = "Frankfurter API (European Central Bank reference rates)"
    disclaimer: str = (
        "Historical reference exchange rates are for simulation and educational analysis only. "
        "They do not represent guaranteed bank execution rates and exclude bank spreads, "
        "remittance fees, GST, and taxes."
    )


class TimeSeriesPoint(BaseModel):
    """Single historical exchange-rate observation."""

    date: date
    rate: Decimal


class TimeSeriesResponse(BaseModel):
    """Historical USD-to-INR time-series payload returned by GET /api/timeseries."""

    base: str = "USD"
    target: str = "INR"
    start_date: date
    end_date: date
    count: int
    rates: list[TimeSeriesPoint]
    data_source: str = "Frankfurter API (European Central Bank reference rates)"
