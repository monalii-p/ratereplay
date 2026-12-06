import ScenarioCard from "./ScenarioCard";

export default function ComparisonSection({ comparison, isLoading }) {
  if (isLoading && !comparison) {
    return (
      <section id="comparison" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-6 w-44 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-6 h-10 w-56 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-6 space-y-3">
                <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!comparison) {
    return null;
  }

  const cheaper = comparison.insights?.cheaper_scenario;

  return (
    <section id="comparison" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
            Side-by-Side Payment Comparison
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            See what the same USD invoice costs in Rupees on both dates and whether it fits
            your budget.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Rates from {comparison.data_source}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScenarioCard
          scenario={comparison.scenario_a}
          accentTag="A"
          isCheaper={cheaper === "Scenario A"}
        />
        <ScenarioCard
          scenario={comparison.scenario_b}
          accentTag="B"
          isCheaper={cheaper === "Scenario B"}
        />
      </div>
    </section>
  );
}
