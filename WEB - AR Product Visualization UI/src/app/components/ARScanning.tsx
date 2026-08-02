import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { X, CheckCircle2, Scan } from "lucide-react";
import livingRoomEmpty from "@/assets/living_room_empty.png";
import { products } from "../../constants/models";
import { ROUTES } from "../../constants/routes";

export function ARScanning() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [hasCamera, setHasCamera] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<"loading" | "success" | "failed">("loading");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Find active product and placement mode
  const activeProductId = localStorage.getItem("ar_selected_product_id");
  let product = products.find((p) => p.id === activeProductId);

  if (!product && activeProductId) {
    product = {
      id: activeProductId,
      name: localStorage.getItem("ar_selected_product_name") || "Custom Product",
      price: "₹0.00",
      category: localStorage.getItem("ar_selected_product_category") || "Furniture",
      model_file: localStorage.getItem("ar_selected_product_model_file") || "chair.glb",
      description: "Custom product visualized in Web AR.",
      dimensions: "N/A",
      weight: "N/A",
      material: "N/A",
      placementMode: (localStorage.getItem("ar_selected_product_placement_mode") || "floor") as "floor" | "wall",
      accentColor: "from-blue-500 to-indigo-600",
      mockImageKey: (localStorage.getItem("ar_selected_product_placement_mode") || "floor") === "wall" ? "smart-tv" : "ergonomic-chair",
    };
  }

  const selectedMode = localStorage.getItem("ar_mode") || product?.placementMode || "floor";
  const isWallMode = selectedMode === "wall";

  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 5;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
      }
      setProgress(currentProgress);
    }, 150);

    const initWebcam = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCamera(false);
        setCameraStatus("failed");
        return;
      }

      try {
        setCameraStatus("loading");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        streamRef.current = stream;
        setHasCamera(true);
        setCameraStatus("success");
        localStorage.setItem("ar_camera_granted", "true");
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          streamRef.current = stream;
          setHasCamera(true);
          setCameraStatus("success");
          localStorage.setItem("ar_camera_granted", "true");
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (fallbackErr) {
          setHasCamera(false);
          setCameraStatus("failed");
        }
      }
    };

    initWebcam();

    return () => {
      clearInterval(interval);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col bg-black relative overflow-hidden text-white min-h-screen">
      {/* Immersive Background: Live video stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-300 ${
          hasCamera ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Blurred mock living room fallback */}
      {cameraStatus === "failed" && (
        <div className="absolute inset-0 z-0">
          <img
            src={livingRoomEmpty}
            alt="Room Background"
            className="w-full h-full object-cover filter brightness-[0.7] blur-[1px]"
          />
        </div>
      )}

      {/* Dark overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 z-10" />

      {/* Scanning Target Box & Reticle Grid */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
        <motion.div
          animate={{ scale: [1, 1.04, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className={`relative w-64 h-64 sm:w-80 sm:h-80 border-2 ${
            isWallMode ? "border-blue-400/50 bg-blue-500/5" : "border-emerald-400/50 bg-emerald-500/5"
          } rounded-3xl flex items-center justify-center overflow-hidden backdrop-blur-[2px]`}
        >
          {/* Corner Guides */}
          <div className={`absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 ${isWallMode ? "border-blue-400" : "border-emerald-400"} rounded-tl-2xl`} />
          <div className={`absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 ${isWallMode ? "border-blue-400" : "border-emerald-400"} rounded-tr-2xl`} />
          <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 ${isWallMode ? "border-blue-400" : "border-emerald-400"} rounded-bl-2xl`} />
          <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 ${isWallMode ? "border-blue-400" : "border-emerald-400"} rounded-br-2xl`} />

          {/* Animated Scanning Radar Beam */}
          <motion.div
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            className={`absolute left-0 right-0 h-1 bg-gradient-to-r ${
              isWallMode
                ? "from-transparent via-blue-400 to-transparent shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                : "from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_rgba(52,211,153,0.8)]"
            }`}
          />

          {/* Center Target Indicator */}
          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className={`w-24 h-24 rounded-full border-[2px] border-dashed ${
                isWallMode ? "border-blue-400/50" : "border-emerald-400/50"
              } flex items-center justify-center`}
            >
              <div className={`w-6 h-6 rounded-full ${isWallMode ? "bg-blue-400/20" : "bg-emerald-400/20"} blur-sm`} />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Floating Instructions Banner */}
      <div className="absolute top-16 left-0 right-0 flex justify-center px-4 z-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full px-6 py-4 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-center"
        >
          <h2 className="text-lg font-semibold tracking-wide text-white mb-1 flex items-center justify-center gap-2">
            <Scan className="w-5 h-5 text-emerald-400" />
            {isWallMode ? "Detecting Wall Surface" : "Detecting Floor Surface"}
          </h2>
          <p className="text-white/60 text-sm font-light">
            {isWallMode
              ? "Point your camera at a flat vertical wall surface"
              : "Point your camera at a flat horizontal floor surface"}
          </p>
        </motion.div>
      </div>

      {/* Immersive Bottom Actions & Progress Panel */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent pt-12 pb-8 px-6 z-20">
        <div className="max-w-md mx-auto space-y-6">
          {/* Progress Indicator */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-white/50 px-1 font-medium">
              <span className="flex items-center gap-1.5">
                {progress >= 100 && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                {progress >= 100
                  ? isWallMode
                    ? "WALL SURFACE DETECTED!"
                    : "FLOOR SURFACE DETECTED!"
                  : isWallMode
                  ? "SCANNING WALL SURFACE..."
                  : "SCANNING FLOOR SURFACE..."}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden relative backdrop-blur-md">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className={`h-full bg-gradient-to-r ${
                  isWallMode
                    ? "from-blue-400 to-indigo-500 shadow-[0_0_10px_rgba(96,165,250,0.5)]"
                    : "from-emerald-400 to-teal-500 shadow-[0_0_10px_rgba(52,211,153,0.5)]"
                }`}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(ROUTES.AR_MODE)}
              className="flex-1 py-3.5 px-6 rounded-full bg-white/15 backdrop-blur-md border border-white/10 text-white font-medium hover:bg-white/20 transition-all cursor-pointer text-center"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={progress >= 100 ? { scale: 1.02 } : {}}
              whileTap={progress >= 100 ? { scale: 0.98 } : {}}
              onClick={() => navigate(ROUTES.AR_PLACEMENT)}
              disabled={progress < 100}
              className={`flex-1 py-3.5 px-6 rounded-full font-medium transition-all text-center ${
                progress >= 100
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:from-blue-400 hover:to-indigo-500 cursor-pointer"
                  : "bg-white/5 border border-white/5 text-white/30 cursor-not-allowed"
              }`}
            >
              Continue
            </motion.button>
          </div>
        </div>
      </div>

      {/* Floating Close Button */}
      <button
        onClick={() => navigate(ROUTES.HOME)}
        className="absolute top-6 right-6 z-30 w-10 h-10 rounded-full bg-slate-950/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-slate-950 transition-all"
        title="Exit AR View"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
