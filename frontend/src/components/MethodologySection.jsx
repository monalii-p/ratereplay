import { BookOpen, Calculator, CheckCircle2, Clock, Scale, ShieldAlert } from "lucide-react";

export default function MethodologySection() {
  return (
    <section
      id="methodology"
      className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              How RateReplay Calculates Your Costs
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Simple, transparent Rupee math using official historical reference rates.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {/* Core Formulas */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-indigo-300">
              <Calculator className="h-4 w-4" />
              Simple Formula Breakdown
            </div>
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  1. What your USD bill costs in Rupees
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-navy-900 dark:text-slate-100">
                  INR Invoice Cost = USD Invoice Amount × INR per USD Exchange Rate
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  2. Whether it fits your Rupee budget
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-navy-900 dark:text-slate-100">
                  Budget Difference = INR Budget − INR Invoice Cost
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  3. Difference between Date A and Date B
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-navy-900 dark:text-slate-100">
                  Cost Difference = Scenario B INR Cost − Scenario A INR Cost
                </p>
              </div>
            </div>
          </div>

          {/* Interpretation & Policies */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-indigo-300">
                <Scale className="h-4 w-4" />
                How to Read Your Budget Result
              </div>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      Positive (&gt; 0):
                    </strong>{" "}
                    Under budget — you have Rupees left over.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                  <span>
                    <strong className="text-red-700 dark:text-red-400">
                      Negative (&lt; 0):
                    </strong>{" "}
                    Over budget — your business needs extra Rupees to cover the bill.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded-full bg-navy-700 text-center text-[10px] font-bold leading-4 text-white dark:bg-indigo-600">
                    =
                  </span>
                  <span>
                    <strong className="text-navy-900 dark:text-white">Zero (= 0):</strong>{" "}
                    Exactly on budget — bill matches your planned Rupee amount.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-indigo-300">
                <Clock className="h-4 w-4" />
                Weekends, Holidays &amp; Bank Fees
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Currency markets close on weekends and public holidays. If you select a
                closed day, RateReplay looks back up to <strong>7 calendar days</strong> for
                the last published rate and clearly shows you the exact date used.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Results are based on official historical reference rates and{" "}
                <strong>do not include</strong> bank FX markups, SWIFT/wire fees, GST, or
                remittance charges.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
