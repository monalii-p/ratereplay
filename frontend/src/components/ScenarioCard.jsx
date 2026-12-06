import { AlertCircle, Award, CheckCircle2, Clock, Equal, XCircle } from "lucide-react";
import {
  formatDisplayDate,
  formatINR,
  formatIndianScale,
  formatRate,
  formatUSD,
} from "../utils/formatters";

export default function ScenarioCard({ scenario, accentTag, isCheaper }) {
  const isWithin = scenario.budget_status === "Within Budget";
  const isOver = scenario.budget_status === "Over Budget";

  const statusStyles = isWithin
    ? {
        cardBorder: "border-emerald-200/90 dark:border-emerald-800/80",
        headerBg:
          "bg-emerald-50/70 border-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-900/70",
        badge:
          "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700",
        amountColor: "text-emerald-700 dark:text-emerald-300",
        varianceBox:
          "border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-200",
        Icon: CheckCircle2,
      }
    : isOver
      ? {
          cardBorder: "border-red-200/90 dark:border-red-800/80",
          headerBg:
            "bg-red-50/70 border-red-100 dark:bg-red-950/40 dark:border-red-900/70",
          badge:
            "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-700",
          amountColor: "text-red-700 dark:text-red-300",
          varianceBox:
            "border-red-200 bg-red-50/80 text-red-900 dark:border-red-800/80 dark:bg-red-950/40 dark:text-red-200",
          Icon: XCircle,
        }
      : {
          cardBorder: "border-navy-200 dark:border-indigo-800/80",
          headerBg:
            "bg-navy-50/70 border-navy-100 dark:bg-indigo-950/40 dark:border-indigo-900/70",
          badge:
            "bg-navy-100 text-navy-800 border-navy-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-700",
          amountColor: "text-navy-800 dark:text-indigo-300",
          varianceBox:
            "border-navy-200 bg-navy-50/70 text-navy-900 dark:border-indigo-800/80 dark:bg-indigo-950/40 dark:text-indigo-200",
          Icon: Equal,
        };

  const StatusIcon = statusStyles.Icon;
  const diffValue = Number(scenario.budget_difference);
  const absDiff = Math.abs(diffValue);
  const costScale = formatIndianScale(scenario.inr_cost);
  const diffScale = formatIndianScale(absDiff);

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-card transition-shadow hover:shadow-elevated dark:bg-slate-900 ${statusStyles.cardBorder}`}
    >
      {/* Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4 ${statusStyles.headerBg}`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white ${
              accentTag === "A"
                ? "bg-navy-900 dark:bg-indigo-600"
                : "bg-navy-700 dark:bg-indigo-500"
            }`}
          >
            {accentTag}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                {scenario.scenario_label}
              </h3>
              {isCheaper && (
                <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-indigo-600">
                  <Award className="h-3 w-3 text-emerald-300" />
                  Lower Cost
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Payment Date:{" "}
              <strong className="text-slate-800 dark:text-white">
                {formatDisplayDate(scenario.requested_date)}
              </strong>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles.badge}`}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {scenario.budget_status}
        </span>
      </div>

      {/* Body */}
      <div className="p-6">
        {/* Main Cost Figure */}
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-5 dark:border-slate-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Cost in Rupees
          </span>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-display text-3xl font-extrabold tracking-tight text-navy-900 tabular-nums dark:text-white">
                {formatINR(scenario.inr_cost)}
              </span>
              {costScale && (
                <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ({costScale})
                </span>
              )}
            </div>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {formatUSD(scenario.invoice_amount_usd)} × {formatRate(scenario.exchange_rate)}
            </span>
          </div>
        </div>

        {/* Fallback Disclosure Banner if triggered */}
        {scenario.used_fallback && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                Weekend / Market Holiday Adjustment
              </p>
              <p className="mt-0.5 text-amber-800 dark:text-amber-200/90">
                No rate was published on {formatDisplayDate(scenario.requested_date)}, so
                this uses the previous working day&apos;s rate from{" "}
                <strong>{formatDisplayDate(scenario.effective_date)}</strong> (
                {scenario.fallback_days}{" "}
                {scenario.fallback_days === 1 ? "day" : "days"} earlier).
              </p>
            </div>
          </div>
        )}

        {/* Clear Row-Based Summary */}
        <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 px-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="text-slate-600 dark:text-slate-400">Selected Payment Date</dt>
            <dd className="font-mono font-semibold text-navy-900 tabular-nums dark:text-white">
              {formatDisplayDate(scenario.requested_date)}
            </dd>
          </div>

          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              Rate Date Used
              {scenario.used_fallback && (
                <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              )}
            </dt>
            <dd className="font-mono font-semibold text-navy-900 tabular-nums dark:text-white">
              {formatDisplayDate(scenario.effective_date)}
            </dd>
          </div>

          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="text-slate-600 dark:text-slate-400">Exchange Rate (1 USD)</dt>
            <dd className="font-mono font-semibold text-navy-900 tabular-nums dark:text-white">
              {formatRate(scenario.exchange_rate)}
            </dd>
          </div>

          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="text-slate-600 dark:text-slate-400">Supplier Invoice (USD)</dt>
            <dd className="font-mono font-semibold text-navy-900 tabular-nums dark:text-white">
              {formatUSD(scenario.invoice_amount_usd)}
            </dd>
          </div>

          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="text-slate-600 dark:text-slate-400">Your Rupee Budget</dt>
            <dd className="font-mono font-semibold text-navy-900 tabular-nums dark:text-white">
              {formatINR(scenario.budget_inr)}
            </dd>
          </div>
        </dl>

        {/* Budget Variance Callout */}
        <div
          className={`mt-5 flex items-center justify-between gap-2 rounded-xl border px-4 py-3.5 ${statusStyles.varianceBox}`}
        >
          <span className="text-sm font-semibold">
            {isWithin
              ? "Savings Remaining in Budget"
              : isOver
                ? "Extra Rupees Needed (Over Budget)"
                : "Exact Match with Budget"}
          </span>
          <div className="text-right">
            <span className={`font-mono text-base font-bold tabular-nums ${statusStyles.amountColor}`}>
              {isOver ? `-${formatINR(absDiff)}` : formatINR(absDiff)}
            </span>
            {diffScale && (
              <span className="block text-[11px] font-medium opacity-80">
                ({diffScale})
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
