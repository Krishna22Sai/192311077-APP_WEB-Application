export interface StartSessionPayload {
  host_app_id: string;
  product_id: string;
  product_name: string;
  model_url: string;
  scale: number;
  rotation: number;
}

export interface StartSessionResponse {
  session_id?: string;
  session?: string;
  id?: string;
}

export interface UpdateTransformPayload {
  session_id: string;
  scale: number;
  rotation: number;
}

export interface EndSessionPayload {
  session_id: string;
}

export interface AnalyticsData {
  total_sessions: number;
  total_captures: number;
}

export interface ApiError extends Error {
  status?: number;
}
