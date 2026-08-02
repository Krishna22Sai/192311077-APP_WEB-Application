import React from "react";
import { CheckCircle2, Radar, AlertCircle } from "lucide-react";
import { PlacementMode } from "../types";

export interface SurfaceStatusBadgeProps {
  status: "searching" | "detected" | "error";
  placementMode: PlacementMode;
  className?: string;
}

export const SurfaceStatusBadge: React.FC<SurfaceStatusBadgeProps> = ({
  status,
  placementMode,
  className = "",
}) => {
  const isWall = placementMode === "wall";

  if (status === "detected") {
    return (
      <div className={`px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-lg shadow-emerald-500/10 ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>{isWall ? "Wall Surface Detected" : "Floor Surface Detected"}</span>
      </div>
    );
  }

  if (status === "searching") {
    return (
      <div className={`px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-lg animate-pulse ${className}`}>
        <Radar className="w-3.5 h-3.5 animate-spin" />
        <span>Searching for {isWall ? "Wall" : "Floor"} Surface...</span>
      </div>
    );
  }

  return (
    <div className={`px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-lg ${className}`}>
      <AlertCircle className="w-3.5 h-3.5" />
      <span>Adjust Device Angle</span>
    </div>
  );
};
