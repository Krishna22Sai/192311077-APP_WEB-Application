import * as THREE from "three";

export type SurfaceType = "floor" | "wall" | "ceiling" | "unknown";

export interface SurfaceClassification {
  surfaceType: SurfaceType;
  confidence: number; // 0.0 - 1.0
  stability: number;  // 0.0 - 1.0
  normal: THREE.Vector3;
}

export class SurfaceDetector {
  private historyNormals: THREE.Vector3[] = [];
  private maxHistory = 10;

  /**
   * Classifies surface type based on surface normal vector
   */
  public classifySurface(normal: THREE.Vector3): SurfaceClassification {
    const up = new THREE.Vector3(0, 1, 0);
    const dotUp = normal.dot(up);

    let surfaceType: SurfaceType = "unknown";
    let confidence = 0.5;

    if (dotUp > 0.85) {
      surfaceType = "floor";
      confidence = Math.min(1.0, 0.7 + (dotUp - 0.85) * 2);
    } else if (dotUp < -0.85) {
      surfaceType = "ceiling";
      confidence = 0.8;
    } else if (Math.abs(dotUp) < 0.3) {
      surfaceType = "wall";
      confidence = 0.9 - Math.abs(dotUp);
    }

    // Update history for stability calculation
    this.historyNormals.push(normal.clone());
    if (this.historyNormals.length > this.maxHistory) {
      this.historyNormals.shift();
    }

    const stability = this.calculateStability();

    return {
      surfaceType,
      confidence: Math.round(confidence * 100) / 100,
      stability: Math.round(stability * 100) / 100,
      normal,
    };
  }

  private calculateStability(): number {
    if (this.historyNormals.length < 2) return 1.0;
    let totalDiff = 0;
    for (let i = 1; i < this.historyNormals.length; i++) {
      totalDiff += 1 - this.historyNormals[i].dot(this.historyNormals[i - 1]);
    }
    const avgDiff = totalDiff / (this.historyNormals.length - 1);
    return Math.max(0, 1 - avgDiff * 5);
  }
}
