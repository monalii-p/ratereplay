import { Calendar, DollarSign, IndianRupee, Loader2, Play, Sparkles } from "lucide-react";
import { formatINR, formatIndianScale, formatUSD } from "../utils/formatters";
import { MIN_HISTORICAL_DATE, getTodayIsoDate } from "../utils/validation";

const PRESETS = [
  {
    label: "Machinery Import ($10,000)",
    description: "Illustrative bill — compares Nov 2024 vs Feb 2025",
    values: {
      invoiceAmountUsd: "10000",
      paymentDateA: "2024-11-05",
      paymentDateB: "2025-02-05",
      budgetInr: "860000",
    },
  },
  {
    label: "Weekend Date Test ($5,000)",
    description: "Illustrative bill — shows how Sunday falls back to Friday",
    values: {
      invoiceAmountUsd: "5000",
      paymentDateA: "2025-01-10",
      paymentDateB: "2025-01-19",
      budgetInr: "430000",
    },
  },
  {
    label: "Bulk Stock Order ($15,000)",
    description: "Illustrative bill — compares mid-2024 vs Jan 2025",
    values: {
      invoiceAmountUsd: "15000",
      paymentDateA: "2024-06-14",
      paymentDateB: "2025-01-15",
      budgetInr: "1275000",
    },
  },
];

export default function InvoiceForm({
  formValues,
  errors,
  isLoading,
  onChange,
  onSubmit,
  onSelectPreset,
  inputRef,
}) {
  const maxDate = getTodayIsoDate();
  const numericBudget = Number(formValues.budgetInr);
  const budgetScale =
    Number.isFinite(numericBudget) && numericBudget > 0
      ? formatIndianScale(numericBudget)
      : null;
  const numericUsd = Number(formValues.invoiceAmountUsd);

  return (
    <section id="simulator" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              Enter Your Supplier Bill &amp; Budget
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Fill in your USD invoice amount, your Rupee budget, and any two past dates you
              want to compare.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-navy-700 dark:text-indigo-400" />
              Try an Example (Live Rates):
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={isLoading}
                onClick={() => onSelectPreset(preset.values)}
                title={preset.description}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-navy-700/40 hover:bg-navy-50 hover:text-navy-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-950/60 dark:hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Invoice Amount USD */}
            <div>
              <label
                htmlFor="invoiceAmountUsd"
                className="block text-sm font-semibold text-navy-900 dark:text-white"
              >
                Supplier Bill Amount
              </label>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Total invoice value in US Dollars
              </p>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <DollarSign className="h-4 w-4" />
                </div>
                <input
                  ref={inputRef}
                  id="invoiceAmountUsd"
                  name="invoiceAmountUsd"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="10000"
                  value={formValues.invoiceAmountUsd}
                  onChange={(e) => onChange("invoiceAmountUsd", e.target.value)}
                  className={`block w-full rounded-xl border bg-white py-2.5 pl-9 pr-14 font-mono text-base font-medium text-navy-900 tabular-nums transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                    errors.invoiceAmountUsd
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-700 dark:focus:ring-red-900/50"
                      : "border-slate-200 focus:border-navy-700 focus:ring-navy-100 dark:border-slate-700 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
                  }`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                  USD
                </span>
              </div>
              {errors.invoiceAmountUsd ? (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.invoiceAmountUsd}
                </p>
              ) : (
                Number.isFinite(numericUsd) &&
                numericUsd > 0 && (
                  <p className="mt-1.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    Bill: {formatUSD(numericUsd)}
                  </p>
                )
              )}
            </div>

            {/* Payment Date A */}
            <div>
              <label
                htmlFor="paymentDateA"
                className="block text-sm font-semibold text-navy-900 dark:text-white"
              >
                Payment Date A
              </label>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                First date to check (e.g. bill date)
              </p>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Calendar className="h-4 w-4" />
                </div>
                <input
                  id="paymentDateA"
                  name="paymentDateA"
                  type="date"
                  min={MIN_HISTORICAL_DATE}
                  max={maxDate}
                  value={formValues.paymentDateA}
                  onChange={(e) => onChange("paymentDateA", e.target.value)}
                  className={`block w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-base text-navy-900 tabular-nums transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                    errors.paymentDateA
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-700 dark:focus:ring-red-900/50"
                      : "border-slate-200 focus:border-navy-700 focus:ring-navy-100 dark:border-slate-700 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
                  }`}
                />
              </div>
              {errors.paymentDateA && (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.paymentDateA}
                </p>
              )}
            </div>

            {/* Payment Date B */}
            <div>
              <label
                htmlFor="paymentDateB"
                className="block text-sm font-semibold text-navy-900 dark:text-white"
              >
                Payment Date B
              </label>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Second date to compare against A
              </p>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Calendar className="h-4 w-4" />
                </div>
                <input
                  id="paymentDateB"
                  name="paymentDateB"
                  type="date"
                  min={MIN_HISTORICAL_DATE}
                  max={maxDate}
                  value={formValues.paymentDateB}
                  onChange={(e) => onChange("paymentDateB", e.target.value)}
                  className={`block w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-base text-navy-900 tabular-nums transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                    errors.paymentDateB
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-700 dark:focus:ring-red-900/50"
                      : "border-slate-200 focus:border-navy-700 focus:ring-navy-100 dark:border-slate-700 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
                  }`}
                />
              </div>
              {errors.paymentDateB && (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.paymentDateB}
                </p>
              )}
            </div>

            {/* INR Budget */}
            <div>
              <label
                htmlFor="budgetInr"
                className="block text-sm font-semibold text-navy-900 dark:text-white"
              >
                Your Rupee Budget
              </label>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Max ₹ amount planned for this bill
              </p>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IndianRupee className="h-4 w-4" />
                </div>
                <input
                  id="budgetInr"
                  name="budgetInr"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="860000"
                  value={formValues.budgetInr}
                  onChange={(e) => onChange("budgetInr", e.target.value)}
                  className={`block w-full rounded-xl border bg-white py-2.5 pl-9 pr-14 font-mono text-base font-medium text-navy-900 tabular-nums transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
                    errors.budgetInr
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-700 dark:focus:ring-red-900/50"
                      : "border-slate-200 focus:border-navy-700 focus:ring-navy-100 dark:border-slate-700 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
                  }`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                  INR
                </span>
              </div>
              {errors.budgetInr ? (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.budgetInr}
                </p>
              ) : (
                Number.isFinite(numericBudget) &&
                numericBudget > 0 && (
                  <p className="mt-1.5 text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
                    {formatINR(numericBudget)}
                    {budgetScale ? ` (${budgetScale})` : ""}
                  </p>
                )
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Works for any past date from{" "}
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Jan 1999 to today
              </span>
              . Weekends &amp; market holidays automatically use the previous working
              day&apos;s rate.
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:focus:ring-indigo-400 dark:focus:ring-offset-slate-900"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking Historical Rates...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Compare Scenarios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
