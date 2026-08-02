import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export type ToastType = "success" | "info" | "warning" | "error";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "info", duration = 3000) => {
    const id = Math.random().toString(36).substring(2, 9);
    
    // Add toast to list
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    // Auto remove
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Overlay Portal Container */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-3 w-full max-w-sm px-4 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            let Icon = Info;
            let iconColor = "text-blue-400";
            let borderColor = "border-blue-500/30";
            let bgGlow = "shadow-blue-500/5";

            if (toast.type === "success") {
              Icon = CheckCircle2;
              iconColor = "text-emerald-400";
              borderColor = "border-emerald-500/30";
              bgGlow = "shadow-emerald-500/5";
            } else if (toast.type === "warning") {
              Icon = AlertTriangle;
              iconColor = "text-amber-400";
              borderColor = "border-amber-500/30";
              bgGlow = "shadow-amber-500/5";
            } else if (toast.type === "error") {
              Icon = XCircle;
              iconColor = "text-rose-400";
              borderColor = "border-rose-500/30";
              bgGlow = "shadow-rose-500/5";
            }

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`w-full p-4 rounded-2xl bg-slate-900/90 backdrop-blur-xl border ${borderColor} flex items-start gap-3 shadow-2xl ${bgGlow} pointer-events-auto`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${iconColor} mt-0.5`} />
                <span className="text-sm font-medium text-white/95 leading-snug">{toast.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
