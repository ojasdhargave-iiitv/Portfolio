import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createFrontCardTexture,
  type FrontCardTextureController,
  type IdCardFrontConfig,
} from './idCardFrontTexture';

export type { IdCardFrontConfig };

interface IdCard3DProps {
  scrollProgress?: number;
  liftProgress?: number;
  opacity?: number;
  className?: string;
  frontConfig?: IdCardFrontConfig;
}

const STATIC_MODEL_PATH = '/models/id-card.glb';
const API_MODEL_PATH = '/api/models/id-card';

function getModelEndpoint(): string {
  const metaEnv = (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env;
  const apiBase = (metaEnv?.VITE_API_URL || '').trim().replace(/\/+$/, '');
  return apiBase ? `${apiBase}${API_MODEL_PATH}` : STATIC_MODEL_PATH;
}

/**
 * Builds a studio softbox PMREM environment texture so the clear sleeve and
 * metal lanyard clip show realistic specular highlights without external HDRIs.
 */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf6f7f9);

  const addPanel = (
    color: number,
    intensity: number,
    position: [number, number, number],
    rotation: [number, number, number],
    scale: [number, number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.scale.set(...scale);
    envScene.add(mesh);
  };

  addPanel(0xffffff, 2.6, [0, 6, -9], [Math.PI / 2, 0, 0], [18, 18, 1]);
  addPanel(0xdfe8ff, 1.4, [-6, 3, 2], [0, Math.PI / 2.8, 0], [8, 6, 1]);
  addPanel(0xffe8d0, 1.25, [6, 2, -1], [0, -Math.PI / 3, 0], [7, 5, 1]);

  const target = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();

  return target.texture;
}

function tuneCardMaterials(root: THREE.Object3D, frontTexture: THREE.Texture) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    materials.forEach((mat) => {
      if (!mat) return;
      if (mat.name === 'clear' && mat instanceof THREE.MeshPhysicalMaterial) {
        // Smoky translucent grey plastic holder without offscreen transmission dark pass
        mat.transmission = 0;
        mat.transparent = true;
        mat.opacity = 0.34;
        mat.color.setHex(0x8e939b);
        mat.roughness = 0.1;
        mat.metalness = 0.05;
        mat.ior = 1.5;
        mat.reflectivity = 0.9;
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.04;
        mat.envMapIntensity = 1.9;
        mat.depthWrite = false;
        mat.needsUpdate = true;
      } else if (mat.name === 'Material' && mat instanceof THREE.MeshStandardMaterial) {
        // Frosted translucent grey inner card
        mat.transparent = true;
        mat.opacity = 0.56;
        mat.color.setHex(0x9ea3aa);
        mat.roughness = 0.32;
        mat.metalness = 0.05;
        mat.envMapIntensity = 1.25;
        mat.depthWrite = false;
        mat.needsUpdate = true;
      } else if (mat.name === 'card' && mat instanceof THREE.MeshStandardMaterial) {
        // Replace embedded front graphic with high-DPI SIDEQUESTS Instagram post texture
        if (mat.map && mat.map !== frontTexture) {
          mat.map.dispose();
        }
        mat.map = frontTexture;
        mat.color.setHex(0xffffff);
        mat.transparent = true;
        mat.roughness = 0.45;
        mat.metalness = 0;
        mat.depthWrite = false;
        mat.side = THREE.FrontSide;
        mat.envMapIntensity = 1.0;
        mat.needsUpdate = true;
      } else if (mat.name === 'card.001' && mat instanceof THREE.MeshStandardMaterial) {
        // Prevent back text from showing mirrored through the translucent card
        mat.side = THREE.FrontSide;
        mat.envMapIntensity = Math.max(mat.envMapIntensity || 1, 1.15);
        mat.needsUpdate = true;
      } else if (mat instanceof THREE.MeshStandardMaterial) {
        mat.envMapIntensity = Math.max(mat.envMapIntensity || 1, 1.15);
        mat.needsUpdate = true;
      }
    });
  });
}

