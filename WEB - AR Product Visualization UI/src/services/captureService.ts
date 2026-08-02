import { getBaseUrl, getHeaders, fetchWithTimeoutAndRetry } from "../api/client";
import { CaptureItem } from "../types/capture";
import { getLocalIsoString, getFormattedLocalDateTime } from "./sessionService";

/**
 * Uploads a captured base64 image canvas snapshot to the backend database.
 */
export async function saveCapture(capturedImageBase64: string): Promise<{ capture_id?: string; image_url?: string } | null> {
  let sessionId = localStorage.getItem("ar_session_id");

  if (!sessionId) {
    sessionId = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `session-${Date.now()}`;
    localStorage.setItem("ar_session_id", sessionId);
  }

  const localIsoStr = getLocalIsoString();
  const localTimeStr = getFormattedLocalDateTime();

  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/capture/save/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        session_id: sessionId,
        captured_image: capturedImageBase64,
        host_app_id: "web_app",
        product_name: localStorage.getItem("ar_selected_product_name") || "AR Product",
        created_at: localIsoStr,
        timestamp: localIsoStr,
        date_time: localTimeStr,
        captured_at: localTimeStr,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log("Capture saved successfully to database! Data:", data);
      return data;
    } else {
      console.warn("Backend saveCapture returned HTTP status:", response.status);
    }
  } catch (err) {
    console.error("Failed to save capture on backend API:", err);
  }

  return null;
}

/**
 * Fetches all saved capture records from the backend.
 */
export async function listCaptures(sessionId?: string): Promise<CaptureItem[]> {
  const url = sessionId
    ? `${getBaseUrl()}/capture/list/?session_id=${sessionId}`
    : `${getBaseUrl()}/capture/list/`;

  const response = await fetchWithTimeoutAndRetry(url, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch captures from server (HTTP ${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Deletes a capture record from the backend.
 */
export async function deleteCapture(captureId: string): Promise<boolean> {
  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/capture/delete/${captureId}/`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return response.ok;
  } catch (err) {
    console.error("Failed to delete capture on backend API:", err);
    return false;
  }
}
