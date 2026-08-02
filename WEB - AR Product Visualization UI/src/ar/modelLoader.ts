import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createProceduralModel } from "./proceduralModels";

export interface LoadModelOptions {
  modelUrl: string;
  productKey: string;
  targetSizeInMeters?: number;
  onProgress?: (event: ProgressEvent) => void;
}

export interface ModelNormalizationResult {
  normalizedGroup: THREE.Group;
  meshCount: number;
  boundingBox: THREE.Box3;
  size: THREE.Vector3;
  normalizedScale: number;
  rawMaxDim: number;
}

/**
 * Normalizes any 3D model (GLB or Procedural) to standard real-world dimensions in meters,
 * centers geometry on X & Z axes, and positions its base min.y at 0.
 */
export function normalizeAndPrepareModel(
  gltfScene: THREE.Group | THREE.Object3D,
  targetSizeInMeters: number = 1.2
): ModelNormalizationResult {
  const container = new THREE.Group();
  container.name = "AR_Model_Container";

  let meshCount = 0;
  gltfScene.visible = true;
  gltfScene.traverse((node) => {
    node.visible = true;
    if ((node as any).isMesh) {
      meshCount++;
      const mesh = node as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => {
            mat.visible = true;
            if (mat.opacity === 0) mat.opacity = 1.0;
            mat.needsUpdate = true;
          });
        } else {
          mesh.material.visible = true;
          if (mesh.material.opacity === 0) mesh.material.opacity = 1.0;
          mesh.material.needsUpdate = true;
        }
      }
    }
  });

  const rawBox = new THREE.Box3().setFromObject(gltfScene);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());

  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);

  let normScale = 1.0;
  if (maxDim > 0 && isFinite(maxDim)) {
    normScale = targetSizeInMeters / maxDim;
  }
  if (isNaN(normScale) || !isFinite(normScale) || normScale <= 0) {
    normScale = 1.0;
  }

  gltfScene.scale.setScalar(normScale);
  gltfScene.updateMatrixWorld(true);

  gltfScene.position.set(
    -rawCenter.x * normScale,
    -rawBox.min.y * normScale,
    -rawCenter.z * normScale
  );

  container.add(gltfScene);

  const finalBox = new THREE.Box3().setFromObject(container);
  const finalSize = finalBox.getSize(new THREE.Vector3());

  console.log(
    `[ARModelLoader] Model Normalized -> Meshes: ${meshCount}, Raw MaxDim: ${maxDim.toFixed(3)}, Scale: ${normScale.toFixed(6)}, Size(m): (${finalSize.x.toFixed(2)}, ${finalSize.y.toFixed(2)}, ${finalSize.z.toFixed(2)})`
  );

  return {
    normalizedGroup: container,
    meshCount,
    boundingBox: finalBox,
    size: finalSize,
    normalizedScale: normScale,
    rawMaxDim: maxDim,
  };
}

/**
 * Loads a GLTF model with automatic fallback to procedural models if loading fails or file is absent.
 */
export function loadARModel({
  modelUrl,
  productKey,
  targetSizeInMeters = 1.2,
  onProgress,
}: LoadModelOptions): Promise<THREE.Group> {
  return new Promise((resolve) => {
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        const result = normalizeAndPrepareModel(gltf.scene, targetSizeInMeters);
        resolve(result.normalizedGroup);
      },
      (progress) => {
        if (onProgress) onProgress(progress);
      },
      (error) => {
        console.warn(`[ARModelLoader] Failed to load 3D model from ${modelUrl}, rendering procedural model for ${productKey}:`, error);
        const proceduralGroup = createProceduralModel(productKey);
        const result = normalizeAndPrepareModel(proceduralGroup, targetSizeInMeters);
        resolve(result.normalizedGroup);
      }
    );
  });
}
