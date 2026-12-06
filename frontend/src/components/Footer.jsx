export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <span className="font-display font-bold text-navy-900 dark:text-white">
            RateReplay
          </span>{" "}
          — Historical Currency Exposure &amp; Payment Decision Simulator
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Reference rates sourced from{" "}
          <a
            href="https://frankfurter.dev/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-navy-700 underline decoration-slate-300 underline-offset-2 hover:text-navy-900 dark:text-indigo-400 dark:decoration-slate-700 dark:hover:text-indigo-300"
          >
            Frankfurter API
          </a>
          . For financial simulation only; not a bank remittance quotation.
        </p>
      </div>
    </footer>
  );
}