export default function IdCard3D({
  scrollProgress = 0,
  liftProgress = 0,
  opacity = 1,
  className = '',
  frontConfig,
}: IdCard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollProgressRef = useRef(scrollProgress);
  const frontConfigRef = useRef<IdCardFrontConfig>(frontConfig || {});
  const frontTexControllerRef = useRef<FrontCardTextureController | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    frontConfigRef.current = frontConfig || {};
    frontTexControllerRef.current?.updateConfig(frontConfigRef.current);
  }, [frontConfig]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = container.clientWidth || 360;
    let height = container.clientHeight || 600;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      console.warn('WebGL unavailable for IdCard3D:', err);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const frontTexController = createFrontCardTexture(renderer, frontConfigRef.current);
    frontTexControllerRef.current = frontTexController;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const computeCameraZ = (aspect: number) => Math.max(5.0, 2.85 / Math.max(aspect, 0.35));
    camera.position.set(0, 0, computeCameraZ(width / height));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.65);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(5, 8, 5);
    const fillLight = new THREE.DirectionalLight(0xdfe8ff, 0.6);
    fillLight.position.set(-4, 3, -2);
    scene.add(ambientLight, hemiLight, keyLight, fillLight);

    const modelPivot = new THREE.Group();
    scene.add(modelPivot);

    let cardRig: THREE.Object3D | null = null;
    let cardRigBaseQuat = new THREE.Quaternion();
    let isFlipped = false;
    let currentFlipAngle = 0;
    let targetFlipAngle = 0;
    const flipAxis = new THREE.Vector3(0, 1, 0);
    const flipQuat = new THREE.Quaternion();
    let interactiveMeshes: THREE.Mesh[] = [];
    let isDisposed = false;

    const pointerNdc = new THREE.Vector2(10, 10);
    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerTilt = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let wasHoveringCard = false;

    const toggleFlip = () => {
      isFlipped = !isFlipped;
      targetFlipAngle = isFlipped ? Math.PI : 0;
    };

    const controller = new AbortController();
    const loader = new GLTFLoader();

    const loadModelFromBackend = async () => {
      try {
        const response = await fetch(getModelEndpoint(), { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch 3D model (${response.status})`);
        }
        const buffer = await response.arrayBuffer();
        if (isDisposed) return;

        loader.parse(
          buffer,
          '',
          (gltf) => {
            if (isDisposed) return;

            const model = gltf.scene;
            tuneCardMaterials(model, frontTexController.texture);

            // Center horizontally while keeping the lanyard hanging from top of frame
            model.scale.setScalar(1.15);
            model.position.set(-0.19, -0.22, 0);

            modelPivot.add(model);

            // Detach the upper strap, snap button, and D-ring from the rotating card rig
            // so only the badge + swivel clasp rotate 180° and stay flipped on click.
            const rootModel = model.getObjectByName('model_001') || model;
            const emptyNode = model.getObjectByName('Empty');
            if (emptyNode) {
              model.updateMatrixWorld(true);
              const fixedStrapNames = new Set([
                'BézierCircle002',
                'BézierCircle.002',
                'BézierCircle',
                'Cylinder001',
                'Cylinder.001',
              ]);
              const toAttach: THREE.Object3D[] = [];
              emptyNode.traverse((child) => {
                if (fixedStrapNames.has(child.name)) {
                  toAttach.push(child);
                }
              });
              toAttach.forEach((child) => {
                rootModel.attach(child);
              });

              cardRig = emptyNode;
              cardRigBaseQuat = emptyNode.quaternion.clone();
            }

            const meshes: THREE.Mesh[] = [];
            (cardRig || model).traverse((obj) => {
              if (obj instanceof THREE.Mesh) {
                meshes.push(obj);
              }
            });
            interactiveMeshes = meshes;

            setIsLoaded(true);
          },
          (parseError) => {
            console.warn('Error parsing ID card GLB:', parseError);
          }
        );
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.warn('Failed to load ID card model from backend:', err);
        }
      }
    };

    loadModelFromBackend();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(ndcX, ndcY);

      if (Math.abs(ndcX) <= 1.4 && Math.abs(ndcY) <= 1.4) {
        pointerTarget.set(
          THREE.MathUtils.clamp(ndcX, -1, 1),
          THREE.MathUtils.clamp(ndcY, -1, 1)
        );
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerLeave = () => {
      pointerNdc.set(10, 10);
      pointerTarget.set(0, 0);
      wasHoveringCard = false;
      setIsHovered(false);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      updatePointer(e.clientX, e.clientY);
      if (interactiveMeshes.length === 0) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        toggleFlip();
      }
    };

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 360;
      height = container.clientHeight || 600;
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.z = computeCameraZ(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let prevScroll = scrollProgressRef.current;
    let smoothedVelocity = 0;
    let rafId = 0;

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 1 / 30);
      const elapsed = clock.getElapsedTime();

      // Smoothly swivel the badge 180° on click and hold orientation until clicked again
      if (cardRig) {
        const diff = targetFlipAngle - currentFlipAngle;
        if (Math.abs(diff) > 0.0005) {
          currentFlipAngle += diff * (1 - Math.exp(-9 * delta));
        } else {
          currentFlipAngle = targetFlipAngle;
        }
        flipQuat.setFromAxisAngle(flipAxis, currentFlipAngle);
        cardRig.quaternion.copy(cardRigBaseQuat).multiply(flipQuat);
      }

      // Check hover intersection with card meshes for cursor feedback only
      if (
        interactiveMeshes.length > 0 &&
        Math.abs(pointerNdc.x) <= 1 &&
        Math.abs(pointerNdc.y) <= 1
      ) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        const hoveringNow = hits.length > 0;
        if (hoveringNow !== wasHoveringCard) {
          wasHoveringCard = hoveringNow;
          setIsHovered(hoveringNow);
        }
      } else if (wasHoveringCard) {
        wasHoveringCard = false;
        setIsHovered(false);
      }

      // Smooth pointer tilt
      pointerTilt.x += (pointerTarget.x - pointerTilt.x) * 0.08;
      pointerTilt.y += (pointerTarget.y - pointerTilt.y) * 0.08;

      // Scroll sway
      const currentScroll = scrollProgressRef.current;
      const scrollVelocity = THREE.MathUtils.clamp(
        (currentScroll - prevScroll) / Math.max(delta, 1 / 240),
        -12,
        12
      );
      prevScroll = currentScroll;
      smoothedVelocity += (scrollVelocity - smoothedVelocity) * 0.14;

      // Gentle hanging pendulum float + pointer + scroll sway
      const floatX = Math.sin(elapsed * 0.85) * 0.03;
      const floatY = Math.cos(elapsed * 1.05) * 0.045;
      const floatRotZ = Math.sin(elapsed * 0.7) * 0.03;
      const floatRotY = Math.cos(elapsed * 0.6) * 0.05;

      modelPivot.position.x = floatX;
      modelPivot.position.y = floatY - Math.min(0.25, Math.abs(smoothedVelocity) * 0.02);
      modelPivot.rotation.x = THREE.MathUtils.clamp(
        -pointerTilt.y * 0.12 - smoothedVelocity * 0.06,
        -0.45,
        0.45
      );
      modelPivot.rotation.y = floatRotY + pointerTilt.x * 0.18 + smoothedVelocity * 0.04;
      modelPivot.rotation.z = floatRotZ - pointerTilt.x * 0.04;

      frontTexController.tickVideo();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      controller.abort();
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('pointerdown', handlePointerDown);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            for (const key of Object.keys(m)) {
              const val = (m as unknown as Record<string, unknown>)[key];
              if (val instanceof THREE.Texture) {
                val.dispose();
              }
            }
            m.dispose();
          });
        }
      });

      frontTexController.dispose();
      frontTexControllerRef.current = null;
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  const combinedOpacity = isLoaded ? opacity : 0;
  const clampedLift = Math.min(1, Math.max(0, liftProgress));

  return (
    <div
      ref={containerRef}
      className={`id-card-3d-wrapper ${className}`}
      style={{
        '--id-card-lift': clampedLift,
        opacity: combinedOpacity,
        pointerEvents: combinedOpacity > 0.1 && clampedLift < 0.99 ? 'auto' : 'none',
        cursor: isHovered ? 'pointer' : 'default',
      } as React.CSSProperties}
      aria-label="Interactive 3D Profile ID Card"
    >
      <canvas ref={canvasRef} className="id-card-3d-canvas" />
    </div>
  );
}
