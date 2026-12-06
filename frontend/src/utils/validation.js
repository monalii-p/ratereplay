export const MIN_HISTORICAL_DATE = "1999-01-04";

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function validateSimulationForm({
  invoiceAmountUsd,
  paymentDateA,
  paymentDateB,
  budgetInr,
}) {
  const errors = {};
  const today = getTodayIsoDate();

  const usd = Number(invoiceAmountUsd);
  if (!invoiceAmountUsd || !Number.isFinite(usd) || usd <= 0) {
    errors.invoiceAmountUsd = "Enter a valid USD invoice amount greater than zero.";
  } else if (usd > 1_000_000_000) {
    errors.invoiceAmountUsd = "Invoice amount cannot exceed $1,000,000,000.";
  }

  const budget = Number(budgetInr);
  if (!budgetInr || !Number.isFinite(budget) || budget <= 0) {
    errors.budgetInr = "Enter a valid INR budget greater than zero.";
  } else if (budget > 100_000_000_000) {
    errors.budgetInr = "Budget cannot exceed ₹100,000,000,000.";
  }

  if (!paymentDateA) {
    errors.paymentDateA = "Select a historical payment date for Scenario A.";
  } else if (paymentDateA > today) {
    errors.paymentDateA = "Future payment dates are not allowed.";
  } else if (paymentDateA < MIN_HISTORICAL_DATE) {
    errors.paymentDateA = `Date must be on or after ${MIN_HISTORICAL_DATE}.`;
  }

  if (!paymentDateB) {
    errors.paymentDateB = "Select a historical payment date for Scenario B.";
  } else if (paymentDateB > today) {
    errors.paymentDateB = "Future payment dates are not allowed.";
  } else if (paymentDateB < MIN_HISTORICAL_DATE) {
    errors.paymentDateB = `Date must be on or after ${MIN_HISTORICAL_DATE}.`;
  }

  if (paymentDateA && paymentDateB && paymentDateA === paymentDateB) {
    errors.paymentDateB = "Payment Date B must be different from Payment Date A.";
  }

  return errors;
}
