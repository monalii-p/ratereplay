"""Request schemas and input validation for RateReplay."""

from __future__ import annotations

from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator, model_validator

from config import settings


class CompareRequest(BaseModel):
    """Payload for comparing two historical USD-to-INR invoice payment dates."""

    invoice_amount_usd: Decimal = Field(
        ...,
        gt=Decimal("0"),
        le=Decimal("1000000000"),
        description="Supplier invoice amount in US Dollars (must be greater than zero).",
    )
    payment_date_a: date = Field(
        ...,
        description="First historical payment date (YYYY-MM-DD).",
    )
    payment_date_b: date = Field(
        ...,
        description="Second historical payment date (YYYY-MM-DD).",
    )
    budget_inr: Decimal = Field(
        ...,
        gt=Decimal("0"),
        le=Decimal("100000000000"),
        description="Allocated budget in Indian Rupees (must be greater than zero).",
    )

    @field_validator("invoice_amount_usd", "budget_inr")
    @classmethod
    def check_finite_decimal(cls, value: Decimal) -> Decimal:
        if not value.is_finite():
            raise ValueError("Amount must be a valid finite number.")
        return value

    @field_validator("payment_date_a", "payment_date_b")
    @classmethod
    def check_historical_date(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("Future payment dates are not allowed.")
        if value < settings.min_supported_date:
            raise ValueError(
                f"Historical exchange-rate data is only available from "
                f"{settings.min_supported_date.isoformat()} onward."
            )
        return value

    @model_validator(mode="after")
    def check_dates_differ(self) -> "CompareRequest":
        if self.payment_date_a == self.payment_date_b:
            raise ValueError("Payment Date B must be different from Payment Date A.")
        return self
