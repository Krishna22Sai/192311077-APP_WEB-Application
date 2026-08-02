import { getBaseUrl, getBackendOrigin, getHeaders, fetchWithTimeoutAndRetry } from "../api/client";
import { products } from "../constants/models";
import { StartSessionResponse } from "../types/api";

/**
 * Returns the current date & time formatted in local ISO string with timezone offset (e.g. "2026-07-29T09:57:45+05:30").
 */
export function getLocalIsoString(): string {
  const now = new Date();
  const tzo = -now.getTimezoneOffset();
  const dif = tzo >= 0 ? "+" : "-";
  const pad = (num: number) => (num < 10 ? "0" : "") + num;

  return (
    now.getFullYear() +
    "-" +
    pad(now.getMonth() + 1) +
    "-" +
    pad(now.getDate()) +
    "T" +
    pad(now.getHours()) +
    ":" +
    pad(now.getMinutes()) +
    ":" +
    pad(now.getSeconds()) +
    dif +
    pad(Math.floor(Math.abs(tzo) / 60)) +
    ":" +
    pad(Math.abs(tzo) % 60)
  );
}

/**
 * Returns the current local date and time formatted as "YYYY-MM-DD HH:mm:ss" in present local time.
 */
export function getFormattedLocalDateTime(): string {
  const now = new Date();
  const pad = (num: number) => (num < 10 ? "0" : "") + num;
  return (
    now.getFullYear() +
    "-" +
    pad(now.getMonth() + 1) +
    "-" +
    pad(now.getDate()) +
    " " +
    pad(now.getHours()) +
    ":" +
    pad(now.getMinutes()) +
    ":" +
    pad(now.getSeconds())
  );
}

/**
 * Initiates an AR session with the Django backend.
 * Generates a valid UUID session ID if server fallback is needed.
 */
export async function startSession(productId: string, productName: string): Promise<string> {
  const product = products.find((p) => p.id === productId);
  const modelFile = product ? product.model_file : "chair.glb";
  const extUrl = localStorage.getItem("ar_external_model_url");
  const modelUrl = extUrl || `${getBackendOrigin()}/3D-model/${modelFile}`;

  const now = new Date();
  const localIsoStr = getLocalIsoString();
  const localTimeStr = getFormattedLocalDateTime();

  const payload = {
    host_app_id: "web_app",
    product_id: productId,
    product_name: productName,
    model_url: modelUrl,
    scale: 1.0,
    rotation: 0,
    created_at: localIsoStr,
    timestamp: localIsoStr,
    date_time: localTimeStr,
    start_time: localTimeStr,
    local_time: localTimeStr,
    created_date_time: localTimeStr,
    timezone_offset: -now.getTimezoneOffset(),
  };

  try {
    console.log("Posting startSession to:", `${getBaseUrl()}/session/start/`, payload);
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/session/start/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data: StartSessionResponse = await response.json();
      const sessionId = String(data.session_id || data.id || "");
      if (sessionId) {
        localStorage.setItem("ar_session_id", sessionId);
        localStorage.setItem("ar_session_fallback", "false");
        console.log("Django AR Session started successfully in DB! Session ID:", sessionId);
        return sessionId;
      }
    } else {
      const errText = await response.text().catch(() => "");
      console.warn(`Django startSession API error (${response.status}):`, errText);
    }
  } catch (err: any) {
    console.warn("Django backend startSession call failed, fallback mode enabled:", err);
  }

  // Generate fallback session ID so the app can always proceed smoothly
  const fallbackId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  localStorage.setItem("ar_session_id", fallbackId);
  localStorage.setItem("ar_session_fallback", "true");
  return fallbackId;
}

/**
 * Concludes the AR session on the backend and purges local storage cache keys.
 */
export async function endSession(): Promise<boolean> {
  const sessionId = localStorage.getItem("ar_session_id");
  if (!sessionId) return false;

  localStorage.removeItem("ar_session_id");
  localStorage.removeItem("ar_session_fallback");

  const localIsoStr = getLocalIsoString();
  const localTimeStr = getFormattedLocalDateTime();

  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/session/end/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        session_id: sessionId,
        end_time: localTimeStr,
        timestamp: localIsoStr,
        date_time: localTimeStr,
      }),
    });
    return response.ok;
  } catch (err) {
    console.error("Failed to end session on backend:", err);
    return false;
  }
}
