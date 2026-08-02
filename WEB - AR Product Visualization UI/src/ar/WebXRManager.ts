import * as THREE from "three";

export interface WebXRManagerConfig {
  canvas?: HTMLCanvasElement;
  container?: HTMLDivElement;
}

export class WebXRManager {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  private animationFrameId: number | null = null;
  private onRenderCallback: ((time: number, frame?: any) => void) | null = null;

  constructor(config: WebXRManagerConfig = {}) {
    this.scene = new THREE.Scene();

    const width = config.container?.clientWidth || window.innerWidth;
    const height = config.container?.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    this.camera.position.set(0, 1.8, 3.2);
    this.camera.lookAt(0, 0.6, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: config.canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    window.addEventListener("resize", this.handleResize);
  }

  public enableXR(session: any): void {
    if (this.renderer.xr) {
      this.renderer.xr.enabled = true;
      this.renderer.xr.setSession(session);
    }
  }

  public startAnimationLoop(onRender: (time: number, frame?: any) => void): void {
    this.onRenderCallback = onRender;
    if (this.renderer.xr && this.renderer.xr.enabled) {
      this.renderer.setAnimationLoop((time, frame) => {
        if (this.onRenderCallback) this.onRenderCallback(time, frame);
        this.renderer.render(this.scene, this.camera);
      });
    } else {
      const animate = (time: number) => {
        if (this.onRenderCallback) this.onRenderCallback(time);
        this.renderer.render(this.scene, this.camera);
        this.animationFrameId = requestAnimationFrame(animate);
      };
      this.animationFrameId = requestAnimationFrame(animate);
    }
  }

  public stopAnimationLoop(): void {
    if (this.renderer.xr && this.renderer.xr.enabled) {
      this.renderer.setAnimationLoop(null);
    }
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public handleResize = () => {
    const parent = this.renderer.domElement.parentElement;
    const width = parent?.clientWidth || window.innerWidth;
    const height = parent?.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public dispose(): void {
    this.stopAnimationLoop();
    window.removeEventListener("resize", this.handleResize);
    this.renderer.dispose();
  }
}
