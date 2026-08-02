import { useNavigate } from "react-router";
import { WifiOff, Home, RefreshCcw } from "lucide-react";
import { ROUTES } from "../../constants/routes";

export function Offline() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-white p-6 text-center min-h-screen">
      <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-slate-800 text-slate-400 border border-slate-700 flex items-center justify-center mx-auto">
          <WifiOff className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white/90">No Internet Connection</h2>
          <p className="text-sm text-white/50 font-light leading-relaxed">
            You appear to be offline. WebAR will proceed in offline sample mode using local 3D procedural models.
          </p>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-sm flex items-center gap-2 transition-all"
          >
            <RefreshCcw className="w-4 h-4" /> Check Connection
          </button>
          <button
            onClick={() => navigate(ROUTES.HOME)}
            className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
          >
            <Home className="w-4 h-4" /> Continue Offline
          </button>
        </div>
      </div>
    </div>
  );
}
