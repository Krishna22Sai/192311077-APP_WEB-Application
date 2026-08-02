import { getBaseUrl, getHeaders, fetchWithTimeoutAndRetry } from "../api/client";
import { AnalyticsData } from "../types/api";

/**
 * Retrieves session and capture analytics metrics from the backend.
 */
export async function getAnalytics(): Promise<AnalyticsData | null> {
  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/analytics/`, {
      method: "GET",
      headers: getHeaders(),
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    console.error("Failed to fetch analytics from backend:", err);
    return null;
  }
}
