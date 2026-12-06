import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Loader2 } from "lucide-react";
import { formatDisplayDate, formatRate, formatShortChartDate } from "../utils/formatters";

function CustomTooltip({ active, payload, label, dateA, dateB }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  const isA = point.date === dateA;
  const isB = point.date === dateB;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-elevated dark:border-slate-700 dark:bg-slate-800">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-300">
        {formatDisplayDate(label)}
      </p>
      <p className="mt-1 font-mono text-sm font-bold text-navy-900 tabular-nums dark:text-white">
        $1 USD = {formatRate(point.rate)}
      </p>
      {isA && (
        <span className="mt-1.5 inline-block rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-indigo-600">
          Scenario A Rate Date
        </span>
      )}
      {isB && (
        <span className="mt-1.5 inline-block rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
          Scenario B Rate Date
        </span>
      )}
    </div>
  );
}

export default function ExchangeRateChart({
  timeseries,
  comparison,
  isLoading,
  error,
  isDark,
}) {
  const chartData = (timeseries?.rates || []).map((item) => ({
    date: item.date,
    rate: Number(item.rate),
  }));

  const effectiveDateA = comparison?.scenario_a?.effective_date;
  const effectiveDateB = comparison?.scenario_b?.effective_date;
  const pointA = chartData.find((d) => d.date === effectiveDateA);
  const pointB = chartData.find((d) => d.date === effectiveDateB);

  const rates = chartData.map((d) => d.rate).filter((n) => Number.isFinite(n));
  const minRate = rates.length ? Math.min(...rates) : 0;
  const maxRate = rates.length ? Math.max(...rates) : 100;
  const padding = Math.max((maxRate - minRate) * 0.15, 0.25);

  const gridStroke = isDark ? "#1E293B" : "#E2E8F0";
  const axisTickColor = isDark ? "#94A3B8" : "#64748B";
  const axisLineColor = isDark ? "#334155" : "#CBD5E1";
  const lineStroke = isDark ? "#818CF8" : "#1E3A8A";
  const dotAStroke = isDark ? "#0F172A" : "#FFFFFF";
  const dotAFill = isDark ? "#38BDF8" : "#0F172A";

  return (
    <section id="rate-chart" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              How the Dollar-to-Rupee Rate Moved
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {timeseries
                ? `Daily Rupee cost of $1 USD from ${formatDisplayDate(
                    timeseries.start_date
                  )} to ${formatDisplayDate(timeseries.end_date)}. Higher line = costlier Dollar.`
                : "Compare two dates above to see how the USD-to-INR rate moved across that period."}
            </p>
          </div>

          {comparison && (
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-navy-900 dark:border-sky-800/80 dark:bg-sky-950/50 dark:text-sky-200">
                <span className="h-2.5 w-2.5 rounded-full bg-navy-900 dark:bg-sky-400" />
                Scenario A ({formatDisplayDate(effectiveDateA)})
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-900 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-200">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                Scenario B ({formatDisplayDate(effectiveDateB)})
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 h-[340px] w-full">
          {isLoading ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
              <Loader2 className="h-7 w-7 animate-spin text-navy-700 dark:text-indigo-400" />
              <p className="mt-2.5 text-sm font-medium">
                Loading historical Dollar-to-Rupee chart...
              </p>
            </div>
          ) : error ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-red-200 bg-red-50/50 px-4 text-center dark:border-red-800/70 dark:bg-red-950/30">
              <BarChart3 className="h-8 w-8 text-red-400" />
              <p className="mt-2 text-sm font-semibold text-red-800 dark:text-red-200">
                Chart data could not be loaded
              </p>
              <p className="mt-1 max-w-md text-xs text-red-700 dark:text-red-300">
                {error}
              </p>
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center dark:border-slate-800 dark:bg-slate-950/50">
              <BarChart3 className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                No chart data available for this date range
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Click &quot;Compare Scenarios&quot; above to view the historical USD/INR
                exchange-rate chart.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 18, right: 24, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatShortChartDate}
                  tick={{ fill: axisTickColor, fontSize: 12 }}
                  axisLine={{ stroke: axisLineColor }}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={[
                    Number((minRate - padding).toFixed(2)),
                    Number((maxRate + padding).toFixed(2)),
                  ]}
                  tickFormatter={(val) => `₹${Number(val).toFixed(2)}`}
                  tick={{ fill: axisTickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={72}
                />
                <Tooltip
                  content={
                    <CustomTooltip dateA={effectiveDateA} dateB={effectiveDateB} />
                  }
                />
                <Legend
                  verticalAlign="top"
                  height={32}
                  wrapperStyle={{ fontSize: "12px", color: axisTickColor }}
                />

                {pointA && (
                  <ReferenceLine
                    x={pointA.date}
                    stroke={dotAFill}
                    strokeDasharray="4 4"
                    strokeOpacity={0.55}
                  />
                )}
                {pointB && (
                  <ReferenceLine
                    x={pointB.date}
                    stroke="#059669"
                    strokeDasharray="4 4"
                    strokeOpacity={0.55}
                  />
                )}

                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Rupees per $1 USD (Reference Rate)"
                  stroke={lineStroke}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: lineStroke, stroke: dotAStroke, strokeWidth: 2 }}
                />

                {pointA && (
                  <ReferenceDot
                    x={pointA.date}
                    y={pointA.rate}
                    r={6}
                    fill={dotAFill}
                    stroke={dotAStroke}
                    strokeWidth={2}
                  />
                )}
                {pointB && (
                  <ReferenceDot
                    x={pointB.date}
                    y={pointB.rate}
                    r={6}
                    fill="#059669"
                    stroke={dotAStroke}
                    strokeWidth={2}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}
