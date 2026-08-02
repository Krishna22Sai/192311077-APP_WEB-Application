import React from "react";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({ label = "Loading...", size = "md", className = "" }) => {
  const sizeMap = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Loader2 className={`animate-spin text-blue-500 ${sizeMap[size]}`} />
      {label && <p className="text-sm font-medium text-slate-400">{label}</p>}
    </div>
  );
};
