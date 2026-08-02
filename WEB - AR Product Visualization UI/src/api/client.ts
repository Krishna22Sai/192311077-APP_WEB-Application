import { ApiError } from "../types/api";

export const getBackendOrigin = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const currentHost = typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "localhost";
  
  if (envUrl && envUrl !== "/api") {
    let cleanUrl = envUrl.replace(/\/api\/?$/, "");
    if (cleanUrl.includes("localhost") && currentHost !== "localhost" && currentHost !== "127.0.0.1") {
      cleanUrl = cleanUrl.replace("localhost", currentHost);
    }
    return cleanUrl;
  }
  return `http://${currentHost}:8000`;
};

export const getBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const currentHost = typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "localhost";
  
  if (envUrl) {
    let target = envUrl;
    if (target.includes("localhost") && currentHost !== "localhost" && currentHost !== "127.0.0.1") {
      target = target.replace("localhost", currentHost);
    }
    if (target.startsWith("http") || target.startsWith("/")) {
      return target.endsWith("/api") ? target : `${target.replace(/\/$/, "")}/api`;
    }
  }
  return `${getBackendOrigin()}/api`;
};

const API_KEY = "secret123";

export const getHeaders = (): Record<string, string> => ({
  "Content-Type": "application/json",
  "X-API-KEY": API_KEY,
});

/**
 * Robust fetch wrapper with AbortController timeout and exponential retries
 */
export async function fetchWithTimeoutAndRetry(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000,
  retries = 2
): Promise<Response> {
  let lastError: any = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timer);
      return response;
    } catch (err: any) {
      clearTimeout(timer);
      lastError = err;
      if (err.name === "AbortError") {
        console.warn(`[API] Request timeout after ${timeoutMs}ms (attempt ${attempt + 1}/${retries + 1}): ${url}`);
      } else {
        console.warn(`[API] Network error (attempt ${attempt + 1}/${retries + 1}): ${url}`, err);
      }
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, 300 * Math.pow(2, attempt)));
      }
    }
  }

  const apiErr: ApiError = new Error(lastError?.message || `Network failure connecting to ${url}`);
  throw apiErr;
}
