import { useNavigate, useParams, useSearchParams } from "react-router";
import { motion } from "motion/react";
import { Package, Ruler, Weight, Wrench, ArrowLeft, Tag, ShieldCheck, Eye } from "lucide-react";
import { startSession } from "../../services/sessionService";
import { products } from "../../constants/models";
import { Product } from "../../types/product";
import { ROUTES } from "../../constants/routes";
import { ProductImage } from "./ui/ProductImage";
import { Breadcrumbs } from "../../components/Breadcrumbs";

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Determine product details
  let product: Product | undefined = undefined;

  if (id === "external") {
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

    product = {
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

    if (modelUrl) {
      localStorage.setItem("ar_external_model_url", modelUrl);
    } else {
      localStorage.removeItem("ar_external_model_url");
    }
  } else {
    product = products.find((p) => p.id === id);
    localStorage.removeItem("ar_external_model_url");
  }

  // Fallback if not found
  if (!product) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-white p-6">
        <h2 className="text-xl font-bold mb-4">Product Not Found</h2>
        <button onClick={() => navigate(ROUTES.HOME)} className="px-6 py-2 bg-blue-500 rounded-full">
          Back to Catalog
        </button>
      </div>
    );
  }

  const handleStartAR = async () => {
    localStorage.setItem("ar_selected_product_id", product.id);
    localStorage.setItem("ar_selected_product_name", product.name);
    localStorage.setItem("ar_selected_product_model_file", product.model_file);
    localStorage.setItem("ar_selected_product_placement_mode", product.placementMode);
    localStorage.setItem("ar_selected_product_category", product.category);

    try {
      await startSession(product.id, product.name);
      navigate(ROUTES.PERMISSIONS);
    } catch (err: any) {
      navigate(ROUTES.PERMISSIONS);
    }
  };

  const productInfo = [
    { icon: Package, label: "Material", value: product.material },
    { icon: Ruler, label: "Dimensions", value: product.dimensions },
    { icon: Weight, label: "Weight", value: product.weight },
    { icon: Wrench, label: "Placement Mode", value: product.placementMode === "wall" ? "Wall Mounted" : "Floor / Table" },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-blue-950/40 to-slate-950">
      {/* Top Header Bar with Breadcrumbs */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/50 border-b border-white/5 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(ROUTES.HOME)} 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Back to Catalog"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <Breadcrumbs items={[{ label: product.name }]} />
        </div>

        <button
          onClick={() => navigate(ROUTES.AR_VIEW + `?product_id=${product.id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-medium text-white/80 transition-all border border-white/10"
        >
          <Eye className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden sm:inline">360 View</span>
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          
          {/* Left Column: Product Image Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative w-full aspect-square max-w-md lg:max-w-none mx-auto"
          >
            <div className="w-full h-full rounded-3xl bg-slate-900 border border-white/10 flex items-center justify-center overflow-hidden shadow-2xl relative group">
              <div className={`absolute inset-0 bg-gradient-to-tr ${product.accentColor} opacity-10`} />
              
              <ProductImage
                mockKey={product.mockImageKey}
                className="w-full h-full object-cover relative z-10 transform scale-100 group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </motion.div>

          {/* Right Column: Product Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-8 lg:space-y-10"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                <Tag className="w-4 h-4" />
                <span>{product.category.toUpperCase()}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> WebAR Certified
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                {product.name}
              </h1>
              <div className="text-2xl font-extrabold text-blue-400">
                {product.price}
              </div>
              <p className="text-white/70 text-base leading-relaxed font-light">
                {product.description}
              </p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              {productInfo.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.08 }}
                  className="p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-white/50 mb-0.5">{item.label}</div>
                      <div className="text-sm font-medium text-white truncate">{item.value}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <motion.button
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              whileHover={{ scale: 1.02, translateY: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStartAR}
              className="w-full py-4 px-8 rounded-full bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold text-base shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:from-blue-400 hover:to-violet-500 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Start AR View
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
