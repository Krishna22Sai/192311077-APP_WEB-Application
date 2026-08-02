import * as THREE from "three";

export type ReticleState = "hidden" | "searching" | "surface_found" | "placement_ready" | "placed";

export class Reticle {
  public mesh: THREE.Group;
  private ringMesh: THREE.Mesh;
  private innerDotMesh: THREE.Mesh;
  private currentState: ReticleState = "searching";

  constructor() {
    this.mesh = new THREE.Group();

    // Outer Ring
    const ringGeom = new THREE.RingGeometry(0.28, 0.32, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide });
    this.ringMesh = new THREE.Mesh(ringGeom, ringMat);

    // Inner Dot
    const dotGeom = new THREE.CircleGeometry(0.06, 32);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.8 });
    this.innerDotMesh = new THREE.Mesh(dotGeom, dotMat);

    this.mesh.add(this.ringMesh);
    this.mesh.add(this.innerDotMesh);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, 0.01, 0);
  }

  public setState(state: ReticleState): void {
    this.currentState = state;

    switch (state) {
      case "hidden":
        this.mesh.visible = false;
        break;
      case "searching":
        this.mesh.visible = true;
        (this.ringMesh.material as THREE.MeshBasicMaterial).color.setHex(0x3b82f6); // Blue
        break;
      case "surface_found":
      case "placement_ready":
        this.mesh.visible = true;
        (this.ringMesh.material as THREE.MeshBasicMaterial).color.setHex(0x10b981); // Emerald
        break;
      case "placed":
        this.mesh.visible = false;
        break;
    }
  }

  public getState(): ReticleState {
    return this.currentState;
  }

  public updateAnimation(time: number): void {
    if (this.mesh.visible) {
      const pulse = 1 + Math.sin(time * 0.005) * 0.05;
      this.ringMesh.scale.set(pulse, pulse, 1);
    }
  }
}
