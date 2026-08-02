import * as THREE from "three";

export class ShadowController {
  private shadowPlane: THREE.Mesh;

  constructor(scene: THREE.Scene) {
    const planeGeom = new THREE.PlaneGeometry(20, 20);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    this.shadowPlane = new THREE.Mesh(planeGeom, shadowMat);
    this.shadowPlane.rotation.x = -Math.PI / 2;
    this.shadowPlane.position.y = 0;
    this.shadowPlane.receiveShadow = true;
    scene.add(this.shadowPlane);
  }

  public setShadowOpacity(opacity: number): void {
    if (this.shadowPlane.material instanceof THREE.ShadowMaterial) {
      this.shadowPlane.material.opacity = opacity;
    }
  }
}
