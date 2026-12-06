const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "₹0.00";
  return inrFormatter.format(numeric);
}

export function formatIndianScale(value) {
  const numeric = Math.abs(Number(value));
  if (!Number.isFinite(numeric)) return null;
  if (numeric >= 10_000_000) {
    return `₹${(numeric / 10_000_000).toFixed(2)} Crore`;
  }
  if (numeric >= 100_000) {
    return `₹${(numeric / 100_000).toFixed(2)} Lakh`;
  }
  return null;
}

export function formatUSD(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "$0.00";
  return usdFormatter.format(numeric);
}

export function formatRate(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `₹${numeric.toFixed(4)}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return "—";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const parsed = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatShortChartDate(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const parsed = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

export function shiftIsoDate(isoDate, deltaDays) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}
