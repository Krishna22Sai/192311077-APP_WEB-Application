import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Camera, HardDrive, ArrowLeft, ShieldAlert, X } from "lucide-react";
import { ROUTES } from "../../constants/routes";
import { Breadcrumbs } from "../../components/Breadcrumbs";

export function Permissions() {
  const navigate = useNavigate();
  const [showDeniedModal, setShowDeniedModal] = useState(false);
  const [showSettingsGuide, setShowSettingsGuide] = useState(false);
  const [browserType, setBrowserType] = useState<"chrome" | "safari" | "firefox" | "other">("other");

  useEffect(() => {
    // Detect browser for tailored settings instructions
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("chrome") || ua.includes("crios")) {
      setBrowserType("chrome");
    } else if (ua.includes("safari") && !ua.includes("chrome")) {
      setBrowserType("safari");
    } else if (ua.includes("firefox")) {
      setBrowserType("firefox");
    }
  }, []);

  const handleAllowPermissions = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("navigator.mediaDevices.getUserMedia is not available");
      }
      // Prompt user for actual camera access
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Stop stream immediately since we are just checking/requesting permission
      stream.getTracks().forEach((track) => track.stop());
      // Save camera state so we know camera is available
      localStorage.setItem("ar_camera_granted", "true");
      navigate(ROUTES.AR_MODE);
    } catch (err: any) {
      console.warn("Camera permission not granted or not available. Displaying permissions modal.", err);
      localStorage.setItem("ar_camera_granted", "false");
      
      // If user has blocked/denied the permission prompt, trigger settings instructions modal
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError" || err.message?.toLowerCase().includes("denied")) {
        setShowDeniedModal(false);
        setShowSettingsGuide(true);
      } else {
        setShowDeniedModal(true);
      }
    }
  };

  const permissions = [
    {
      icon: Camera,
      title: "Camera Access",
      description: "Allows you to visualize products in your space.",
    },
    {
      icon: HardDrive,
      title: "Storage Access",
      description: "Enables saving and sharing your AR captures.",
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-blue-950/40 to-slate-950 text-white">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/50 border-b border-white/5 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <Breadcrumbs items={[{ label: "Permissions Check" }]} />
        </div>
        <div className="w-10 h-10" />
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          
          {/* Left Column: Premium Interactive Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full aspect-[4/3] max-w-md lg:max-w-none mx-auto relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900/50 to-blue-950/30 backdrop-blur-md border border-white/10 p-8 flex items-center justify-center shadow-2xl group"
          >
            {/* Ambient background glows */}
            <div className="absolute inset-0 bg-gradient-radial from-blue-500/10 via-transparent to-transparent opacity-70" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative flex flex-col items-center justify-center gap-6">
              {/* Smartphone mockup */}
              <motion.div
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-36 h-56 rounded-[2.5rem] border-[4px] border-slate-700 bg-slate-950 p-2 shadow-2xl relative flex flex-col overflow-hidden"
              >
                {/* Speaker mesh & Camera notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-4 bg-slate-900 rounded-full z-20 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                </div>

                {/* Simulated Screen Content: Empty Living Room to Placed Chair representation */}
                <div className="w-full h-full rounded-[2rem] bg-gradient-to-b from-blue-900/40 to-slate-900 relative overflow-hidden flex flex-col items-center justify-center">
                  {/* Grid lines inside phone */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:14px_24px]" />
                  
                  {/* Floating Camera icon */}
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [0.7, 1, 0.7],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30 z-10"
                  >
                    <Camera className="w-7 h-7 text-white" />
                  </motion.div>

                  {/* Pulsing rings around camera inside phone */}
                  <div className="absolute w-24 h-24 rounded-full border border-blue-400/30 animate-ping" />
                </div>
              </motion.div>

              {/* Floating Shield icon indicating security/consent */}
              <motion.div
                animate={{
                  y: [0, 8, 0],
                }}
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1,
                }}
                className="absolute -bottom-2 -right-4 w-12 h-12 rounded-2xl bg-slate-900/90 border border-white/10 flex items-center justify-center shadow-lg backdrop-blur-md"
              >
                <ShieldAlert className="w-6 h-6 text-violet-400" />
              </motion.div>
            </div>
          </motion.div>

          {/* Right Column: Descriptions & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-8 lg:space-y-10"
          >
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Enhance Your Experience
              </h1>
              <p className="text-white/70 text-base sm:text-lg leading-relaxed font-light">
                To fully utilize our AR features, we need access to your camera and storage.
              </p>
              
              {/* Insecure Context Warning */}
              {!window.isSecureContext && (
                <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 shrink-0 text-amber-400" />
                  <div>
                    <span className="font-semibold text-amber-400">Insecure context detected:</span> Browser security restricts camera access to <strong>localhost</strong> or <strong>HTTPS</strong>. Running on an IP address over HTTP will block the webcam feed.
                  </div>
                </div>
              )}
            </div>

            {/* Permission List */}
            <div className="space-y-4">
              {permissions.map((permission, index) => (
                <motion.div
                  key={permission.title}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                  className="p-5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 flex gap-4 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center shrink-0">
                    <permission.icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white mb-1">{permission.title}</h3>
                    <p className="text-sm text-white/60 leading-normal font-light">{permission.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="space-y-4">
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                whileHover={{ scale: 1.02, translateY: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAllowPermissions}
                className="w-full py-4 px-8 rounded-full bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold text-base shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:from-blue-400 hover:to-violet-500 transition-all duration-300 cursor-pointer text-center"
              >
                Allow Camera & Storage
              </motion.button>
              
              <button
                onClick={() => navigate("/ar-mode")}
                className="w-full py-3 text-center text-sm font-medium text-white/50 hover:text-white transition-colors duration-200"
              >
                Continue without Camera (Mock AR Mode)
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stage B: User denies camera access warning modal */}
      <AnimatePresence>
        {showDeniedModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl relative space-y-6 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-white">Camera Access Required</h3>
                <p className="text-white/70 text-sm leading-relaxed font-light">
                  Camera permission is absolutely necessary to visualize 3D products in your space. Please allow it.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowDeniedModal(false);
                    handleAllowPermissions();
                  }}
                  className="w-full py-3.5 rounded-full bg-blue-500 hover:bg-blue-400 text-white font-medium shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                >
                  Try Again
                </button>
                <button
                  onClick={() => {
                    setShowDeniedModal(false);
                    navigate("/ar-mode");
                  }}
                  className="w-full py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-sm font-medium transition-all cursor-pointer"
                >
                  Continue without Camera (Mock AR Mode)
                </button>
              </div>

              <button
                onClick={() => setShowDeniedModal(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Step-by-Step Settings Guidance Modal */}
      <AnimatePresence>
        {showSettingsGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-md p-7 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl relative space-y-6"
            >
              <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
                <Camera className="w-6 h-6" />
              </div>
              
              <div className="space-y-2 text-center">
                <h3 className="text-2xl font-bold tracking-wide text-white">Enable Camera Access</h3>
                <p className="text-white/60 text-sm font-light">
                  Your browser blocked camera permissions. Toggle them on in settings:
                </p>
              </div>

              {/* Step-by-step instructions based on browser */}
              <div className="space-y-4 bg-white/5 p-5 rounded-2xl border border-white/5">
                {browserType === "chrome" && (
                  <ol className="list-decimal list-inside space-y-3.5 text-sm text-white/80 font-light">
                    <li>
                      Tap the <strong className="text-blue-400">Lock icon (🔒)</strong> or settings pill in the address bar at the very top of your screen.
                    </li>
                    <li>
                      Find the <strong className="text-blue-400">Camera</strong> permission option.
                    </li>
                    <li>
                      Toggle the switch to <strong className="text-emerald-400">Allow</strong>.
                    </li>
                    <li>
                      Refresh this page to initialize your camera workspace.
                    </li>
                  </ol>
                )}

                {browserType === "safari" && (
                  <ol className="list-decimal list-inside space-y-3.5 text-sm text-white/80 font-light">
                    <li>
                      Tap the <strong className="text-blue-400">AA icon</strong> or settings symbol in the address bar search panel.
                    </li>
                    <li>
                      Select <strong className="text-blue-400">Website Settings</strong> from the menu.
                    </li>
                    <li>
                      Under Camera, choose <strong className="text-emerald-400">Allow</strong>.
                    </li>
                    <li>
                      Reload the website page to start scanning.
                    </li>
                  </ol>
                )}

                {browserType === "firefox" && (
                  <ol className="list-decimal list-inside space-y-3.5 text-sm text-white/80 font-light">
                    <li>
                      Tap the <strong className="text-blue-400">Site Permissions</strong> icon inside the URL address panel.
                    </li>
                    <li>
                      Clear the blocked camera permissions toggle.
                    </li>
                    <li>
                      Reload the website to start scanning.
                    </li>
                  </ol>
                )}

                {browserType === "other" && (
                  <div className="space-y-3 text-sm text-white/80 font-light">
                    <p>
                      1. Open your browser settings or click the permissions/lock icon next to the URL address bar.
                    </p>
                    <p>
                      2. Reset blocked camera settings and switch camera access to <strong>Allow</strong>.
                    </p>
                    <p>
                      3. Refresh this page to activate camera tracking.
                    </p>
                  </div>
                )}
                
                <div className="pt-2 border-t border-white/5 text-[11px] text-white/40 leading-normal text-center">
                  Inside an app wrapper? Go to device settings &gt; Apps &gt; App Permissions and allow Camera access.
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => window.location.reload()}
                  className="w-full py-3.5 rounded-full bg-blue-500 hover:bg-blue-400 text-white font-medium shadow-lg shadow-blue-500/25 transition-all cursor-pointer text-center"
                >
                  Reload Page
                </button>
                <button
                  onClick={() => {
                    setShowSettingsGuide(false);
                    navigate("/ar-mode");
                  }}
                  className="w-full py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-sm font-medium transition-all cursor-pointer text-center"
                >
                  Continue without Camera (Mock AR Mode)
                </button>
              </div>

              <button
                onClick={() => setShowSettingsGuide(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

