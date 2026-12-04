import React, { Component, Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ModelDef } from '../assets3d';

interface FallbackProps {
  size?: [number, number, number];
  color?: string;
  roofColor?: string;
  variant?: 'box' | 'building' | 'tree' | 'character';
}

/**
 * Bentuk sederhana bergaya low-poly sebagai fallback saat model sedang dimuat atau gagal dimuat.
 * Selalu diletakkan dengan alas di y = 0.
 */
export const SimpleFallbackShape: React.FC<FallbackProps> = ({
  size = [1.2, 1.2, 1.2],
  color = '#FBBF24',
  roofColor = '#DC2626',
  variant = 'box',
}) => {
  const [w, h, d] = size;

  if (variant === 'building') {
    const wallH = h * 0.65;
    const roofH = h * 0.35;
    return (
      <group>
        <mesh position={[0, wallH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w * 0.9, wallH, d * 0.9]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        <mesh position={[0, wallH + roofH / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[Math.max(w, d) * 0.72, roofH, 4]} />
          <meshStandardMaterial color={roofColor} roughness={0.75} />
        </mesh>
      </group>
    );
  }

  if (variant === 'tree') {
    const trunkH = h * 0.42;
    const crownR = Math.max(0.6, h * 0.28);
    return (
      <group>
        <mesh position={[0, trunkH / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.28, trunkH, 7]} />
          <meshStandardMaterial color="#8B5A2B" roughness={0.9} />
        </mesh>
        <mesh position={[0, trunkH + crownR * 0.65, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[crownR, 0]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (variant === 'character') {
    return (
      <group>
        <mesh position={[0, 0.42, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.36, 4, 8]} />
          <meshStandardMaterial color="#2563EB" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.9, 0]} castShadow>
          <sphereGeometry args={[0.2, 10, 10]} />
          <meshStandardMaterial color="#F3C9A2" roughness={0.75} />
        </mesh>
      </group>
    );
  }

  return (
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
  );
};

interface ErrorBoundaryProps {
  url: string;
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * ErrorBoundary khusus aset 3D: menangkap error muat GLTF, mencatat URL ke console,
 * dan menampilkan bentuk sederhana agar game tidak pernah crash.
 */
export class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error(`[assets3d] Gagal memuat model 3D (${this.props.url}):`, error.message);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface NormalizedModelResult {
  scene: THREE.Object3D;
  scale: number;
  offset: THREE.Vector3;
  size: THREE.Vector3;
}

/**
 * Mengkloning scene GLTF memakai SkeletonUtils.clone, menghitung Box3,
 * menormalkan skala ke height/width (jika ada), dan meletakkan alas tepat di y = 0.
 */
export function cloneAndNormalizeScene(
  sourceScene: THREE.Object3D,
  def: ModelDef,
  options?: {
    castShadow?: boolean;
    receiveShadow?: boolean;
    centerXZ?: boolean;
    extraScale?: number;
  }
): NormalizedModelResult {
  const cloned = SkeletonUtils.clone(sourceScene);
  const castShadow = options?.castShadow ?? true;
  const receiveShadow = options?.receiveShadow ?? true;
  const centerXZ = options?.centerXZ ?? true;
  const extraScale = options?.extraScale ?? 1;

  // Pastikan matrix dunia terbaru sebelum menghitung Box3
  cloned.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(cloned);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  let scale = 1;
  if (typeof def.height === 'number' && rawSize.y > 0.0001) {
    scale = def.height / rawSize.y;
  } else if (typeof def.width === 'number') {
    const baseW = rawSize.x > 0.0001 ? rawSize.x : rawSize.z;
    if (baseW > 0.0001) {
      scale = def.width / baseW;
    }
  }
  scale *= extraScale;

  const offset = new THREE.Vector3(
    centerXZ ? -rawCenter.x * scale : 0,
    -rawBox.min.y * scale,
    centerXZ ? -rawCenter.z * scale : 0
  );

  // Terapkan tint jika didefinisikan di assets3d.ts & aktifkan bayangan lembut
  const tintColor = def.tint ? new THREE.Color(def.tint) : null;
  cloned.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      if (tintColor && mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => {
            const matClone = m.clone();
            if ('color' in matClone && (matClone as THREE.MeshStandardMaterial).color) {
              (matClone as THREE.MeshStandardMaterial).color.lerp(tintColor, 0.45);
            }
            return matClone;
          });
        } else {
          const matClone = mesh.material.clone();
          if ('color' in matClone && (matClone as THREE.MeshStandardMaterial).color) {
            (matClone as THREE.MeshStandardMaterial).color.lerp(tintColor, 0.45);
          }
          mesh.material = matClone;
        }
      }
    }
  });

  return {
    scene: cloned,
    scale,
    offset,
    size: rawSize.multiplyScalar(scale),
  };
}

interface InnerGltfModelProps {
  def: ModelDef;
  castShadow?: boolean;
  receiveShadow?: boolean;
  centerXZ?: boolean;
  extraScale?: number;
  onReady?: (scene: THREE.Object3D) => void;
}

const InnerGltfModel: React.FC<InnerGltfModelProps> = ({
  def,
  castShadow = true,
  receiveShadow = true,
  centerXZ = true,
  extraScale = 1,
  onReady,
}) => {
  const gltf = useGLTF(def.url);

  const normalized = useMemo(
    () =>
      cloneAndNormalizeScene(gltf.scene, def, {
        castShadow,
        receiveShadow,
        centerXZ,
        extraScale,
      }),
    [gltf.scene, def, castShadow, receiveShadow, centerXZ, extraScale]
  );

  useEffect(() => {
    if (onReady) {
      onReady(normalized.scene);
    }
  }, [normalized.scene, onReady]);

  return (
    <group position={[normalized.offset.x, normalized.offset.y, normalized.offset.z]} scale={normalized.scale}>
      <primitive object={normalized.scene} />
    </group>
  );
};

export interface SafeModelProps {
  def: ModelDef;
  position?: [number, number, number];
  rotation?: [number, number, number];
  extraScale?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  centerXZ?: boolean;
  fallbackSize?: [number, number, number];
  fallbackColor?: string;
  roofColor?: string;
  fallbackVariant?: 'box' | 'building' | 'tree' | 'character';
  onReady?: (scene: THREE.Object3D) => void;
}

/**
 * Pembungkus aman untuk setiap model GLTF: Suspense + ErrorBoundary + normalisasi Box3 alas y=0.
 */
export const SafeModel: React.FC<SafeModelProps> = ({
  def,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  extraScale = 1,
  castShadow = true,
  receiveShadow = true,
  centerXZ = true,
  fallbackSize,
  fallbackColor = '#FBBF24',
  roofColor = '#DC2626',
  fallbackVariant = 'box',
  onReady,
}) => {
  const computedFallbackSize: [number, number, number] = fallbackSize ?? [
    def.width ?? 1.2,
    def.height ?? 1.6,
    def.width ?? 1.2,
  ];

  const fallbackNode = (
    <SimpleFallbackShape
      size={computedFallbackSize}
      color={fallbackColor}
      roofColor={roofColor}
      variant={fallbackVariant}
    />
  );

  return (
    <group position={position} rotation={rotation}>
      <ModelErrorBoundary url={def.url} fallback={fallbackNode}>
        <Suspense fallback={fallbackNode}>
          <InnerGltfModel
            def={def}
            castShadow={castShadow}
            receiveShadow={receiveShadow}
            centerXZ={centerXZ}
            extraScale={extraScale}
            onReady={onReady}
          />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
};
