import * as THREE from "three";
import { createDottedTexture } from "./dottedTexture";

export interface ARSceneConfig {
  container: HTMLDivElement;
  isWallMounted?: boolean;
}

export interface ARSceneSetup {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  reticle: THREE.Group;
  surfacePlane: THREE.Mesh;
  dotTexture: THREE.CanvasTexture;
  cleanUp: () => void;
}

/**
 * Initializes and configures Three.js Scene, Camera, Renderer, Lighting, and Reticle.
 */
export function setupARScene({ container, isWallMounted = false }: ARSceneConfig): ARSceneSetup {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 1.8, 3.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
  dirLight.position.set(3, 8, 4);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
  fillLight.position.set(-3, 4, -2);
  scene.add(fillLight);

  // Surface Plane Grid
  const dotTexture = createDottedTexture("#ffffff", 30, 30);
  const planeGeom = new THREE.PlaneGeometry(15, 15);
  const planeMat = new THREE.MeshBasicMaterial({
    map: dotTexture,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  });

  const surfacePlane = new THREE.Mesh(planeGeom, planeMat);
  if (isWallMounted) {
    surfacePlane.position.set(0, 1.5, -2);
  } else {
    surfacePlane.rotation.x = -Math.PI / 2;
    surfacePlane.position.y = 0;
    surfacePlane.receiveShadow = true;
  }
  scene.add(surfacePlane);

  // Reticle
  const reticle = new THREE.Group();
  const ringGeom = new THREE.RingGeometry(0.28, 0.32, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide });
  const ringMesh = new THREE.Mesh(ringGeom, ringMat);

  const innerCircleGeom = new THREE.CircleGeometry(0.06, 32);
  const innerCircleMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.6 });
  const innerMesh = new THREE.Mesh(innerCircleGeom, innerCircleMat);

  reticle.add(ringMesh);
  reticle.add(innerMesh);

  if (isWallMounted) {
    reticle.position.set(0, 1.5, -1.98);
  } else {
    reticle.rotation.x = -Math.PI / 2;
    reticle.position.set(0, 0.01, 0);
  }
  scene.add(reticle);

  const handleResize = () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener("resize", handleResize);

  const cleanUp = () => {
    window.removeEventListener("resize", handleResize);
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  };

  return {
    scene,
    camera,
    renderer,
    reticle,
    surfacePlane,
    dotTexture,
    cleanUp,
  };
}
