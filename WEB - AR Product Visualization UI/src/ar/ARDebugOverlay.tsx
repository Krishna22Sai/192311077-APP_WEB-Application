import React, { useState, useEffect } from "react";
import { Activity } from "lucide-react";
import { SurfaceClassification } from "./SurfaceDetector";

export interface ARDebugOverlayProps {
  fps?: number;
  surfaceClassification?: SurfaceClassification | null;
  placedCount?: number;
  isWebXRActive?: boolean;
  isVisible?: boolean;
  // Enhanced WebXR Diagnostic Fields
  modelLoaded?: boolean;
  meshCount?: number;
  surfaceType?: "FLOOR" | "WALL" | "UNKNOWN";
  positionStr?: string;
  scaleStr?: string;
  modelVisible?: boolean;
  sceneAttached?: boolean;
  hitTestValid?: boolean;
  renderingActive?: boolean;
}

export const ARDebugOverlay: React.FC<ARDebugOverlayProps> = ({
  fps = 60,
  surfaceClassification,
  placedCount = 0,
  isWebXRActive = false,
  isVisible = false,
  modelLoaded = false,
  meshCount = 0,
  surfaceType = "FLOOR",
  positionStr = "0, 0, 0",
  scaleStr = "1, 1, 1",
  modelVisible = false,
  sceneAttached = false,
  hitTestValid = false,
  renderingActive = true,
}) => {
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const debugParam = urlParams.get("debug") === "true";
    setShowDebug(isVisible || debugParam || process.env.NODE_ENV === "development");
  }, [isVisible]);

  if (!showDebug) return null;

  const memory = (performance as any).memory
    ? Math.round((performance as any).memory.usedJSHeapSize / 1048576)
    : "N/A";

  return (
    <div className="fixed top-20 left-4 z-50 p-4 rounded-2xl bg-slate-950/90 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] space-y-2 shadow-2xl backdrop-blur-md max-w-xs pointer-events-none select-none">
      <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1.5 font-bold tracking-wider text-emerald-300">
        <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> AR DIAGNOSTICS HUD</span>
        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[9px] uppercase">{isWebXRActive ? "WebXR" : "Camera AR"}</span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
        <div>Model loaded: <span className="text-white font-bold">{modelLoaded ? "YES" : "NO"}</span></div>
        <div>Meshes: <span className="text-white font-bold">{meshCount}</span></div>
        <div>Surface: <span className="text-white font-bold uppercase">{surfaceClassification?.surfaceType || surfaceType}</span></div>
        <div>Position: <span className="text-white font-bold">{positionStr}</span></div>
        <div>Scale: <span className="text-white font-bold">{scaleStr}</span></div>
        <div>Visible: <span className="text-white font-bold">{modelVisible ? "true" : "false"}</span></div>
        <div>Scene attached: <span className="text-white font-bold">{sceneAttached ? "true" : "false"}</span></div>
        <div>Hit test valid: <span className="text-white font-bold">{hitTestValid ? "true" : "false"}</span></div>
        <div>Rendering active: <span className="text-white font-bold">{renderingActive ? "true" : "false"}</span></div>
        <div>FPS / Memory: <span className="text-white font-bold">{fps} / {memory}MB</span></div>
      </div>
    </div>
  );
};
