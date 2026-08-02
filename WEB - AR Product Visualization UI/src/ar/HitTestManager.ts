import * as THREE from "three";

export interface HitTestResult {
  hitFound: boolean;
  position: THREE.Vector3;
  orientation: THREE.Quaternion;
  normal: THREE.Vector3;
}

export class HitTestManager {
  private xrHitTestSource: any = null;
  private targetPosition = new THREE.Vector3();
  private targetQuaternion = new THREE.Quaternion();
  private currentPosition = new THREE.Vector3();
  private currentQuaternion = new THREE.Quaternion();
  private smoothingFactor = 0.25;

  public async initHitTest(session: any, refSpace: any): Promise<void> {
    if (!session || !session.requestHitTestSource) return;
    try {
      const viewerSpace = await session.requestReferenceSpace("viewer");
      this.xrHitTestSource = await session.requestHitTestSource({ space: viewerSpace });
    } catch (err) {
      console.warn("[HitTestManager] Failed to create hit test source:", err);
    }
  }

  /**
   * Performs hit test on current XR frame with lerp position/orientation smoothing
   */
  public updateFrame(frame: any, refSpace: any): HitTestResult | null {
    if (!frame || !this.xrHitTestSource || !refSpace) return null;

    const hitTestResults = frame.getHitTestResults(this.xrHitTestSource);
    if (hitTestResults.length > 0) {
      const hit = hitTestResults[0];
      const pose = hit.getPose(refSpace);

      if (pose) {
        const { position, orientation } = pose.transform;
        this.targetPosition.set(position.x, position.y, position.z);
        this.targetQuaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);

        // Smooth position and rotation lerp to prevent jitter
        this.currentPosition.lerp(this.targetPosition, this.smoothingFactor);
        this.currentQuaternion.slerp(this.targetQuaternion, this.smoothingFactor);

        const normal = new THREE.Vector3(0, 1, 0).applyQuaternion(this.currentQuaternion);

        return {
          hitFound: true,
          position: this.currentPosition.clone(),
          orientation: this.currentQuaternion.clone(),
          normal,
        };
      }
    }

    return null;
  }

  public dispose(): void {
    if (this.xrHitTestSource) {
      try {
        this.xrHitTestSource.cancel();
      } catch (_) {}
      this.xrHitTestSource = null;
    }
  }
}
