import {
  ArrowRightLeft,
  Award,
  Lightbulb,
  Percent,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { formatINR, formatIndianScale } from "../utils/formatters";

export default function InsightsPanel({ insights }) {
  if (!insights) return null;

  const diff = Number(insights.cost_difference_inr);
  const pct = Number(insights.percentage_cost_difference);
  const absDiff = Number(insights.absolute_cost_difference_inr);
  const diffScale = formatIndianScale(absDiff);

  const isHigherInB = diff > 0;
  const isLowerInB = diff < 0;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              What This Means for Your Business
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Plain-English breakdown of how much the exchange-rate change saved or cost
              you.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              insights.budget_outcome_changed
                ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
                : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {insights.budget_outcome_changed ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                Payment Date Changed Your Budget Result
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Same Budget Result on Both Dates
              </>
            )}
          </span>
        </div>

        {/* Highlighted Plain-Language Summary First for Quick Reading */}
        <div className="mt-5 flex items-start gap-3.5 rounded-xl border border-navy-100 bg-navy-50/70 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/40 sm:p-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white dark:bg-indigo-600">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-indigo-300">
              Key Takeaway
            </h3>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-navy-900 dark:text-white sm:text-base">
              {insights.explanation}
            </p>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <span>Rupee Difference</span>
              <ArrowRightLeft className="h-4 w-4 text-slate-400" />
            </div>
            <p
              className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                isHigherInB
                  ? "text-red-700 dark:text-red-400"
                  : isLowerInB
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-navy-900 dark:text-white"
              }`}
            >
              {isHigherInB
                ? `+${formatINR(absDiff)}`
                : isLowerInB
                  ? `-${formatINR(absDiff)}`
                  : formatINR(0)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {diffScale ? `${diffScale} · ` : ""}
              {isHigherInB
                ? "Paid extra on Date B vs Date A"
                : isLowerInB
                  ? "Saved on Date B vs Date A"
                  : "Same rupee cost"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <span>Cheaper Date</span>
              <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-navy-900 dark:text-white">
              {insights.cheaper_scenario}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {insights.cheaper_scenario === "Equal"
                ? "Both dates cost the exact same"
                : `Saves ${formatINR(absDiff)} in Rupees`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <span>Cost Change (%)</span>
              <Percent className="h-4 w-4 text-slate-400" />
            </div>
            <p
              className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                pct > 0
                  ? "text-red-700 dark:text-red-400"
                  : pct < 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-navy-900 dark:text-white"
              }`}
            >
              {pct > 0 ? `+${pct.toFixed(2)}%` : `${pct.toFixed(2)}%`}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {pct > 0
                ? "Bill became costlier on Date B"
                : pct < 0
                  ? "Bill became cheaper on Date B"
                  : "0% change between dates"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <span>Budget Impact</span>
              <ShieldCheck className="h-4 w-4 text-navy-700 dark:text-indigo-400" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-navy-900 dark:text-white">
              {insights.budget_outcome_changed ? "Result Changed" : "No Change"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {insights.budget_outcome_changed
                ? "One date stayed in budget, the other did not"
                : "Both dates had the same budget status"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
