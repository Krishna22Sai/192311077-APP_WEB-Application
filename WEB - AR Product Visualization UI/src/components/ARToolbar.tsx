import React from "react";
import { Camera, RotateCw, Move, RefreshCcw, X, ZoomIn, Image as ImageIcon } from "lucide-react";
import { motion } from "motion/react";

export interface ARToolbarProps {
  activeMode: "place" | "interact" | "preview";
  onRotate: () => void;
  onScale: () => void;
  onMove: () => void;
  onReset: () => void;
  onCapture: () => void;
  onExit: () => void;
  onOpenGallery?: () => void;
  className?: string;
}

export const ARToolbar: React.FC<ARToolbarProps> = ({
  activeMode,
  onRotate,
  onScale,
  onMove,
  onReset,
  onCapture,
  onExit,
  onOpenGallery,
  className = "",
}) => {
  const tools = [
    { id: "move", label: "Move (M)", icon: Move, action: onMove, active: activeMode === "place" },
    { id: "rotate", label: "Rotate (R)", icon: RotateCw, action: onRotate, active: activeMode === "interact" },
    { id: "scale", label: "Scale (S)", icon: ZoomIn, action: onScale, active: false },
    { id: "reset", label: "Reset", icon: RefreshCcw, action: onReset, active: false },
  ];

  return (
    <div
      role="toolbar"
      aria-label="AR Controls Toolbar"
      className={`flex items-center gap-2 p-2 rounded-full bg-slate-950/80 backdrop-blur-xl border border-white/10 shadow-2xl ${className}`}
    >
      {tools.map((t) => (
        <motion.button
          key={t.id}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={t.action}
          title={t.label}
          aria-label={t.label}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            t.active
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
              : "bg-white/5 hover:bg-white/15 text-white/80 hover:text-white border border-white/5"
          }`}
        >
          <t.icon className="w-4 h-4" />
        </motion.button>
      ))}

      <div className="w-[1px] h-6 bg-white/10 mx-1" />

      {/* Snapshot Capture CTA */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={onCapture}
        title="Capture Snapshot (C)"
        aria-label="Capture Snapshot (C)"
        className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:brightness-110 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <Camera className="w-5 h-5" />
      </motion.button>

      {onOpenGallery && (
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={onOpenGallery}
          title="AR Gallery"
          aria-label="AR Gallery"
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white border border-white/5 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <ImageIcon className="w-4 h-4" />
        </motion.button>
      )}

      {/* Exit Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={onExit}
        title="Exit AR View (Esc)"
        aria-label="Exit AR View (Esc)"
        className="w-10 h-10 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <X className="w-4 h-4" />
      </motion.button>
    </div>
  );
};
