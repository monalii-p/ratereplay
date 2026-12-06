import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorBanner({ error, onRetry }) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/90 p-4 text-red-900 shadow-card dark:border-red-800/80 dark:bg-red-950/50 dark:text-red-100"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <h3 className="text-sm font-semibold text-red-900 dark:text-red-200">
              Unable to run historical rate comparison
            </h3>
            <p className="mt-0.5 text-sm text-red-800 dark:text-red-200/90">
              {error.message}
            </p>
            {error.retryable && (
              <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                This may be a temporary upstream Frankfurter API or network hiccup. You can
                safely retry your simulation.
              </p>
            )}
          </div>
        </div>

        {error.retryable && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-700 dark:bg-red-900/60 dark:text-red-100 dark:hover:bg-red-900"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Request
          </button>
        )}
      </div>
    </div>
  );
}
