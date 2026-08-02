import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Search, Sparkles, Filter, Image as ImageIcon } from "lucide-react";
import { products } from "../../constants/models";
import { Product } from "../../types/product";
import { ROUTES } from "../../constants/routes";
import { ProductImage } from "./ui/ProductImage";

export function ProductList() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Filter Categories
  const categories = ["All", "Furniture", "Electronics", "Decor", "Lighting", "Appliances", "Fixtures"];

  const filteredProducts = products.filter((product: Product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectProduct = (productId: string) => {
    navigate(ROUTES.PRODUCT_DETAILS(productId));
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-blue-950/30 to-slate-950 text-white min-h-screen pb-12">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/60 border-b border-white/5 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-400" />
          <span className="text-base font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-white/95 to-white/70">
            WebAR Visualizer
          </span>
        </div>
        <span className="text-lg font-bold tracking-wide text-white/90 hidden sm:inline">Select Product</span>
        
        {/* Gallery CTA */}
        <button
          onClick={() => navigate(ROUTES.GALLERY)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/90 hover:text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          title="View AR Captures Gallery"
          aria-label="View AR Captures Gallery"
        >
          <ImageIcon className="w-4 h-4 text-blue-400" />
          <span className="hidden sm:inline">Gallery</span>
        </button>
      </header>

      {/* Hero section */}
      <div className="max-w-4xl w-full mx-auto px-4 pt-8 pb-4 space-y-6">
        <div className="text-center space-y-2">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent"
          >
            Virtual Product Catalog
          </motion.h1>
          <p className="text-sm sm:text-base text-white/50 font-light max-w-lg mx-auto">
            Choose a product below to view its specifications and visualize it directly in your room.
          </p>
        </div>

        {/* Search & Category filter panel */}
        <div className="p-4 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4 shadow-xl">
          {/* Search box */}
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              placeholder="Search products by name or description..."
              aria-label="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-light text-sm"
            />
          </div>

          {/* Categories Pill list */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-center" role="tablist" aria-label="Product Categories">
            <Filter className="w-4 h-4 text-white/40 shrink-0 mr-1" />
            {categories.map((category) => {
              const count = category === "All" ? products.length : products.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    selectedCategory === category
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                      : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5"
                  }`}
                >
                  {category} <span className="opacity-60 text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Products list grid */}
      <div className="max-w-4xl w-full mx-auto px-4 mt-4">
        <div className="space-y-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                whileHover={{ y: -2 }}
                onClick={() => handleSelectProduct(product.id)}
                className="group p-4 sm:p-5 rounded-3xl bg-slate-900/60 border border-white/5 backdrop-blur-sm hover:bg-slate-900/80 hover:border-blue-500/20 transition-all duration-300 flex items-center gap-4 sm:gap-6 shadow-lg relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleSelectProduct(product.id);
                  }
                }}
              >
                {/* Visual accent glow behind card */}
                <div className={`absolute -right-24 -bottom-24 w-48 h-48 rounded-full bg-gradient-to-tr ${product.accentColor} opacity-0 group-hover:opacity-[0.03] blur-3xl transition-all duration-500`} />

                {/* Left: Product Image Box */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0 shadow-md border border-white/10 overflow-hidden relative">
                  <ProductImage mockKey={product.mockImageKey} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350" />
                </div>

                {/* Center: Info Content */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
                    <h2 className="text-base sm:text-lg font-bold text-white leading-tight truncate group-hover:text-blue-400 transition-colors">
                      {product.name}
                    </h2>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 w-fit shrink-0">
                      {product.price}
                    </span>
                  </div>

                  <p className="text-xs text-white/50 leading-relaxed font-light line-clamp-2 sm:line-clamp-3">
                    {product.description}
                  </p>

                  <div className="flex items-center gap-3 text-[10px] text-white/40">
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
                      {product.category}
                    </span>
                    <span>•</span>
                    <span className="capitalize">
                      {product.placementMode} detection
                    </span>
                  </div>
                </div>

                {/* Right: Select CTA Button */}
                <div className="shrink-0 flex items-center pl-2">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct(product.id);
                    }}
                    className="px-5 py-2.5 rounded-full bg-blue-500 hover:bg-blue-400 text-white font-semibold text-sm shadow-md hover:shadow-lg hover:shadow-blue-500/20 transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    aria-label={`Select ${product.name}`}
                  >
                    Select
                  </motion.button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 text-white/40 font-light space-y-2 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-md">
              <p className="text-lg">No products found</p>
              <p className="text-xs">Try adjusting your search terms or filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
