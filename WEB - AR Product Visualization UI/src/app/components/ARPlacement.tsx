import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { X, RotateCw, Move, Download, Check, Sparkles, RefreshCcw } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import livingRoomEmpty from "@/assets/living_room_empty.png";
import { updateTransform, saveCapture, endSession, getBackendOrigin, getModelData } from "../../services";
import { useToast } from "./ui/ToastContext";
import { products } from "../../constants/models";
import { createProceduralModel, createDottedTexture, normalizeAndPrepareModel } from "../../ar";
import { ARPhase } from "../../types";
import { ROUTES } from "../../constants/routes";
import { SurfaceStatusBadge } from "../../components";

export function ARPlacement() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [phase, setPhase] = useState<ARPhase>("place");
    const [hasCamera, setHasCamera] = useState(false);
    const [chairScale, setChairScale] = useState(1.0);
    const [chairRotation, setChairRotation] = useState(0); // degrees
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [showFlash, setShowFlash] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [meshCount, setMeshCount] = useState(0);
    const [surfaceDetected, setSurfaceDetected] = useState(false);
    const [modelPlaced, setModelPlaced] = useState(false);
    const [cameraStatus, setCameraStatus] = useState<"loading" | "success" | "failed">("loading");
    const [placedPositionStr, setPlacedPositionStr] = useState<string>("0, 0, 0");
    const [placedScaleStr, setPlacedScaleStr] = useState<string>("1, 1, 1");
    const [isHitTestValid, setIsHitTestValid] = useState<boolean>(false);

    // Refs for stale-closure-safe values used inside tick()
    const phaseRef = useRef<ARPhase>("place");
    const modelPlacedRef = useRef(false);
    const surfaceDetectedRef = useRef(false);
    const updateTransformTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
      phaseRef.current = phase;
    }, [phase]);

    // Find active product
    const activeProductId = localStorage.getItem("ar_selected_product_id");
    let product = products.find((p) => p.id === activeProductId);

    if (!product && activeProductId) {
      product = {
        id: activeProductId,
        name: localStorage.getItem("ar_selected_product_name") || "Custom Product",
        price: "₹0.00",
        category: localStorage.getItem("ar_selected_product_category") || "Furniture",
        model_file: localStorage.getItem("ar_selected_product_model_file") || "chair.glb",
        description: "Custom product visualized in Web AR.",
        dimensions: "N/A",
        weight: "N/A",
        material: "N/A",
        placementMode: (localStorage.getItem("ar_selected_product_placement_mode") || "floor") as "floor" | "wall",
        accentColor: "from-blue-500 to-indigo-600",
        mockImageKey: (localStorage.getItem("ar_selected_product_placement_mode") || "floor") === "wall" ? "smart-tv" : "ergonomic-chair",
      };
    }

    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const roomImageRef = useRef<HTMLImageElement>(null);
    
    // Three.js References
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const modelGroupRef = useRef<THREE.Group | null>(null);
    const modelContentGroupRef = useRef<THREE.Group | null>(null);
    const gridHelperRef = useRef<THREE.Mesh | null>(null);
    const reticleRef = useRef<THREE.Group | null>(null);
    const reticleRingMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
    const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
    
    // WebXR API References & State
    const xrHitTestSourceRef = useRef<any>(null);
    const xrRefSpaceRef = useRef<any>(null);
    const [isWebXRSupported, setIsWebXRSupported] = useState<boolean>(false);

    // Touch/Mouse dragging states
    const dragStateRef = useRef({
      isDragging: false,
      isRotating: false,
      isPinching: false,
      lastX: 0,
      dragOffset: new THREE.Vector3(),
      initialPinchDist: 0,
      initialScale: 1.0,
    });

    const getTargetSizeInMeters = (prodId?: string): number => {
      if (!prodId) return 1.2;
      switch (prodId) {
        case "wall-outlet": return 0.15;
        case "desk-lamp": return 0.45;
        case "gaming-laptop":
        case "portable-table": return 0.5;
        case "dove-poster":
        case "mars-poster": return 0.85;
        case "wall-picture": return 0.8;
        case "smart-tv": return 1.1;
        case "ergonomic-chair":
        case "office-chair": return 1.0;
        case "study-table":
        case "dining-table":
        case "modern-sofa": return 1.4;
        case "refrigerator": return 1.6;
        default: return 1.2;
      }
    };

    const getTouchDistance = (touches: React.TouchList) => {
      if (touches.length < 2) return 0;
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    // Real Surface Detection & WebXR Support Verification
    useEffect(() => {
      setSurfaceDetected(false);
      surfaceDetectedRef.current = false;

      const verifyWebXR = async () => {
        const isSecure = window.isSecureContext || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
        if (!isSecure || !("xr" in navigator)) {
          setIsWebXRSupported(false);
          return;
        }

        try {
          const supported = await (navigator as any).xr.isSessionSupported("immersive-ar");
          setIsWebXRSupported(supported);
        } catch (err) {
          setIsWebXRSupported(false);
        }
      };

      verifyWebXR();
    }, []);

    useEffect(() => {
      // 1. Initialize Webcam
      const initWebcam = async () => {
        const isGranted = localStorage.getItem("ar_camera_granted");
        if (isGranted === "false") {
          setHasCamera(false);
          setCameraStatus("failed");
          return;
        }

        try {
          setCameraStatus("loading");
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
          });
          streamRef.current = stream;
          setHasCamera(true);
          setCameraStatus("success");
          localStorage.setItem("ar_camera_granted", "true");
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            setHasCamera(true);
            setCameraStatus("success");
            localStorage.setItem("ar_camera_granted", "true");
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (fallbackErr) {
            setHasCamera(false);
            setCameraStatus("failed");
          }
        }
      };
      initWebcam();

      // 2. Initialize Three.js Scene
      if (containerRef.current && canvasRef.current) {
        const container = containerRef.current;
        const rect = container.getBoundingClientRect();
        const initialWidth = rect.width || window.innerWidth || 800;
        const initialHeight = rect.height || window.innerHeight || 600;

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(60, initialWidth / initialHeight, 0.1, 100);
        camera.position.set(0, 1.8, 3.2);
        camera.lookAt(0, 0.6, 0);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current,
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setSize(initialWidth, initialHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        rendererRef.current = renderer;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
        scene.add(ambientLight);

        const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight1.position.set(5, 10, 5);
        dirLight1.castShadow = true;
        dirLight1.shadow.mapSize.width = 1024;
        dirLight1.shadow.mapSize.height = 1024;
        dirLight1.shadow.bias = -0.0005;
        scene.add(dirLight1);

        const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight2.position.set(-5, 5, -5);
        scene.add(dirLight2);

        // Parent Model Group
        const modelGroup = new THREE.Group();
        modelGroup.visible = false;
        scene.add(modelGroup);
        modelGroupRef.current = modelGroup;

        // Child Content Group
        const modelContentGroup = new THREE.Group();
        modelGroup.add(modelContentGroup);
        modelContentGroupRef.current = modelContentGroup;

        const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";
        
        // Scanning Grid Floor/Wall Helper
        if (mode === "floor") {
          const planeGeom = new THREE.PlaneGeometry(16, 16);
          planeGeom.rotateX(-Math.PI / 2);
          const texture = createDottedTexture("#ffffff", 24, 24);
          const planeMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
          const gridMesh = new THREE.Mesh(planeGeom, planeMat);
          gridMesh.position.y = 0.01;
          gridMesh.visible = false;
          scene.add(gridMesh);
          gridHelperRef.current = gridMesh;
        } else {
          const planeGeom = new THREE.PlaneGeometry(14, 14);
          const texture = createDottedTexture("#ffffff", 20, 20);
          const planeMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
          const gridMesh = new THREE.Mesh(planeGeom, planeMat);
          gridMesh.position.z = -1.5;
          gridMesh.visible = false;
          scene.add(gridMesh);
          gridHelperRef.current = gridMesh;
        }

        // Reticle Ring Target
        const reticleGroup = new THREE.Group();
        const outerRingGeom = new THREE.RingGeometry(0.32, 0.40, 64);
        if (mode === "floor") {
          outerRingGeom.rotateX(-Math.PI / 2);
        }
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
        const outerRingMesh = new THREE.Mesh(outerRingGeom, ringMat);
        reticleGroup.add(outerRingMesh);

        const innerRingGeom = new THREE.RingGeometry(0.12, 0.18, 32);
        if (mode === "floor") {
          innerRingGeom.rotateX(-Math.PI / 2);
        }
        const innerRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
        const innerRingMesh = new THREE.Mesh(innerRingGeom, innerRingMat);
        reticleGroup.add(innerRingMesh);

        const dotGeom = new THREE.CircleGeometry(0.05, 16);
        if (mode === "floor") {
          dotGeom.rotateX(-Math.PI / 2);
        }
        const dotMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 1.0 });
        const dotMesh = new THREE.Mesh(dotGeom, dotMat);
        reticleGroup.add(dotMesh);

        reticleGroup.visible = false;
        scene.add(reticleGroup);
        reticleRef.current = reticleGroup;
        reticleRingMatRef.current = ringMat;

        // GLB Loader with automatic normalization & detailed logging
        const loadGLBModel = (url: string, onSuccess: () => void, onError: (err: any) => void) => {
          console.log(`[WebAR] Requesting GLB model load from: ${url}`);
          const loader = new GLTFLoader();
          loader.load(
            url,
            (gltf) => {
              const targetSize = getTargetSizeInMeters(product?.id);
              const result = normalizeAndPrepareModel(gltf.scene, targetSize);

              if (modelContentGroupRef.current) {
                while (modelContentGroupRef.current.children.length > 0) {
                  modelContentGroupRef.current.remove(modelContentGroupRef.current.children[0]);
                }
                modelContentGroupRef.current.add(result.normalizedGroup);
              }

              setMeshCount(result.meshCount);

              console.log(`[WebAR Model Loaded] URL: ${url}`);
              console.log(`[WebAR Model Loaded] Mesh Count: ${result.meshCount}`);
              console.log(`[WebAR Model Loaded] Bounding Box Max Dimension: ${result.rawMaxDim.toFixed(3)}m`);
              console.log(`[WebAR Model Loaded] Normalization Scale Factor: ${result.normalizedScale}`);
              console.log(`[WebAR Model Loaded] Target Size: ${targetSize}m`);

              gltf.scene.traverse((child) => {
                if ((child as any).isMesh) {
                  console.log("Mesh:", child.name || "unnamed_mesh", child.visible, (child as THREE.Mesh).material);
                }
              });

              onSuccess();
            },
            undefined,
            (err) => {
              onError(err);
            }
          );
        };

        // Initialize procedural fallback initially to guarantee immediate rendering capability
        const targetSize = getTargetSizeInMeters(product?.id);
        const initialProc = createProceduralModel(product?.mockImageKey || "ergonomic-chair");
        const normalizedInitialProc = normalizeAndPrepareModel(initialProc, targetSize);
        if (modelContentGroupRef.current) {
          modelContentGroupRef.current.add(normalizedInitialProc.normalizedGroup);
        }
        setMeshCount(normalizedInitialProc.meshCount);

        const handleProceduralFallback = () => {
          console.warn("[WebAR] Falling back to normalized procedural model for:", product?.mockImageKey);
          const proc = createProceduralModel(product?.mockImageKey || "ergonomic-chair");
          const normalizedProc = normalizeAndPrepareModel(proc, targetSize);
          if (modelContentGroupRef.current) {
            while (modelContentGroupRef.current.children.length > 0) {
              modelContentGroupRef.current.remove(modelContentGroupRef.current.children[0]);
            }
            modelContentGroupRef.current.add(normalizedProc.normalizedGroup);
          }
          setMeshCount(normalizedProc.meshCount);
          setIsModelLoaded(true);
        };

        const isFallback = localStorage.getItem("ar_session_fallback") === "true";
        const modelFile = product ? product.model_file : "chair.glb";
        const localUrl = `/3D-model/${modelFile}`;

        const startLoadingProcess = async () => {
          if (!isFallback) {
            try {
              const modelData = await getModelData();
              if (modelData && modelData.model_url) {
                if (modelData.scale !== undefined) {
                  setChairScale(modelData.scale);
                  if (modelGroupRef.current) {
                    modelGroupRef.current.scale.setScalar(modelData.scale);
                  }
                }
                if (modelData.rotation !== undefined) {
                  setChairRotation(modelData.rotation);
                  if (modelGroupRef.current) {
                    modelGroupRef.current.rotation.y = (modelData.rotation * Math.PI) / 180;
                  }
                }

                loadGLBModel(
                  modelData.model_url,
                  () => setIsModelLoaded(true),
                  (err) => {
                    console.warn("[WebAR] Failed to load dynamic model_url. Trying local fallback...", err);
                    loadGLBModel(
                      localUrl,
                      () => setIsModelLoaded(true),
                      () => handleProceduralFallback()
                    );
                  }
                );
                return;
              }
            } catch (err) {
              console.warn("[WebAR] Backend metadata fetch error, trying default remote/local URL...", err);
            }

            const extUrl = localStorage.getItem("ar_external_model_url");
            const remoteUrl = extUrl || `${getBackendOrigin()}/3D-model/${modelFile}`;
            loadGLBModel(
              remoteUrl,
              () => setIsModelLoaded(true),
              (err) => {
                console.warn("[WebAR] Failed to load remote GLB. Trying local fallback...", err);
                loadGLBModel(
                  localUrl,
                  () => setIsModelLoaded(true),
                  () => handleProceduralFallback()
                );
              }
            );
          } else {
            loadGLBModel(
              localUrl,
              () => setIsModelLoaded(true),
              () => handleProceduralFallback()
            );
          }
        };

        startLoadingProcess();

        // Single Unified Render Loop via renderer.setAnimationLoop
        const arMode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";

        const tick = (_timestamp?: number, frame?: any) => {
          let validTargetPos: THREE.Vector3 | null = null;
          let validTargetQuat: THREE.Quaternion | null = null;
          let isValidSurface = false;

          if (frame && xrHitTestSourceRef.current && xrRefSpaceRef.current && phaseRef.current === "place" && !modelPlacedRef.current) {
            const hitTestResults = frame.getHitTestResults(xrHitTestSourceRef.current);
            if (hitTestResults.length > 0) {
              const hit = hitTestResults[0];
              const pose = hit.getPose(xrRefSpaceRef.current);
              if (pose) {
                const pos = new THREE.Vector3(pose.transform.position.x, pose.transform.position.y, pose.transform.position.z);
                const orient = new THREE.Quaternion(pose.transform.orientation.x, pose.transform.orientation.y, pose.transform.orientation.z, pose.transform.orientation.w);
                const normal = new THREE.Vector3(0, 1, 0).applyQuaternion(orient);

                const isCorrectOrientation = arMode === "wall" ? Math.abs(normal.y) < 0.4 : normal.y > 0.6;
                if (isCorrectOrientation && !isNaN(pos.x) && isFinite(pos.x)) {
                  validTargetPos = pos;
                  validTargetQuat = orient;
                  isValidSurface = true;
                }
              }
            }
          } else if (cameraRef.current && sceneRef.current && phaseRef.current === "place" && !modelPlacedRef.current) {
            raycasterRef.current.setFromCamera(new THREE.Vector2(0, 0), cameraRef.current);
            const surfacePlane = arMode === "wall"
              ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5)
              : new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

            const intersectPoint = new THREE.Vector3();
            const hasHit = raycasterRef.current.ray.intersectPlane(surfacePlane, intersectPoint);

            if (hasHit && !isNaN(intersectPoint.x) && isFinite(intersectPoint.x)) {
              if (arMode === "wall") {
                intersectPoint.x = THREE.MathUtils.clamp(intersectPoint.x, -1.5, 1.5);
                intersectPoint.y = THREE.MathUtils.clamp(intersectPoint.y, 0.4, 1.8);
                intersectPoint.z = -1.5;
              } else {
                intersectPoint.x = THREE.MathUtils.clamp(intersectPoint.x, -1.5, 1.5);
                intersectPoint.y = 0.01;
                intersectPoint.z = THREE.MathUtils.clamp(intersectPoint.z, -2.5, -0.6);
              }

              const dist = cameraRef.current.position.distanceTo(intersectPoint);
              if (dist >= 0.3 && dist <= 6.0) {
                validTargetPos = intersectPoint;
                isValidSurface = true;
              }
            }
          }

          setIsHitTestValid(isValidSurface);

          if (isValidSurface && validTargetPos) {
            if (reticleRef.current) {
              reticleRef.current.position.lerp(validTargetPos, 0.25);
              if (validTargetQuat) {
                reticleRef.current.quaternion.slerp(validTargetQuat, 0.25);
              }
              reticleRef.current.visible = true;
            }
            if (reticleRingMatRef.current) {
              reticleRingMatRef.current.color.setHex(0x10b981);
            }
            if (gridHelperRef.current) {
              gridHelperRef.current.visible = true;
            }

            if (!surfaceDetectedRef.current) {
              surfaceDetectedRef.current = true;
              setSurfaceDetected(true);
            }
          } else {
            if (reticleRef.current && phaseRef.current === "place") {
              reticleRef.current.visible = false;
            }
            if (gridHelperRef.current && phaseRef.current === "place") {
              gridHelperRef.current.visible = false;
            }
            if (surfaceDetectedRef.current) {
              surfaceDetectedRef.current = false;
              setSurfaceDetected(false);
            }
          }

          if (rendererRef.current && sceneRef.current && cameraRef.current) {
            if (reticleRef.current && reticleRef.current.visible) {
              const pulse = 1.0 + Math.sin(Date.now() * 0.005) * 0.08;
              reticleRef.current.scale.set(pulse, pulse, pulse);
            }

            rendererRef.current.render(sceneRef.current, cameraRef.current);
          }
        };

        renderer.setAnimationLoop((timestamp, frame) => tick(timestamp, frame));

        const resizeObserver = new ResizeObserver((entries) => {
          if (!entries || entries.length === 0) return;
          const { width, height } = entries[0].contentRect;
          if (width > 0 && height > 0) {
            if (cameraRef.current) {
              cameraRef.current.aspect = width / height;
              cameraRef.current.updateProjectionMatrix();
            }
            if (rendererRef.current) {
              rendererRef.current.setSize(width, height);
            }
          }
        });
        resizeObserver.observe(container);

        const handleResize = () => {
          const r = container.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            if (cameraRef.current) {
              cameraRef.current.aspect = r.width / r.height;
              cameraRef.current.updateProjectionMatrix();
            }
            if (rendererRef.current) {
              rendererRef.current.setSize(r.width, r.height);
            }
          }
        };
        window.addEventListener("resize", handleResize);

        return () => {
          if (rendererRef.current) {
            rendererRef.current.setAnimationLoop(null);
          }
          window.removeEventListener("resize", handleResize);
          resizeObserver.disconnect();

          if (sceneRef.current) {
            sceneRef.current.traverse((node: any) => {
              if (node.isMesh) {
                if (node.geometry) node.geometry.dispose();
                if (Array.isArray(node.material)) {
                  node.material.forEach((mat: any) => {
                    if (mat.map) mat.map.dispose();
                    mat.dispose();
                  });
                } else if (node.material) {
                  if (node.material.map) node.material.map.dispose();
                  node.material.dispose();
                }
              }
            });
          }

          if (rendererRef.current) {
            rendererRef.current.dispose();
          }
        };
      }

      return () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
      };
    }, [product]);

    const queueTransformUpdate = (scale: number, rotation: number) => {
      if (updateTransformTimeoutRef.current) {
        clearTimeout(updateTransformTimeoutRef.current);
      }
      updateTransformTimeoutRef.current = window.setTimeout(async () => {
        await updateTransform(scale, rotation);
      }, 300);
    };

    const handleExit = async () => {
      await endSession();
      const redirectUrl = localStorage.getItem("ar_redirect_url");
      if (redirectUrl) {
        localStorage.removeItem("ar_redirect_url");
        localStorage.removeItem("ar_selected_product_id");
        localStorage.removeItem("ar_external_model_url");
        window.location.href = redirectUrl;
      } else {
        navigate("/");
      }
    };

    // Placement Action Event
    const handleContainerTap = (e: React.MouseEvent<HTMLDivElement>) => {
      if (modelPlaced || phase === "interact") {
        return;
      }

      if (!surfaceDetected) {
        return;
      }

      if (!canvasRef.current || !cameraRef.current || !modelGroupRef.current || !reticleRef.current) return;

      const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";

      if (modelContentGroupRef.current && modelContentGroupRef.current.children.length === 0) {
        console.warn("[WebAR] Model content empty at placement time, adding fallback procedural model");
        const proc = createProceduralModel(product?.mockImageKey || "ergonomic-chair");
        const targetSize = getTargetSizeInMeters(product?.id);
        const normalizedProc = normalizeAndPrepareModel(proc, targetSize).normalizedGroup;
        modelContentGroupRef.current.add(normalizedProc);
      }

      const placementPos = reticleRef.current.position.clone();
      const placementQuat = reticleRef.current.quaternion.clone();

      if (mode === "wall") {
        const wallNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(placementQuat);
        placementPos.add(wallNormal.multiplyScalar(0.02));
      }

      modelGroupRef.current.position.copy(placementPos);
      modelGroupRef.current.scale.setScalar(chairScale);
      modelGroupRef.current.rotation.y = (chairRotation * Math.PI) / 180;

      if (modelContentGroupRef.current) {
        if (mode === "wall") {
          modelContentGroupRef.current.quaternion.copy(placementQuat);
        } else {
          modelContentGroupRef.current.quaternion.identity();
        }
      }

      modelGroupRef.current.visible = true;
      if (modelContentGroupRef.current) {
        modelContentGroupRef.current.visible = true;
        modelContentGroupRef.current.traverse((child) => {
          child.visible = true;
          if ((child as any).isMesh) {
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach((m) => { m.visible = true; m.needsUpdate = true; });
              } else {
                mesh.material.visible = true;
                mesh.material.needsUpdate = true;
              }
            }
          }
        });
      }

      sceneRef.current?.updateMatrixWorld(true);

      if (reticleRef.current) {
        reticleRef.current.visible = false;
      }
      if (gridHelperRef.current) {
        gridHelperRef.current.visible = false;
      }

      setPlacedPositionStr(`${placementPos.x.toFixed(2)}, ${placementPos.y.toFixed(2)}, ${placementPos.z.toFixed(2)}`);
      setPlacedScaleStr(`${chairScale.toFixed(2)}, ${chairScale.toFixed(2)}, ${chairScale.toFixed(2)}`);
      
      setModelPlaced(true);
      modelPlacedRef.current = true;
      setPhase("interact");
      phaseRef.current = "interact";

      console.log(
        `[WebAR Verification] Model Placed at Pos: (${placementPos.x.toFixed(3)}, ${placementPos.y.toFixed(3)}, ${placementPos.z.toFixed(3)}), Mode: ${mode}, Scale: ${chairScale}`
      );

      queueTransformUpdate(chairScale, chairRotation);
    };

    // Touch/Mouse gesture handlers
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      if (phase !== "interact" || !canvasRef.current || !cameraRef.current || !modelGroupRef.current) return;
      
      const touches = e.touches;
      if (touches.length === 1) {
        const clientX = touches[0].clientX;
        const clientY = touches[0].clientY;
        const rect = canvasRef.current.getBoundingClientRect();
        const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
        
        raycasterRef.current.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(modelGroupRef.current.children, true);
        
        if (intersects.length > 0) {
          dragStateRef.current.isDragging = true;
          const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";
          const floorPlane = mode === "wall" 
            ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5)
            : new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
            
          const intersectPoint = new THREE.Vector3();
          raycasterRef.current.ray.intersectPlane(floorPlane, intersectPoint);
          dragStateRef.current.dragOffset.copy(modelGroupRef.current.position).sub(intersectPoint);
        } else {
          dragStateRef.current.isRotating = true;
          dragStateRef.current.lastX = clientX;
        }
      } else if (touches.length === 2) {
        dragStateRef.current.isPinching = true;
        dragStateRef.current.initialPinchDist = getTouchDistance(touches);
        dragStateRef.current.initialScale = modelGroupRef.current.scale.x;
      }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
      if (phase !== "interact" || !canvasRef.current || !cameraRef.current || !modelGroupRef.current) return;
      
      const touches = e.touches;
      if (dragStateRef.current.isDragging && touches.length === 1) {
        const clientX = touches[0].clientX;
        const clientY = touches[0].clientY;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
        
        raycasterRef.current.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
        
        const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";
        const floorPlane = mode === "wall" 
          ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5)
          : new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
          
        const intersectPoint = new THREE.Vector3();
        raycasterRef.current.ray.intersectPlane(floorPlane, intersectPoint);
        
        const newPos = intersectPoint.add(dragStateRef.current.dragOffset);
        if (mode === "wall") {
          modelGroupRef.current.position.set(
            Math.max(-2.5, Math.min(2.5, newPos.x)),
            Math.max(-2, Math.min(3, newPos.y)),
            -1.5
          );
        } else {
          modelGroupRef.current.position.set(
            Math.max(-3, Math.min(3, newPos.x)),
            0,
            Math.max(-5, Math.min(1.5, newPos.z))
          );
        }
        setPlacedPositionStr(`${modelGroupRef.current.position.x.toFixed(2)}, ${modelGroupRef.current.position.y.toFixed(2)}, ${modelGroupRef.current.position.z.toFixed(2)}`);
      } else if (dragStateRef.current.isRotating && touches.length === 1) {
        const clientX = touches[0].clientX;
        const deltaX = clientX - dragStateRef.current.lastX;
        dragStateRef.current.lastX = clientX;
        
        modelGroupRef.current.rotation.y += deltaX * 0.015;
        
        let deg = Math.round((modelGroupRef.current.rotation.y * 180) / Math.PI) % 360;
        if (deg < 0) deg += 360;
        setChairRotation(deg);
        queueTransformUpdate(modelGroupRef.current.scale.x, deg);
      } else if (dragStateRef.current.isPinching && touches.length === 2) {
        const currentDist = getTouchDistance(touches);
        if (dragStateRef.current.initialPinchDist > 0) {
          const ratio = currentDist / dragStateRef.current.initialPinchDist;
          const newScale = Math.max(0.4, Math.min(2.2, dragStateRef.current.initialScale * ratio));
          
          modelGroupRef.current.scale.setScalar(newScale);
          setChairScale(newScale);
          setPlacedScaleStr(`${newScale.toFixed(2)}, ${newScale.toFixed(2)}, ${newScale.toFixed(2)}`);
          queueTransformUpdate(newScale, chairRotation);
        }
      }
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
      if (phase !== "interact" || !canvasRef.current || !cameraRef.current || !modelGroupRef.current) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      const rect = canvasRef.current.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
      
      raycasterRef.current.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
      const intersects = raycasterRef.current.intersectObjects(modelGroupRef.current.children, true);
      
      if (intersects.length > 0) {
        dragStateRef.current.isDragging = true;
        const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";
        const floorPlane = mode === "wall" 
          ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5)
          : new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
          
        const intersectPoint = new THREE.Vector3();
        raycasterRef.current.ray.intersectPlane(floorPlane, intersectPoint);
        dragStateRef.current.dragOffset.copy(modelGroupRef.current.position).sub(intersectPoint);
      } else {
        dragStateRef.current.isRotating = true;
        dragStateRef.current.lastX = clientX;
      }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (phase !== "interact" || !canvasRef.current || !cameraRef.current || !modelGroupRef.current) return;
      
      if (dragStateRef.current.isDragging) {
        const clientX = e.clientX;
        const clientY = e.clientY;
        const rect = canvasRef.current.getBoundingClientRect();
        const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
        
        raycasterRef.current.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
        const mode = localStorage.getItem("ar_mode") || (product?.placementMode) || "floor";
        const floorPlane = mode === "wall" 
          ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5)
          : new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
          
        const intersectPoint = new THREE.Vector3();
        raycasterRef.current.ray.intersectPlane(floorPlane, intersectPoint);
        
        const newPos = intersectPoint.add(dragStateRef.current.dragOffset);
        if (mode === "wall") {
          modelGroupRef.current.position.set(
            Math.max(-2.5, Math.min(2.5, newPos.x)),
            Math.max(-2, Math.min(3, newPos.y)),
            -1.5
          );
        } else {
          modelGroupRef.current.position.set(
            Math.max(-3, Math.min(3, newPos.x)),
            0,
            Math.max(-5, Math.min(1.5, newPos.z))
          );
        }
        setPlacedPositionStr(`${modelGroupRef.current.position.x.toFixed(2)}, ${modelGroupRef.current.position.y.toFixed(2)}, ${modelGroupRef.current.position.z.toFixed(2)}`);
      } else if (dragStateRef.current.isRotating) {
        const clientX = e.clientX;
        const deltaX = clientX - dragStateRef.current.lastX;
        dragStateRef.current.lastX = clientX;
        
        modelGroupRef.current.rotation.y += deltaX * 0.015;
        let deg = Math.round((modelGroupRef.current.rotation.y * 180) / Math.PI) % 360;
        if (deg < 0) deg += 360;
        setChairRotation(deg);
        queueTransformUpdate(modelGroupRef.current.scale.x, deg);
      }
    };

    const handleMouseUp = () => {
      dragStateRef.current.isDragging = false;
      dragStateRef.current.isRotating = false;
    };

    const handleTouchEnd = () => {
      dragStateRef.current.isDragging = false;
      dragStateRef.current.isRotating = false;
      dragStateRef.current.isPinching = false;
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if (phase !== "interact" || !modelGroupRef.current) return;
      const delta = e.deltaY;
      const ratio = delta > 0 ? 0.93 : 1.07;
      const newScale = Math.max(0.4, Math.min(2.2, modelGroupRef.current.scale.x * ratio));
      
      modelGroupRef.current.scale.setScalar(newScale);
      setChairScale(newScale);
      setPlacedScaleStr(`${newScale.toFixed(2)}, ${newScale.toFixed(2)}, ${newScale.toFixed(2)}`);
      queueTransformUpdate(newScale, chairRotation);
    };

    const handleCapture = () => {
      try {
        if (!containerRef.current || !canvasRef.current) throw new Error("Viewport missing");

        setShowFlash(true);
        setTimeout(() => setShowFlash(false), 250);

        const dpr = Math.min(window.devicePixelRatio, 2);
        const mergeCanvas = document.createElement("canvas");
        const rect = containerRef.current.getBoundingClientRect();
        
        mergeCanvas.width = rect.width * dpr;
        mergeCanvas.height = rect.height * dpr;

        const ctx = mergeCanvas.getContext("2d");
        if (!ctx) throw new Error("2D Context unavailable");

        const cWidth = mergeCanvas.width;
        const cHeight = mergeCanvas.height;

        if (hasCamera && videoRef.current) {
          const video = videoRef.current;
          const vWidthRaw = video.videoWidth;
          const vHeightRaw = video.videoHeight;

          if (vWidthRaw > 0 && vHeightRaw > 0) {
            const isPortrait = window.innerHeight > window.innerWidth;
            const videoIsLandscape = vWidthRaw > vHeightRaw;
            const needsRotation = isPortrait && videoIsLandscape;

            if (needsRotation) {
              const scaleX = cHeight / vWidthRaw;
              const scaleY = cWidth / vHeightRaw;
              const scale = Math.max(scaleX, scaleY);

              const sWidth = cHeight / scale;
              const sHeight = cWidth / scale;
              const sX = (vWidthRaw - sWidth) / 2;
              const sY = (vHeightRaw - sHeight) / 2;

              ctx.save();
              ctx.translate(cWidth / 2, cHeight / 2);
              ctx.rotate(Math.PI / 2);
              ctx.drawImage(video, sX, sY, sWidth, sHeight, -cHeight / 2, -cWidth / 2, cHeight, cWidth);
              ctx.restore();
            } else {
              const scaleX = cWidth / vWidthRaw;
              const scaleY = cHeight / vHeightRaw;
              const scale = Math.max(scaleX, scaleY);

              const sWidth = cWidth / scale;
              const sHeight = cHeight / scale;
              const sX = (vWidthRaw - sWidth) / 2;
              const sY = (vHeightRaw - sHeight) / 2;

              ctx.drawImage(video, sX, sY, sWidth, sHeight, 0, 0, cWidth, cHeight);
            }
          } else {
            ctx.drawImage(video, 0, 0, cWidth, cHeight);
          }
        } else if (roomImageRef.current) {
          const img = roomImageRef.current;
          const imgWidth = img.naturalWidth || img.width;
          const imgHeight = img.naturalHeight || img.height;

          if (imgWidth > 0 && imgHeight > 0) {
            const scaleX = cWidth / imgWidth;
            const scaleY = cHeight / imgHeight;
            const scale = Math.max(scaleX, scaleY);

            const sWidth = cWidth / scale;
            const sHeight = cHeight / scale;
            const sX = (imgWidth - sWidth) / 2;
            const sY = (imgHeight - sHeight) / 2;

            ctx.drawImage(img, sX, sY, sWidth, sHeight, 0, 0, cWidth, cHeight);
          } else {
            ctx.drawImage(img, 0, 0, cWidth, cHeight);
          }
        }

        ctx.drawImage(canvasRef.current, 0, 0, mergeCanvas.width, mergeCanvas.height);

        const dataUrl = mergeCanvas.toDataURL("image/png");
        setCapturedImage(dataUrl);
        setPhase("preview");
      } catch (err) {
        console.error("Capture failed:", err);
      }
    };

    const handleSave = async () => {
      if (!capturedImage) return;

      const imageUrl = await saveCapture(capturedImage);
      console.log("Capture saved on Django backend. Public URL:", imageUrl);

      const link = document.createElement("a");
      link.href = capturedImage;
      link.download = `${product?.id || "product"}_webAR_visualization.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await endSession();

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        const redirectUrl = localStorage.getItem("ar_redirect_url");
        if (redirectUrl) {
          localStorage.removeItem("ar_redirect_url");
          localStorage.removeItem("ar_selected_product_id");
          localStorage.removeItem("ar_external_model_url");
          window.location.href = redirectUrl;
        } else {
          navigate("/");
        }
      }, 2200);
    };

    return (
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleContainerTap}
        className="flex-1 flex flex-col bg-black relative overflow-hidden select-none min-h-screen"
      >
        {phase !== "preview" && (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-300 ${
                hasCamera ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
            {cameraStatus === "failed" && (
              <div className="absolute inset-0 z-0">
                <img
                  ref={roomImageRef}
                  src={livingRoomEmpty}
                  alt="Background Living Room"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/20" />
              </div>
            )}
            {cameraStatus === "loading" && (
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-3 z-0">
                <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-emerald-500 animate-spin" />
                <div className="text-white/40 text-xs font-light tracking-wide uppercase">Connecting to camera...</div>
              </div>
            )}
          </>
        )}

        {phase === "preview" && (
          <div className="absolute inset-0 z-0 bg-slate-950 flex items-center justify-center">
            {capturedImage && (
              <img
                src={capturedImage}
                alt="AR Capture Preview"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        )}

        {phase !== "preview" && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          />
        )}

        {/* Top Floating Popups Container */}
        <div className="absolute top-4 left-0 right-0 flex flex-col items-center px-4 z-30 pointer-events-none gap-2">
          <SurfaceStatusBadge
            status={surfaceDetected ? "detected" : "searching"}
            placementMode={(product?.placementMode as any) || "floor"}
          />
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-md w-full px-6 py-2.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-center shadow-xl"
          >
            <div className="text-sm font-semibold text-white tracking-wide mb-0.5">
              {product?.name || "3D Product"}
            </div>
            <p className="text-white/60 text-xs font-light">
              {!modelPlaced
                ? "Tap on the reticle target plane to place the object"
                : "Product placed! Drag to adjust position or use tools"}
            </p>
          </motion.div>

          {/* Status Notification Pill */}
          {!modelPlaced && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-5 py-2 rounded-full bg-slate-900/90 backdrop-blur-md text-white/90 text-xs font-light flex items-center gap-2 border border-white/10 shadow-xl"
            >
              <span className={`w-2.5 h-2.5 rounded-full ${surfaceDetected ? "bg-emerald-500 animate-ping" : "bg-red-500 animate-pulse"}`} />
              <span>
                {!surfaceDetected
                  ? "No surface detected. Move your camera slowly."
                  : "Surface detected. Tap to place object."}
              </span>
            </motion.div>
          )}

          {modelPlaced && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-5 py-2 rounded-full bg-slate-900/90 backdrop-blur-md text-white/90 text-xs font-light flex items-center gap-2 border border-white/10 shadow-xl"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Object placed successfully. Drag to move, rotate, or scale.</span>
            </motion.div>
          )}
        </div>

        {phase === "interact" && (
          <div className="absolute top-36 right-6 z-30 flex flex-col gap-4 max-w-xs w-52 p-4 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/10 shadow-xl pointer-events-auto">
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs text-white/50">
                <span className="flex items-center gap-1.5"><RotateCw className="w-3.5 h-3.5 text-blue-400" /> Rotate</span>
                <span className="font-semibold text-white/80">{chairRotation}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={chairRotation}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setChairRotation(val);
                  if (modelGroupRef.current) {
                    modelGroupRef.current.rotation.y = (val * Math.PI) / 180;
                  }
                  queueTransformUpdate(chairScale, val);
                }}
                className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs text-white/50">
                <span className="flex items-center gap-1.5"><Move className="w-3.5 h-3.5 text-violet-400" /> Size</span>
                <span className="font-semibold text-white/80">{Math.round(chairScale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.2"
                step="0.05"
                value={chairScale}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setChairScale(val);
                  if (modelGroupRef.current) {
                    modelGroupRef.current.scale.setScalar(val);
                  }
                  setPlacedScaleStr(`${val.toFixed(2)}, ${val.toFixed(2)}, ${val.toFixed(2)}`);
                  queueTransformUpdate(val, chairRotation);
                }}
                className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
            </div>

            <button
              onClick={() => {
                setChairScale(1.0);
                setChairRotation(0);
                if (modelGroupRef.current) {
                  modelGroupRef.current.scale.setScalar(1.0);
                  modelGroupRef.current.rotation.y = 0;
                }
                setPlacedScaleStr("1.00, 1.00, 1.00");
                queueTransformUpdate(1.0, 0);
              }}
              className="w-full py-1.5 text-center text-xs bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 text-white/70 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <RefreshCcw className="w-3 h-3" /> Reset Controls
            </button>

            <button
              onClick={() => {
                if (modelGroupRef.current) {
                  modelGroupRef.current.visible = false;
                }
                if (reticleRef.current) {
                  reticleRef.current.visible = true;
                }
                if (gridHelperRef.current) {
                  gridHelperRef.current.visible = true;
                }
                setModelPlaced(false);
                setPhase("place");
              }}
              className="w-full py-1.5 text-center text-xs bg-emerald-500/20 hover:bg-emerald-500/30 rounded-lg border border-emerald-500/30 text-emerald-300 font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Move className="w-3.5 h-3.5" /> Re-Place Product
            </button>
          </div>
        )}

        <div className="absolute bottom-0 inset-x-0 pt-8 pb-8 px-6 z-30 pointer-events-auto flex flex-col items-center">
          <div className="max-w-md w-full flex flex-col items-center gap-3">
            {phase === "place" && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleExit}
                className="w-full py-3.5 px-6 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-center cursor-pointer shadow-lg transition-all"
              >
                Close AR View
              </motion.button>
            )}

            {/* Side-by-side action buttons: Capture & Close AR View */}
            {phase === "interact" && (
              <div className="w-full flex flex-row gap-3">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCapture}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-medium text-center cursor-pointer border border-white/10 transition-all shadow-lg"
                >
                  Capture
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExit}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-center cursor-pointer shadow-lg transition-all"
                >
                  Close AR View
                </motion.button>
              </div>
            )}

            {phase === "preview" && (
              <div className="w-full flex justify-between gap-4">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  Save
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExit}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-center cursor-pointer shadow-lg transition-all"
                >
                  Close AR View
                </motion.button>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showFlash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white z-50 pointer-events-none"
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center z-50 pointer-events-auto"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="p-8 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl text-center max-w-sm w-full mx-4 space-y-6"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                  <Check className="w-8 h-8 text-emerald-400 animate-[bounce_1.5s_infinite]" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-wide text-white flex items-center justify-center gap-1.5">
                    Saved Successfully! <Sparkles className="w-5 h-5 text-yellow-400" />
                  </h2>
                  <p className="text-white/60 text-sm font-light">
                    Your AR capture has been saved to your device download folder.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase !== "preview" && (
          <button
            onClick={handleExit}
            className="absolute top-6 right-6 z-30 w-10 h-10 rounded-full bg-slate-950/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-slate-950 transition-all pointer-events-auto"
            title="Exit AR View"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }
