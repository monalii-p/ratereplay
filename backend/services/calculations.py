"""Pure Decimal financial calculation logic for RateReplay."""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP

from schemas.responses import (
    BudgetStatus,
    CheaperScenario,
    ComparisonInsights,
    ScenarioResult,
)
from services.exchange_rates import RateObservation

INR_QUANTUM = Decimal("0.01")
PCT_QUANTUM = Decimal("0.01")


def quantize_inr(value: Decimal) -> Decimal:
    """Round an INR amount to 2 decimal places using standard half-up rounding."""
    return value.quantize(INR_QUANTUM, rounding=ROUND_HALF_UP)


def quantize_pct(value: Decimal) -> Decimal:
    """Round a percentage value to 2 decimal places."""
    return value.quantize(PCT_QUANTUM, rounding=ROUND_HALF_UP)


def format_inr_plain(amount: Decimal) -> str:
    """Format a quantized Decimal amount with comma grouping and two decimal places."""
    return f"₹{quantize_inr(amount):,.2f}"


def determine_budget_status(budget_difference: Decimal) -> BudgetStatus:
    """Classify budget outcome from Budget - INR Cost."""
    if budget_difference > Decimal("0"):
        return "Within Budget"
    if budget_difference < Decimal("0"):
        return "Over Budget"
    return "Exactly on Budget"


def evaluate_scenario(
    scenario_label: str,
    observation: RateObservation,
    invoice_amount_usd: Decimal,
    budget_inr: Decimal,
) -> ScenarioResult:
    """Compute INR invoice cost, budget difference, and budget status for one payment date."""
    inr_cost = quantize_inr(invoice_amount_usd * observation.rate)
    rounded_budget = quantize_inr(budget_inr)
    budget_difference = quantize_inr(rounded_budget - inr_cost)
    budget_status = determine_budget_status(budget_difference)

    fallback_note: str | None = None
    if observation.used_fallback:
        day_word = "day" if observation.fallback_days == 1 else "days"
        fallback_note = (
            f"No reference rate was published on {observation.requested_date.isoformat()} "
            f"(weekend or market holiday). Using the most recent preceding observation from "
            f"{observation.effective_date.isoformat()} ({observation.fallback_days} {day_word} earlier)."
        )

    return ScenarioResult(
        scenario_label=scenario_label,
        requested_date=observation.requested_date,
        effective_date=observation.effective_date,
        used_fallback=observation.used_fallback,
        fallback_days=observation.fallback_days,
        fallback_note=fallback_note,
        exchange_rate=observation.rate,
        invoice_amount_usd=invoice_amount_usd,
        inr_cost=inr_cost,
        budget_inr=rounded_budget,
        budget_difference=budget_difference,
        budget_status=budget_status,
    )


def _status_phrase(status: BudgetStatus) -> str:
    if status == "Within Budget":
        return "fits within the budget"
    if status == "Over Budget":
        return "exceeds it"
    return "matches the budget exactly"


def build_comparison_insights(
    scenario_a: ScenarioResult,
    scenario_b: ScenarioResult,
) -> ComparisonInsights:
    """Compute cost delta, cheaper scenario, budget impact, and dynamic explanation."""
    cost_difference = quantize_inr(scenario_b.inr_cost - scenario_a.inr_cost)
    abs_difference = quantize_inr(abs(cost_difference))

    if scenario_a.inr_cost > Decimal("0"):
        pct_difference = quantize_pct(
            (cost_difference / scenario_a.inr_cost) * Decimal("100")
        )
    else:
        pct_difference = Decimal("0.00")

    if cost_difference > Decimal("0"):
        cheaper_scenario: CheaperScenario = "Scenario A"
        cost_sentence = (
            f"Paying on Scenario B's date would have increased the invoice cost by "
            f"{format_inr_plain(abs_difference)} ({abs(pct_difference):.2f}%) compared with Scenario A."
        )
    elif cost_difference < Decimal("0"):
        cheaper_scenario = "Scenario B"
        cost_sentence = (
            f"Paying on Scenario B's date would have reduced the invoice cost by "
            f"{format_inr_plain(abs_difference)} ({abs(pct_difference):.2f}%) compared with Scenario A."
        )
    else:
        cheaper_scenario = "Equal"
        cost_sentence = (
            f"Both Scenario A and Scenario B produce the exact same invoice cost of "
            f"{format_inr_plain(scenario_a.inr_cost)}."
        )

    budget_outcome_changed = scenario_a.budget_status != scenario_b.budget_status

    if not budget_outcome_changed:
        if scenario_a.budget_status == "Within Budget":
            budget_sentence = "Both scenarios fit within your INR budget."
        elif scenario_a.budget_status == "Over Budget":
            budget_sentence = "Both scenarios exceed your INR budget."
        else:
            budget_sentence = "Both scenarios match your INR budget exactly."
    else:
        budget_sentence = (
            f"Scenario A {_status_phrase(scenario_a.budget_status)}, "
            f"while Scenario B {_status_phrase(scenario_b.budget_status)}."
        )

    return ComparisonInsights(
        cost_difference_inr=cost_difference,
        absolute_cost_difference_inr=abs_difference,
        percentage_cost_difference=pct_difference,
        cheaper_scenario=cheaper_scenario,
        budget_outcome_changed=budget_outcome_changed,
        explanation=f"{cost_sentence} {budget_sentence}",
    )
