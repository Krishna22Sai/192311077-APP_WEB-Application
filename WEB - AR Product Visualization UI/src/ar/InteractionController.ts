import * as THREE from "three";

export class InteractionController {
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();

  public selectObjectAtScreenPoint(
    screenX: number,
    screenY: number,
    camera: THREE.Camera,
    objects: THREE.Object3D[]
  ): THREE.Object3D | null {
    this.mouse.x = (screenX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(screenY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, camera);
    const intersects = this.raycaster.intersectObjects(objects, true);

    if (intersects.length > 0) {
      let topObject = intersects[0].object;
      while (topObject.parent && topObject.parent.type !== "Scene") {
        topObject = topObject.parent;
      }
      return topObject;
    }

    return null;
  }
}
