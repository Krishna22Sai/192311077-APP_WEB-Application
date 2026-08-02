export interface CaptureItem {
  capture_id: string;
  session?: string | {
    session_id?: string;
    product_name?: string;
    host_app_id?: string;
  };
  image_url: string;
  timestamp?: string;
  created_at?: string;
  captured_at?: string;
  date_time?: string;
  product_name?: string;
  host_app_id?: string;
  source?: string;
}

export interface SaveCaptureRequest {
  session_id: string;
  captured_image: string;
}
