import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiError(error) {
  if (error?.response) {
    const status = error.response.status;
    const detail = error.response.data?.detail;
    let message = "Unable to complete the simulation request.";

    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail) && detail.length > 0) {
      message = detail
        .map((item) => item.msg || "Invalid input value.")
        .join(" ");
    }

    return {
      message,
      status,
      retryable: status >= 500 || status === 429,
    };
  }

  if (error?.code === "ECONNABORTED") {
    return {
      message:
        "The request timed out while fetching historical exchange rates. Please retry.",
      status: 504,
      retryable: true,
    };
  }

  return {
    message:
      "Cannot reach the RateReplay backend service. Verify that the API server is running and try again.",
    status: 0,
    retryable: true,
  };
}

export async function fetchHealthStatus() {
  const response = await apiClient.get("/api/health");
  return response.data;
}

export async function comparePaymentScenarios({
  invoiceAmountUsd,
  paymentDateA,
  paymentDateB,
  budgetInr,
}) {
  const response = await apiClient.post("/api/compare", {
    invoice_amount_usd: String(invoiceAmountUsd),
    payment_date_a: paymentDateA,
    payment_date_b: paymentDateB,
    budget_inr: String(budgetInr),
  });
  return response.data;
}

export async function fetchRateTimeSeries({ startDate, endDate }) {
  const response = await apiClient.get("/api/timeseries", {
    params: {
      start_date: startDate,
      end_date: endDate,
    },
  });
  return response.data;
}
