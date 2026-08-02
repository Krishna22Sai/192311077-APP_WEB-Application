import { Outlet, useLocation } from "react-router";
import { Box } from "lucide-react";
import { ToastProvider } from "../app/components/ui/ToastContext";
import { ARProvider } from "../contexts/ARContext";
import { ErrorBoundary } from "../components/ErrorBoundary";

export function RootLayout() {
  const location = useLocation();
  const isARView = location.pathname !== "/";

  return (
    <ErrorBoundary>
      <ToastProvider>
        <ARProvider>
          <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex flex-col text-white antialiased">
            {/* Navbar - Only show on home page */}
            {!isARView && (
              <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-950/40 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                      <Box className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-semibold tracking-wide text-white">ARView</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm font-medium text-white/70">
                    <a href="#" className="hover:text-white transition-colors duration-200">Products</a>
                    <a href="#" className="hover:text-white transition-colors duration-200">About</a>
                  </div>
                </div>
              </nav>
            )}

            {/* Main Content */}
            <main className={`flex-1 flex flex-col ${isARView ? "pt-0" : "pt-16"}`}>
              <Outlet />
            </main>
          </div>
        </ARProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
