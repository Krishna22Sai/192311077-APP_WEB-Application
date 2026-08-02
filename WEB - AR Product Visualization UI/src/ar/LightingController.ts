import * as THREE from "three";

export class LightingController {
  public ambientLight: THREE.AmbientLight;
  public dirLightPrimary: THREE.DirectionalLight;
  public dirLightFill: THREE.DirectionalLight;

  constructor(scene: THREE.Scene) {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(this.ambientLight);

    this.dirLightPrimary = new THREE.DirectionalLight(0xffffff, 1.4);
    this.dirLightPrimary.position.set(4, 8, 4);
    this.dirLightPrimary.castShadow = true;
    this.dirLightPrimary.shadow.mapSize.width = 2048;
    this.dirLightPrimary.shadow.mapSize.height = 2048;
    this.dirLightPrimary.shadow.bias = -0.0005;
    scene.add(this.dirLightPrimary);

    this.dirLightFill = new THREE.DirectionalLight(0x93c5fd, 0.6);
    this.dirLightFill.position.set(-4, 5, -3);
    scene.add(this.dirLightFill);
  }

  public updateLightIntensity(ambient: number, primary: number): void {
    this.ambientLight.intensity = ambient;
    this.dirLightPrimary.intensity = primary;
  }
}
