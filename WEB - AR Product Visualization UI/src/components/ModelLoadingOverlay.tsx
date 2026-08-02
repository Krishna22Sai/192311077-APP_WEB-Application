import React from "react";
import { motion } from "motion/react";
import { Box, Loader2 } from "lucide-react";

export interface ModelLoadingOverlayProps {
  productName?: string;
  progress?: number;
  message?: string;
}

export const ModelLoadingOverlay: React.FC<ModelLoadingOverlayProps> = ({
  productName = "3D Product Model",
  progress,
  message = "Loading 3D asset into scene...",
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xl text-white p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-sm w-full p-8 rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl flex flex-col items-center text-center space-y-6"
      >
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-400">
            <Box className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white tracking-wide">{productName}</h3>
          <p className="text-xs text-white/50 font-light">{message}</p>
        </div>

        {progress !== undefined && (
          <div className="w-full space-y-2">
            <div className="flex justify-between text-xs text-white/50 font-mono">
              <span>PROGRESS</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
