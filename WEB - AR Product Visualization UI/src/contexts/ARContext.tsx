import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, ARMode, PlacedModelInstance, CaptureItem } from "../types";
import { products } from "../constants/models";
import { MODEL_CONFIG } from "../constants/models";

export interface ARContextValue {
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedProduct: Product | null;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  isFallbackMode: boolean;
  setIsFallbackMode: (isFallback: boolean) => void;
  arMode: ARMode;
  setARMode: (mode: ARMode) => void;
  placedModels: PlacedModelInstance[];
  setPlacedModels: React.Dispatch<React.SetStateAction<PlacedModelInstance[]>>;
  captures: CaptureItem[];
  setCaptures: React.Dispatch<React.SetStateAction<CaptureItem[]>>;
  scale: number;
  setScale: (scale: number) => void;
  rotation: number;
  setRotation: (deg: number) => void;
  resetTransform: () => void;
}

const ARContext = createContext<ARContextValue | undefined>(undefined);

export interface ARProviderProps {
  children: React.ReactNode;
}

export const ARProvider: React.FC<ARProviderProps> = ({ children }) => {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => {
    return localStorage.getItem("ar_selected_product_id") || "ergonomic-chair";
  });

  const [sessionId, setSessionIdState] = useState<string | null>(() => {
    return localStorage.getItem("ar_session_id");
  });

  const [isFallbackMode, setIsFallbackMode] = useState<boolean>(() => {
    return localStorage.getItem("ar_session_fallback") === "true";
  });

  const [arMode, setARMode] = useState<ARMode>("surface");
  const [placedModels, setPlacedModels] = useState<PlacedModelInstance[]>([]);
  const [captures, setCaptures] = useState<CaptureItem[]>([]);
  const [scale, setScale] = useState<number>(MODEL_CONFIG.DEFAULT_SCALE);
  const [rotation, setRotation] = useState<number>(MODEL_CONFIG.DEFAULT_ROTATION);

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const setSessionId = (id: string | null) => {
    setSessionIdState(id);
    if (id) {
      localStorage.setItem("ar_session_id", id);
    } else {
      localStorage.removeItem("ar_session_id");
    }
  };

  useEffect(() => {
    if (selectedProductId) {
      localStorage.setItem("ar_selected_product_id", selectedProductId);
    }
  }, [selectedProductId]);

  const resetTransform = () => {
    setScale(MODEL_CONFIG.DEFAULT_SCALE);
    setRotation(MODEL_CONFIG.DEFAULT_ROTATION);
  };

  const value: ARContextValue = {
    selectedProductId,
    setSelectedProductId,
    selectedProduct,
    sessionId,
    setSessionId,
    isFallbackMode,
    setIsFallbackMode,
    arMode,
    setARMode,
    placedModels,
    setPlacedModels,
    captures,
    setCaptures,
    scale,
    setScale,
    rotation,
    setRotation,
    resetTransform,
  };

  return <ARContext.Provider value={value}>{children}</ARContext.Provider>;
};

export function useARContext(): ARContextValue {
  const context = useContext(ARContext);
  if (!context) {
    throw new Error("useARContext must be used within an ARProvider");
  }
  return context;
}
