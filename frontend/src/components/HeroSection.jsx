import { ArrowDownRight, CalendarClock, IndianRupee, Info, PiggyBank } from "lucide-react";

const QUICK_STEPS = [
  {
    step: "1",
    title: "Enter your USD bill & Rupee budget",
    description: "Type the supplier invoice amount in US Dollars and the INR budget you kept aside.",
    icon: IndianRupee,
  },
  {
    step: "2",
    title: "Pick two past payment dates",
    description: "Compare any two dates (for example, invoice date vs. payment date).",
    icon: CalendarClock,
  },
  {
    step: "3",
    title: "See which date saved you money",
    description: "Instantly check the exact Rupee cost, budget shortfall or savings, and rate trend.",
    icon: PiggyBank,
  },
];

export default function HeroSection({ onStartCompare }) {
  return (
    <section
      id="top"
      className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-navy-50/70 px-3 py-1 text-xs font-semibold text-navy-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-navy-700 dark:bg-indigo-400" />
              Built for Indian Small Businesses Paying USD Suppliers
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl lg:text-[40px] lg:leading-[1.15]">
              Understand your currency exposure.{" "}
              <span className="text-navy-700 dark:text-indigo-400">
                Compare your payment decisions.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              When the US Dollar moves up or down against the Rupee, your supplier bill
              changes in value. RateReplay lets you test two past payment dates so you can
              clearly see how much extra you paid—or could have saved—in Rupees.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartCompare}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:ring-offset-2 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:focus:ring-indigo-400 dark:focus:ring-offset-slate-900"
              >
                Compare Payment Scenarios
                <ArrowDownRight className="h-4 w-4" />
              </button>
              <a
                href="#methodology"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
              >
                See How It Calculates
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-card dark:border-slate-800 dark:bg-slate-950/60">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                3 Simple Steps
              </h2>
              <div className="mt-3.5 space-y-3">
                {QUICK_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white dark:bg-indigo-600">
                        {item.step}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-navy-700 dark:text-indigo-400" />
                          <h3 className="text-sm font-semibold text-navy-900 dark:text-white">
                            {item.title}
                          </h3>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/60 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100/90 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400 sm:mt-0" />
          <p>
            <strong className="font-semibold text-navy-900 dark:text-white">
              Please Note:
            </strong>{" "}
            This tool uses official historical reference rates (from the Frankfurter /
            European Central Bank feed) to help you understand currency changes. Actual bank
            wire transfers will also include your bank&apos;s margin, SWIFT charges, and GST.
          </p>
        </div>
      </div>
    </section>
  );
}
