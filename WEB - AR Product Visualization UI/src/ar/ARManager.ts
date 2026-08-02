import * as THREE from "three";
import { WebXRManager } from "./WebXRManager";
import { SessionManager } from "./SessionManager";
import { HitTestManager } from "./HitTestManager";
import { SurfaceDetector, SurfaceClassification } from "./SurfaceDetector";
import { Reticle } from "./Reticle";
import { ModelCache } from "./ModelCache";
import { PlacementController } from "./PlacementController";
import { LightingController } from "./LightingController";
import { ShadowController } from "./ShadowController";

export interface ARManagerOptions {
  canvas: HTMLCanvasElement;
  container: HTMLDivElement;
  placementMode?: "floor" | "wall";
  onSurfaceDetected?: (classification: SurfaceClassification) => void;
  onFPSUpdate?: (fps: number) => void;
}

export class ARManager {
  public webxrManager: WebXRManager;
  public sessionManager: SessionManager;
  public hitTestManager: HitTestManager;
  public surfaceDetector: SurfaceDetector;
  public reticle: Reticle;
  public modelCache: ModelCache;
  public placementController: PlacementController;
  public lightingController: LightingController;
  public shadowController: ShadowController;

  private frameCount = 0;
  private lastFPSTime = performance.now();
  public currentFPS = 60;
  public latestClassification: SurfaceClassification | null = null;

  constructor(private options: ARManagerOptions) {
    this.webxrManager = new WebXRManager({ canvas: options.canvas, container: options.container });
    this.sessionManager = new SessionManager();
    this.hitTestManager = new HitTestManager();
    this.surfaceDetector = new SurfaceDetector();
    this.reticle = new Reticle();
    this.modelCache = ModelCache.getInstance();
    this.placementController = new PlacementController();
    this.lightingController = new LightingController(this.webxrManager.scene);
    this.shadowController = new ShadowController(this.webxrManager.scene);

    this.webxrManager.scene.add(this.reticle.mesh);
  }

  public async startAR(): Promise<void> {
    try {
      const session = await this.sessionManager.startXRSession();
      this.webxrManager.enableXR(session);
      const refSpace = this.sessionManager.getReferenceSpace();
      await this.hitTestManager.initHitTest(session, refSpace);

      this.webxrManager.startAnimationLoop((time, frame) => {
        this.renderLoop(time, frame);
      });
    } catch (err) {
      console.warn("[ARManager] Native WebXR start failed, proceeding with Camera Render loop");
      this.webxrManager.startAnimationLoop((time) => {
        this.renderLoop(time);
      });
    }
  }

  private renderLoop(time: number, frame?: any) {
    // Calculate FPS
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFPSTime >= 1000) {
      this.currentFPS = Math.round((this.frameCount * 1000) / (now - this.lastFPSTime));
      this.frameCount = 0;
      this.lastFPSTime = now;
      if (this.options.onFPSUpdate) {
        this.options.onFPSUpdate(this.currentFPS);
      }
    }

    this.reticle.updateAnimation(time);

    if (frame) {
      const refSpace = this.sessionManager.getReferenceSpace();
      const hitResult = this.hitTestManager.updateFrame(frame, refSpace);

      if (hitResult && hitResult.hitFound) {
        this.reticle.mesh.position.copy(hitResult.position);
        this.reticle.mesh.quaternion.copy(hitResult.orientation);
        this.reticle.setState("surface_found");

        const classification = this.surfaceDetector.classifySurface(hitResult.normal);
        this.latestClassification = classification;
        if (this.options.onSurfaceDetected) {
          this.options.onSurfaceDetected(classification);
        }
      }
    }
  }

  public dispose(): void {
    this.sessionManager.endSession();
    this.hitTestManager.dispose();
    this.webxrManager.dispose();
    this.placementController.clearAll();
  }
}
