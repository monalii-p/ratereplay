import { useCallback, useEffect, useRef, useState } from "react";
import {
  comparePaymentScenarios,
  extractApiError,
  fetchHealthStatus,
  fetchRateTimeSeries,
} from "./api/client";
import ComparisonSection from "./components/ComparisonSection";
import ErrorBanner from "./components/ErrorBanner";
import ExchangeRateChart from "./components/ExchangeRateChart";
import Footer from "./components/Footer";
import HeroSection from "./components/HeroSection";
import InsightsPanel from "./components/InsightsPanel";
import InvoiceForm from "./components/InvoiceForm";
import MethodologySection from "./components/MethodologySection";
import Navbar from "./components/Navbar";
import { shiftIsoDate } from "./utils/formatters";
import {
  MIN_HISTORICAL_DATE,
  getTodayIsoDate,
  validateSimulationForm,
} from "./utils/validation";

const INITIAL_FORM = {
  invoiceAmountUsd: "10000",
  paymentDateA: "2024-11-05",
  paymentDateB: "2025-02-05",
  budgetInr: "860000",
};

export default function App() {
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [apiStatus, setApiStatus] = useState("checking");

  const [comparison, setComparison] = useState(null);
  const [timeseries, setTimeseries] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [compareError, setCompareError] = useState(null);
  const [chartError, setChartError] = useState(null);

  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem("ratereplay-theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    } catch {
      return false;
    }
  });

  const invoiceInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("ratereplay-theme", isDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const loadHealth = useCallback(async () => {
    try {
      const data = await fetchHealthStatus();
      setApiStatus(data?.status === "healthy" ? "healthy" : "offline");
    } catch {
      setApiStatus("offline");
    }
  }, []);

  const runSimulation = useCallback(async (values) => {
    const validationErrors = validateSimulationForm(values);
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setCompareError(null);
    setChartError(null);
    setIsComparing(true);

    try {
      const result = await comparePaymentScenarios(values);
      setComparison(result);
      setApiStatus("healthy");

      // Determine chart window covering both effective dates plus +/- 7 days context
      const dateA = result.scenario_a.effective_date;
      const dateB = result.scenario_b.effective_date;
      const earliest = dateA <= dateB ? dateA : dateB;
      const latest = dateA >= dateB ? dateA : dateB;

      const today = getTodayIsoDate();
      const rawStart = shiftIsoDate(earliest, -7);
      const rawEnd = shiftIsoDate(latest, 7);

      const startDate = rawStart < MIN_HISTORICAL_DATE ? MIN_HISTORICAL_DATE : rawStart;
      const endDate = rawEnd > today ? today : rawEnd;

      // Respect backend 5-year (1826 day) window limit
      const spanMs = new Date(endDate) - new Date(startDate);
      const spanDays = Math.round(spanMs / (1000 * 60 * 60 * 24));
      const finalStart = spanDays > 1826 ? earliest : startDate;
      const finalEnd = spanDays > 1826 ? latest : endDate;

      setIsChartLoading(true);
      try {
        const tsData = await fetchRateTimeSeries({
          startDate: finalStart,
          endDate: finalEnd,
        });
        setTimeseries(tsData);
      } catch (tsErr) {
        const parsedTsErr = extractApiError(tsErr);
        setChartError(parsedTsErr.message);
        setTimeseries(null);
      } finally {
        setIsChartLoading(false);
      }
    } catch (err) {
      const parsed = extractApiError(err);
      setCompareError(parsed);
      if (parsed.status === 0) {
        setApiStatus("offline");
      }
    } finally {
      setIsComparing(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
    runSimulation(INITIAL_FORM);
  }, [loadHealth, runSimulation]);

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    runSimulation(formValues);
  };

  const handleSelectPreset = (presetValues) => {
    setFormValues(presetValues);
    setFormErrors({});
    runSimulation(presetValues);
  };

  const handleStartCompare = () => {
    const el = document.getElementById("simulator");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    setTimeout(() => invoiceInputRef.current?.focus(), 350);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        apiStatus={apiStatus}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1">
        <HeroSection onStartCompare={handleStartCompare} />

        <InvoiceForm
          formValues={formValues}
          errors={formErrors}
          isLoading={isComparing}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          onSelectPreset={handleSelectPreset}
          inputRef={invoiceInputRef}
        />

        {compareError && (
          <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
            <ErrorBanner
              error={compareError}
              onRetry={() => runSimulation(formValues)}
            />
          </div>
        )}

        <ComparisonSection comparison={comparison} isLoading={isComparing} />

        <InsightsPanel insights={comparison?.insights} />

        <ExchangeRateChart
          timeseries={timeseries}
          comparison={comparison}
          isLoading={isChartLoading}
          error={chartError}
          isDark={isDark}
        />

        <MethodologySection />
      </main>

      <Footer />
    </div>
  );
}
