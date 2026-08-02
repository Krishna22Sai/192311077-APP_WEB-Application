import { getBaseUrl, getHeaders, fetchWithTimeoutAndRetry } from "../api/client";
import { ModelData } from "../types/model";
import { getLocalIsoString, getFormattedLocalDateTime } from "./sessionService";

/**
 * Updates the size scale and rotation angle parameters for the active session.
 */
export async function updateTransform(scale: number, rotation: number): Promise<boolean> {
  const sessionId = localStorage.getItem("ar_session_id");
  const isFallback = localStorage.getItem("ar_session_fallback") === "true";

  if (!sessionId) return false;
  if (isFallback) {
    console.log("[Mock API] Updated transform:", { scale, rotation });
    return true;
  }

  const localIsoStr = getLocalIsoString();
  const localTimeStr = getFormattedLocalDateTime();

  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/model/update/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        session_id: sessionId,
        scale,
        rotation,
        updated_at: localIsoStr,
        timestamp: localIsoStr,
        date_time: localTimeStr,
      }),
    });
    return response.ok;
  } catch (err) {
    console.error("Failed to update transform on backend:", err);
    return false;
  }
}

/**
 * Retrieves the session's active 3D model metadata (model_url, scale, rotation) from the backend.
 */
export async function getModelData(): Promise<ModelData | null> {
  const sessionId = localStorage.getItem("ar_session_id");
  const isFallback = localStorage.getItem("ar_session_fallback") === "true";

  if (!sessionId || isFallback) {
    return null;
  }

  try {
    const response = await fetchWithTimeoutAndRetry(`${getBaseUrl()}/model/load/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to load model metadata: ${response.status}`);
    }

    const data = await response.json();
    return {
      model_url: data.model_url,
      scale: data.scale !== undefined ? data.scale : 1.0,
      rotation: data.rotation !== undefined ? data.rotation : 0,
    };
  } catch (err) {
    console.error("Failed to retrieve model metadata from backend:", err);
    return null;
  }
}
