import * as THREE from "three";
import { PlacedModelInstance } from "../types";

export interface PlacementValidationOptions {
  minDistance?: number;
  maxDistance?: number;
  minOverlapRadius?: number;
}

export class PlacementController {
  private placedInstances: Map<string, THREE.Group> = new Map();
  private instanceData: Map<string, PlacedModelInstance> = new Map();

  constructor(private options: PlacementValidationOptions = {}) {
    this.options.minDistance = options.minDistance ?? 0.3;
    this.options.maxDistance = options.maxDistance ?? 10.0;
    this.options.minOverlapRadius = options.minOverlapRadius ?? 0.5;
  }

  public validatePlacement(position: THREE.Vector3, cameraPos: THREE.Vector3): boolean {
    const dist = position.distanceTo(cameraPos);
    if (dist < (this.options.minDistance || 0.3) || dist > (this.options.maxDistance || 10.0)) {
      return false;
    }

    // Check overlaps with existing placed objects
    for (const [_, model] of this.placedInstances) {
      if (model.position.distanceTo(position) < (this.options.minOverlapRadius || 0.5)) {
        return false;
      }
    }

    return true;
  }

  public addPlacement(
    id: string,
    productId: string,
    group: THREE.Group,
    position: THREE.Vector3,
    rotation: number,
    scale: number
  ): PlacedModelInstance {
    group.position.copy(position);
    group.rotation.y = (rotation * Math.PI) / 180;
    group.scale.setScalar(scale);

    this.placedInstances.set(id, group);

    const data: PlacedModelInstance = {
      id,
      productId,
      position: [position.x, position.y, position.z],
      rotation,
      scale,
    };
    this.instanceData.set(id, data);
    return data;
  }

  public removePlacement(id: string): THREE.Group | null {
    const group = this.placedInstances.get(id);
    if (group) {
      if (group.parent) group.parent.remove(group);
      this.placedInstances.delete(id);
      this.instanceData.delete(id);
      return group;
    }
    return null;
  }

  public getPlacedCount(): number {
    return this.placedInstances.size;
  }

  public getAllData(): PlacedModelInstance[] {
    return Array.from(this.instanceData.values());
  }

  public clearAll(): void {
    for (const [id, group] of this.placedInstances) {
      if (group.parent) group.parent.remove(group);
    }
    this.placedInstances.clear();
    this.instanceData.clear();
  }
}
