import { useState, useCallback } from "react";
import { startSession as apiStartSession, endSession as apiEndSession } from "../services/sessionService";
import { updateTransform as apiUpdateTransform } from "../services/modelService";
import { useARContext } from "../contexts/ARContext";

export function useARSession() {
  const { setSessionId, setIsFallbackMode, sessionId, scale, rotation } = useARContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initSession = useCallback(
    async (productId: string, productName: string) => {
      setLoading(true);
      setError(null);
      try {
        const id = await apiStartSession(productId, productName);
        setSessionId(id);
        const isFallback = localStorage.getItem("ar_session_fallback") === "true";
        setIsFallbackMode(isFallback);
        return id;
      } catch (err: any) {
        setError(err.message || "Failed to start session");
        setIsFallbackMode(true);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [setSessionId, setIsFallbackMode]
  );

  const syncTransform = useCallback(
    async (newScale: number, newRotation: number) => {
      return await apiUpdateTransform(newScale, newRotation);
    },
    []
  );

  const stopSession = useCallback(async () => {
    setLoading(true);
    try {
      await apiEndSession();
      setSessionId(null);
    } catch (err: any) {
      console.error("Error stopping session:", err);
    } finally {
      setLoading(false);
    }
  }, [setSessionId]);

  return {
    sessionId,
    loading,
    error,
    initSession,
    syncTransform,
    stopSession,
  };
}
