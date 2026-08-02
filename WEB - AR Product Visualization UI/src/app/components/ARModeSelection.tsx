import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Grid3x3, Square, ArrowLeft, CheckCircle2 } from "lucide-react";
import { products } from "../../constants/models";
import { ROUTES } from "../../constants/routes";

export function ARModeSelection() {
  const navigate = useNavigate();

  // Look up selected product from localStorage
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

  const recommendedMode = product ? product.placementMode : "floor";

  const modes = [
    {
      id: "wall",
      title: "Detect Wall",
      subtitle: "Mount items on vertical surfaces",
      icon: Square,
      gradient: "from-blue-500 to-indigo-600",
      primary: recommendedMode === "wall",
    },
    {
      id: "floor",
      title: "Detect Floor",
      subtitle: "Place furniture on horizontal surfaces",
      icon: Grid3x3,
      gradient: "from-slate-700 to-slate-800",
      primary: recommendedMode === "floor",
    },
  ];

  const handleSelectMode = (modeId: string) => {
    localStorage.setItem("ar_mode", modeId);
    navigate(ROUTES.AR_SCANNING);
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-blue-950/40 to-slate-950 text-white">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/50 border-b border-white/5 px-4 h-16 flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/5 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-lg font-medium tracking-wide text-white/90">Select Mode</span>
        <div className="w-10 h-10" /> {/* Spacer */}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="max-w-4xl w-full space-y-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-4"
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">Select AR Mode</h1>
            <p className="text-white/60 text-base sm:text-lg max-w-md mx-auto font-light leading-relaxed">
              Where do you want to place the product?
            </p>
          </motion.div>

          {/* Mode Selection Cards */}
          <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {modes.map((mode, index) => (
              <motion.button
                key={mode.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.15 + index * 0.1 }}
                whileHover={{ scale: 1.03, translateY: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelectMode(mode.id)}
                className={`relative group p-8 rounded-3xl backdrop-blur-md border text-left transition-all duration-350 overflow-hidden cursor-pointer ${
                  mode.primary
                    ? "bg-blue-500/10 border-blue-500/30 hover:border-blue-500/50 hover:bg-blue-500/15 shadow-xl shadow-blue-500/5"
                    : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 shadow-xl"
                }`}
              >
                {/* Recommended badge */}
                {mode.primary && (
                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-[10px] font-bold tracking-wider text-blue-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> RECOMMENDED
                  </div>
                )}

                {/* Accent glow on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${mode.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />

                {/* Circular Icon */}
                <div className={`w-16 h-16 mb-6 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110 ${
                  mode.primary
                    ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white"
                    : "bg-white/10 text-white/80"
                }`}>
                  <mode.icon className="w-8 h-8" />
                </div>

                {/* Content */}
                <div className="relative z-10 space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-wide text-white">{mode.title}</h3>
                  <p className="text-sm text-white/50 leading-relaxed font-light">{mode.subtitle}</p>
                </div>

                {/* Dynamic Bottom Line Accent */}
                <div className={`absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-350 ${
                  mode.primary ? "bg-blue-500" : "bg-white/30"
                }`} />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
