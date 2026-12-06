import { Activity, Moon, ShieldCheck, Sun } from "lucide-react";

export default function Navbar({ apiStatus, isDark, onToggleTheme }) {
  const isHealthy = apiStatus === "healthy";
  const isChecking = apiStatus === "checking";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm transition-transform group-hover:scale-[1.03] dark:bg-indigo-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M9 14l2.5-2.5 2 2L17 10" />
            </svg>
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-navy-900 dark:text-white">
              RateReplay
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              USD/INR Payment Simulator
            </span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          <a href="#simulator" className="transition-colors hover:text-navy-900 dark:hover:text-white">
            Simulator
          </a>
          <a href="#comparison" className="transition-colors hover:text-navy-900 dark:hover:text-white">
            Comparison
          </a>
          <a href="#rate-chart" className="transition-colors hover:text-navy-900 dark:hover:text-white">
            Rate Chart
          </a>
          <a href="#methodology" className="transition-colors hover:text-navy-900 dark:hover:text-white">
            Methodology
          </a>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              isChecking
                ? "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                : isHealthy
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-800/80 dark:bg-red-950/50 dark:text-red-300"
            }`}
            title="Live FastAPI backend connectivity status"
          >
            <Activity className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {isChecking
                ? "Checking API..."
                : isHealthy
                  ? "API Connected"
                  : "API Offline"}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-navy-700" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <a
            href="#simulator"
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 hidden sm:inline" />
            Compare Scenarios
          </a>
        </div>
      </div>
    </header>
  );
}
