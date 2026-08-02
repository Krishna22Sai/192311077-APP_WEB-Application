import { useNavigate } from "react-router";
import { Box, Eye, Home } from "lucide-react";
import { ROUTES } from "../../constants/routes";

export function WebXRUnsupported() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-white p-6 text-center min-h-screen">
      <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-violet-500/10 text-violet-400 border border-violet-500/20 flex items-center justify-center mx-auto">
          <Box className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white/90">WebXR / 3D Not Supported</h2>
          <p className="text-sm text-white/50 font-light leading-relaxed">
            Your browser does not support WebGL or WebXR 3D rendering. You can still inspect products using interactive 360 viewer mode.
          </p>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate(ROUTES.HOME)}
            className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
          >
            <Eye className="w-4 h-4" /> 360 Product Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
