export type ARMode = "surface" | "direct";
export type ARPhase = "place" | "interact" | "preview";

export interface ARSessionState {
  sessionId: string | null;
  isFallback: boolean;
  selectedProductId: string | null;
  mode: ARMode;
  phase: ARPhase;
}
