export interface XRSupportResult {
  isSecureContext: boolean;
  hasXR: boolean;
  isARSupported: boolean;
  reason: string;
}

export class XRSupportChecker {
  /**
   * Verifies HTTPS secure context, navigator.xr API, and immersive-ar support.
   */
  public static async checkSupport(): Promise<XRSupportResult> {
    const isSecureContext =
      window.isSecureContext ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (!isSecureContext) {
      return {
        isSecureContext: false,
        hasXR: false,
        isARSupported: false,
        reason: "HTTPS or localhost required for WebXR",
      };
    }

    const hasXR = "xr" in navigator;
    if (!hasXR) {
      return {
        isSecureContext: true,
        hasXR: false,
        isARSupported: false,
        reason: "navigator.xr API unavailable in browser",
      };
    }

    try {
      const isARSupported = await (navigator as any).xr.isSessionSupported("immersive-ar");
      return {
        isSecureContext: true,
        hasXR: true,
        isARSupported,
        reason: isARSupported ? "WebXR immersive-ar fully supported" : "immersive-ar mode unsupported on hardware",
      };
    } catch (err: any) {
      return {
        isSecureContext: true,
        hasXR: true,
        isARSupported: false,
        reason: `XR support check failed: ${err.message || err}`,
      };
    }
  }
}
