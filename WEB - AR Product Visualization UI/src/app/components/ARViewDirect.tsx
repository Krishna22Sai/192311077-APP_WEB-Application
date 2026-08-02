import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { startSession } from "../../services/sessionService";
import { Product } from "../../types/product";
import { ROUTES } from "../../constants/routes";

export function ARViewDirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const customId = searchParams.get("product_id") || "external-product";
    const name = searchParams.get("product_name") || searchParams.get("name") || "Custom Product";
    const price = searchParams.get("price") || "₹99.00";
    const category = searchParams.get("category") || "Furniture";
    const description = searchParams.get("description") || "Custom product visualized in Web AR.";
    const dimensions = searchParams.get("dimensions") || "N/A";
    const weight = searchParams.get("weight") || "N/A";
    const material = searchParams.get("material") || "Custom Material";
    const placementMode = (searchParams.get("placement_mode") || "floor") as "floor" | "wall";
    const modelFile = searchParams.get("model_file") || "chair.glb";
    const modelUrl = searchParams.get("model_url");
    const redirectUrl = searchParams.get("redirect_url");

    const product: Product = {
      id: customId,
      name,
      price,
      category,
      model_file: modelFile,
      description,
      dimensions,
      weight,
      material,
      placementMode,
      accentColor: "from-blue-500 to-indigo-600",
      mockImageKey: placementMode === "wall" ? "smart-tv" : "ergonomic-chair",
    };

    // Store product config in localStorage for subsequent components
    localStorage.setItem("ar_selected_product_id", product.id);
    localStorage.setItem("ar_selected_product_name", product.name);
    localStorage.setItem("ar_selected_product_model_file", product.model_file);
    localStorage.setItem("ar_selected_product_placement_mode", product.placementMode);
    localStorage.setItem("ar_selected_product_category", product.category);
    
    // Save to localStorage as a custom session if external parameters are used
    if (modelUrl) {
      localStorage.setItem("ar_external_model_url", modelUrl);
    } else {
      localStorage.removeItem("ar_external_model_url");
    }

    if (redirectUrl) {
      localStorage.setItem("ar_redirect_url", redirectUrl);
    } else {
      localStorage.removeItem("ar_redirect_url");
    }

    // Automatically trigger session initialization
    const initAR = async () => {
      try {
        await startSession(product.id, product.name);
        navigate(ROUTES.PERMISSIONS);
      } catch (err: any) {
        navigate(ROUTES.PERMISSIONS);
      }
    };

    initAR();
  }, [searchParams, navigate]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-white p-6">
      <div className="flex flex-col items-center gap-4">
        {/* Sleek dynamic loader */}
        <div className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
        <div className="text-lg font-medium tracking-wide text-white/80 animate-pulse">
          Initializing Web AR Session...
        </div>
        <p className="text-white/40 text-xs font-light">
          Preparing 3D model and environment trackers.
        </p>
      </div>
    </div>
  );
}
