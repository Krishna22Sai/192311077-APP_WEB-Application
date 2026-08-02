import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Image as ImageIcon,
  Download,
  Trash2,
  Calendar,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Smartphone,
  Monitor,
} from "lucide-react";
import { listCaptures, deleteCapture } from "../../services/captureService";
import { CaptureItem } from "../../types/capture";
import { ROUTES } from "../../constants/routes";
import { Breadcrumbs } from "../../components/Breadcrumbs";
import { useToast } from "./ui/ToastContext";

export function Gallery() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [captures, setCaptures] = useState<CaptureItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCapture, setSelectedCapture] = useState<CaptureItem | null>(null);

  const isFetchingRef = useRef(false);

  /**
   * Process API capture list:
   * 1. Unique capture_id deduplication.
   * 2. Descending chronological sorting (Newest first).
   */
  const processCaptures = (items: CaptureItem[]): CaptureItem[] => {
    const uniqueMap = new Map<string, CaptureItem>();
    items.forEach((item) => {
      const id = item.capture_id || item.image_url;
      if (id && !uniqueMap.has(id)) {
        uniqueMap.set(id, item);
      }
    });

    const uniqueList = Array.from(uniqueMap.values());

    return uniqueList.sort((a, b) => {
      const timeA = new Date(a.timestamp || a.created_at || a.captured_at || a.date_time || 0).getTime();
      const timeB = new Date(b.timestamp || b.created_at || b.captured_at || b.date_time || 0).getTime();
      return timeB - timeA;
    });
  };

  /**
   * Synchronizes latest captures from shared database endpoint.
   */
  const loadData = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      // Fetch all captures from the shared database (across Web and Android)
      const rawItems = await listCaptures();
      const processed = processCaptures(rawItems);
      setCaptures(processed);
    } catch (err: any) {
      console.error("Error loading gallery captures:", err);
      setError(err?.message || "Failed to load saved captures from server.");
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  // Fetch captures on initial page load and on returning to gallery route
  useEffect(() => {
    loadData();
  }, [loadData]);

  /**
   * Deletes capture and synchronizes server state.
   */
  const handleDelete = async (id: string) => {
    // Optimistic UI removal
    setCaptures((prev) => prev.filter((c) => c.capture_id !== id));
    if (selectedCapture?.capture_id === id) {
      setSelectedCapture(null);
    }

    try {
      const success = await deleteCapture(id);
      if (success) {
        showToast("Capture removed successfully", "info", 2000);
      } else {
        showToast("Could not delete capture on server", "error", 3000);
      }
    } catch (err) {
      showToast("Failed to delete capture", "error", 3000);
    } finally {
      // Re-synchronize from server database
      loadData();
    }
  };

  const handleDownload = (item: CaptureItem) => {
    const a = document.createElement("a");
    a.href = item.image_url;
    a.download = `AR_Capture_${item.capture_id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloading capture...", "success", 2000);
  };

  const getProductName = (item: CaptureItem): string => {
    if (item.product_name) return item.product_name;
    if (typeof item.session === "object" && item.session?.product_name) {
      return item.session.product_name;
    }
    return "AR Product";
  };

  const formatDate = (item: CaptureItem): string => {
    const rawDate = item.timestamp || item.created_at || item.captured_at || item.date_time;
    if (!rawDate) return "Recent Capture";
    const dateObj = new Date(rawDate);
    if (isNaN(dateObj.getTime())) {
      return String(rawDate);
    }
    return dateObj.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSourceBadge = (item: CaptureItem) => {
    const rawSource = (
      item.host_app_id ||
      item.source ||
      (typeof item.session === "object" ? item.session?.host_app_id : "") ||
      ""
    ).toLowerCase();

    if (rawSource.includes("android") || rawSource.includes("simats")) {
      return {
        label: "Android App",
        Icon: Smartphone,
        className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      };
    }
    if (rawSource.includes("web")) {
      return {
        label: "Web App",
        Icon: Monitor,
        className: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      };
    }
    return {
      label: "Web / App",
      Icon: Sparkles,
      className: "bg-slate-500/10 text-slate-300 border-slate-500/20",
    };
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-blue-950/30 to-slate-950 text-white min-h-screen pb-12">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/60 border-b border-white/5 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Go Back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <Breadcrumbs items={[{ label: "AR Snapshot Gallery" }]} />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => loadData()}
            disabled={loading}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all flex items-center gap-1.5 text-xs cursor-pointer disabled:opacity-50"
            title="Refresh Captures"
            aria-label="Refresh Captures"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-400" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <span className="text-base font-bold text-white">AR Gallery</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Saved Images History
          </h1>
          <p className="text-sm text-white/50 font-light max-w-md mx-auto">
            Real-time shared gallery of 3D AR visualization captures from Android and Web applications.
          </p>
        </div>

        {/* Error State with Retry Button */}
        {error ? (
          <div className="text-center py-12 px-6 bg-red-500/10 border border-red-500/20 rounded-3xl backdrop-blur-md space-y-4 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/30">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Failed to Load Captures</h3>
              <p className="text-xs text-red-200/80 font-light">{error}</p>
            </div>
            <button
              onClick={() => loadData()}
              className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition-all shadow-lg shadow-red-500/20 flex items-center gap-2 mx-auto cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : loading ? (
          /* Loading Skeleton State */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 rounded-3xl bg-slate-900/60 border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : captures.length > 0 ? (
          /* Gallery Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {captures.map((item) => {
              const productName = getProductName(item);
              const formattedDate = formatDate(item);
              const badge = getSourceBadge(item);
              const BadgeIcon = badge.Icon;

              return (
                <motion.div
                  key={item.capture_id}
                  whileHover={{ y: -4 }}
                  className="group rounded-3xl bg-slate-900/80 border border-white/10 overflow-hidden shadow-xl hover:border-blue-500/30 transition-all flex flex-col"
                >
                  {/* Thumbnail */}
                  <div
                    onClick={() => setSelectedCapture(item)}
                    className="aspect-video bg-black/40 relative overflow-hidden cursor-pointer"
                  >
                    <img
                      src={item.image_url}
                      alt={`Capture of ${productName}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 border ${badge.className}`}>
                        <BadgeIcon className="w-3 h-3" />
                        {badge.label}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <span className="text-xs font-semibold text-blue-400">Click to Preview</span>
                    </div>
                  </div>

                  {/* Info & Actions */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-white truncate" title={productName}>
                        {productName}
                      </h3>
                      <div className="text-xs text-white/40 flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-blue-400/70" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <button
                        onClick={() => handleDownload(item)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
                        title="Download PNG"
                        aria-label="Download PNG"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.capture_id)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                        title="Delete Capture"
                        aria-label="Delete Capture"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-20 px-4 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-md space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/20">
              <ImageIcon className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">No Saved Images Available</h3>
              <p className="text-xs text-white/50 font-light">
                Launch an AR session on Web or Android to capture and save 3D room visualizations!
              </p>
            </div>
            <button
              onClick={() => navigate(ROUTES.HOME)}
              className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
            >
              Browse Catalog
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal */}
      {selectedCapture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="max-w-3xl w-full bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <span className="text-sm font-bold text-white block">
                  {getProductName(selectedCapture)}
                </span>
                <span className="text-xs text-white/40 font-mono">
                  {formatDate(selectedCapture)}
                </span>
              </div>
              <button
                onClick={() => setSelectedCapture(null)}
                className="text-white/60 hover:text-white text-sm font-medium px-3 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="relative bg-black/50 rounded-2xl overflow-hidden flex items-center justify-center p-2">
              <img
                src={selectedCapture.image_url}
                alt="Capture Detail"
                className="w-full max-h-[60vh] object-contain rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {(() => {
                  const b = getSourceBadge(selectedCapture);
                  const BIcon = b.Icon;
                  return (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${b.className}`}>
                      <BIcon className="w-3.5 h-3.5" />
                      {b.label}
                    </span>
                  );
                })()}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleDelete(selectedCapture.capture_id)}
                  className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
                <button
                  onClick={() => handleDownload(selectedCapture)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
