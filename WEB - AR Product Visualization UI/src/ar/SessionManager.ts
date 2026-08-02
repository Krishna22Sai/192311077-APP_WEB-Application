export interface SessionManagerOptions {
  onSessionStarted?: (session: any) => void;
  onSessionEnded?: () => void;
  onSessionLost?: (reason: string) => void;
}

export class SessionManager {
  private activeSession: any = null;
  private referenceSpace: any = null;

  constructor(private options: SessionManagerOptions = {}) {}

  public async startXRSession(): Promise<any> {
    if (!("xr" in navigator)) {
      throw new Error("WebXR not supported in browser");
    }

    try {
      const session = await (navigator as any).xr.requestSession("immersive-ar", {
        requiredFeatures: ["hit-test"],
        optionalFeatures: ["dom-overlay", "light-estimation"],
        domOverlay: { root: document.body },
      });

      this.activeSession = session;
      session.addEventListener("end", this.handleSessionEnd);

      const refSpace = await session.requestReferenceSpace("local");
      this.referenceSpace = refSpace;

      if (this.options.onSessionStarted) {
        this.options.onSessionStarted(session);
      }

      return session;
    } catch (err: any) {
      console.warn("[SessionManager] Native WebXR requestSession failed, using fallback:", err);
      if (this.options.onSessionLost) {
        this.options.onSessionLost(err.message || "Failed to start XR session");
      }
      throw err;
    }
  }

  public getSession(): any {
    return this.activeSession;
  }

  public getReferenceSpace(): any {
    return this.referenceSpace;
  }

  public async endSession(): Promise<void> {
    if (this.activeSession) {
      try {
        await this.activeSession.end();
      } catch (err) {
        console.warn("[SessionManager] Error ending XR session:", err);
      } finally {
        this.handleSessionEnd();
      }
    }
  }

  private handleSessionEnd = () => {
    this.activeSession = null;
    this.referenceSpace = null;
    if (this.options.onSessionEnded) {
      this.options.onSessionEnded();
    }
  };
}
