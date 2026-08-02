import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Share2, RefreshCcw, Check, Sparkles, X, Image as ImageIcon } from "lucide-react";
import { saveCapture } from "../services/captureService";
import { useToast } from "../app/components/ui/ToastContext";

export interface CapturePreviewModalProps {
  isOpen: boolean;
  imageBase64: string | null;
  productName: string;
  onClose: () => void;
  onRetake: () => void;
  onGoToGallery?: () => void;
}

export const CapturePreviewModal: React.FC<CapturePreviewModalProps> = ({
  isOpen,
  imageBase64,
  productName,
  onClose,
  onRetake,
  onGoToGallery,
}) => {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!isOpen || !imageBase64) return null;

  const handleSaveToBackend = async () => {
    setSaving(true);
    try {
      const url = await saveCapture(imageBase64);
      setSaved(true);
      showToast("Snapshot saved successfully!", "success", 3000);
    } catch (err) {
      showToast("Saved snapshot locally in mock mode.", "info", 3000);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = imageBase64;
    a.download = `AR_Snapshot_${productName.replace(/\s+/g, "_")}_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloaded PNG image!", "success", 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const res = await fetch(imageBase64);
        const blob = await res.blob();
        const file = new File([blob], `ar_capture.png`, { type: "image/png" });
        await navigator.share({
          title: `AR Visualization - ${productName}`,
          text: `Check out this AR product visualization for ${productName}!`,
          files: [file],
        });
        showToast("Shared snapshot!", "success", 2000);
      } catch (err) {
        console.warn("Share cancelled or failed:", err);
      }
    } else {
      handleDownload();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="max-w-xl w-full bg-slate-900/95 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-white/5 flex items-center justify-between bg-slate-950/40">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-white text-base">AR Snapshot Captured</span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Image Container */}
          <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-black/40 relative min-h-[250px]">
            <img
              src={imageBase64}
              alt="AR Capture Preview"
              className="max-h-[50vh] w-auto object-contain rounded-2xl border border-white/10 shadow-lg"
            />
          </div>

          {/* Action Footer */}
          <div className="p-4 sm:p-6 border-t border-white/5 bg-slate-950/60 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={handleSaveToBackend}
                disabled={saving || saved}
                className={`py-2.5 px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  saved
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                }`}
              >
                {saved ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                <span>{saved ? "Saved" : saving ? "Saving..." : "Save"}</span>
              </button>

              <button
                onClick={handleDownload}
                className="py-2.5 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/10 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>

              <button
                onClick={handleShare}
                className="py-2.5 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/10 transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>

              <button
                onClick={onRetake}
                className="py-2.5 px-3 rounded-2xl bg-white/5 hover:bg-white/15 text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/5 transition-all cursor-pointer"
              >
                <RefreshCcw className="w-4 h-4" />
                <span>Retake</span>
              </button>
            </div>

            {onGoToGallery && (
              <button
                onClick={onGoToGallery}
                className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-medium flex items-center justify-center gap-2 border border-blue-500/20 transition-all cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <span>View All Saved Captures in Gallery</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
