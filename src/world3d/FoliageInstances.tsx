import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ModelDef, PROPS } from '../assets3d';
import { ModelErrorBoundary } from './ModelAsset';
import { isClearForFoliage } from './villageLayout';

interface InstanceSpot {
  x: number;
  z: number;
  rotY: number;
  scale: number;
  tintHex: string;
}

// PRNG deterministik agar penempatan rumput & bunga rapi dan konsisten setiap kali dimuat
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSpots(count: number, seed: number, palette: string[]): InstanceSpot[] {
  const rand = mulberry32(seed);
  const spots: InstanceSpot[] = [];
  let attempts = 0;
  while (spots.length < count && attempts < count * 12) {
    attempts++;
    const x = (rand() - 0.5) * 72;
    const z = (rand() - 0.5) * 72;
    if (!isClearForFoliage(x, z)) continue;
    spots.push({
      x,
      z,
      rotY: rand() * Math.PI * 2,
      scale: 0.85 + rand() * 0.3, // variasi skala ±15%
      tintHex: palette[Math.floor(rand() * palette.length)],
    });
  }
  return spots;
}

interface ExtractedPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  localMatrix: THREE.Matrix4;
}

function extractNormalizedParts(scene: THREE.Object3D, def: ModelDef): ExtractedPart[] {
  scene.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(scene);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  let scale = 1;
  if (typeof def.height === 'number' && rawSize.y > 0.0001) {
    scale = def.height / rawSize.y;
  } else if (typeof def.width === 'number') {
    const baseW = rawSize.x > 0.0001 ? rawSize.x : rawSize.z;
    if (baseW > 0.0001) scale = def.width / baseW;
  }

  const normMatrix = new THREE.Matrix4();
  const translateCenter = new THREE.Matrix4().makeTranslation(-rawCenter.x, -rawBox.min.y, -rawCenter.z);
  const scaleMat = new THREE.Matrix4().makeScale(scale, scale, scale);
  normMatrix.multiplyMatrices(scaleMat, translateCenter);

  const parts: ExtractedPart[] = [];
  scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!mesh.geometry || !mat) return;
      const clonedMat = mat.clone();
      const localMatrix = new THREE.Matrix4().multiplyMatrices(normMatrix, mesh.matrixWorld);
      parts.push({
        geometry: mesh.geometry,
        material: clonedMat,
        localMatrix,
      });
    }
  });
  return parts;
}

const SinglePartInstances: React.FC<{
  part: ExtractedPart;
  spots: InstanceSpot[];
  activeCount: number;
  applyColorTint: boolean;
}> = ({ part, spots, activeCount, applyColorTint }) => {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummyObj = new THREE.Object3D();
    const finalMat = new THREE.Matrix4();
    const color = new THREE.Color();

    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      dummyObj.position.set(s.x, 0, s.z);
      dummyObj.rotation.set(0, s.rotY, 0);
      dummyObj.scale.setScalar(s.scale);
      dummyObj.updateMatrix();
      finalMat.multiplyMatrices(dummyObj.matrix, part.localMatrix);
      mesh.setMatrixAt(i, finalMat);

      if (applyColorTint) {
        color.set(s.tintHex);
        mesh.setColorAt(i, color);
      }
    }

    mesh.count = Math.min(activeCount, spots.length);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [part, spots, applyColorTint]);

  // Ubah jumlah instance secara instan saat pengaturan grafis Rendah/Sedang/Tinggi berganti
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.count = Math.min(activeCount, spots.length);
    }
  }, [activeCount, spots.length]);

  useEffect(() => {
    return () => {
      part.material.dispose();
    };
  }, [part]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[part.geometry, part.material, spots.length]}
      receiveShadow
      castShadow={false}
    />
  );
};

const GltfInstancedGroup: React.FC<{
  def: ModelDef;
  spots: InstanceSpot[];
  activeCount: number;
  applyColorTint: boolean;
}> = ({ def, spots, activeCount, applyColorTint }) => {
  const gltf = useGLTF(def.url);
  const parts = useMemo(() => extractNormalizedParts(gltf.scene, def), [gltf.scene, def]);

  return (
    <group>
      {parts.map((part, idx) => (
        <SinglePartInstances
          key={idx}
          part={part}
          spots={spots}
          activeCount={activeCount}
          applyColorTint={applyColorTint}
        />
      ))}
    </group>
  );
};

/**
 * Fallback InstancedMesh sederhana bila model GLB rumput/bunga gagal dimuat.
 */
const FallbackInstancedFoliage: React.FC<{
  spots: InstanceSpot[];
  activeCount: number;
  isFlower?: boolean;
}> = ({ spots, activeCount, isFlower = false }) => {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      dummy.position.set(s.x, isFlower ? 0.14 : 0.16, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(s.tintHex);
      mesh.setColorAt(i, color);
    }
    mesh.count = Math.min(activeCount, spots.length);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [spots, isFlower]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.count = Math.min(activeCount, spots.length);
    }
  }, [activeCount, spots.length]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, spots.length]} receiveShadow>
      {isFlower ? (
        <dodecahedronGeometry args={[0.14, 0]} />
      ) : (
        <coneGeometry args={[0.16, 0.34, 5]} />
      )}
      <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
    </instancedMesh>
  );
};

interface FoliageInstancesProps {
  grassCount?: number;
  flowerCount?: number;
}

/**
 * Render ratusan rumput dan bunga desa menggunakan InstancedMesh dari assets3d.ts
 * dengan jumlah instance dinamis sesuai Pengaturan Grafis (Rendah / Sedang / Tinggi).
 */
export const FoliageInstances: React.FC<FoliageInstancesProps> = ({
  grassCount = 180,
  flowerCount = 75,
}) => {
  const grassSpots = useMemo(
    () =>
      generateSpots(320, 1013, [
        '#E7F7D4',
        '#DCFCE7',
        '#F0FDF4',
        '#D9F99D',
      ]),
    []
  );

  const flowerSpots = useMemo(
    () =>
      generateSpots(130, 4099, [
        '#FDE047',
        '#FB923C',
        '#F472B6',
        '#FFFFFF',
        '#60A5FA',
      ]),
    []
  );

  return (
    <group name="village_foliage_instances">
      <ModelErrorBoundary
        url={PROPS.rumput.url}
        fallback={<FallbackInstancedFoliage spots={grassSpots} activeCount={grassCount} />}
      >
        <Suspense fallback={<FallbackInstancedFoliage spots={grassSpots} activeCount={grassCount} />}>
          <GltfInstancedGroup
            def={PROPS.rumput}
            spots={grassSpots}
            activeCount={grassCount}
            applyColorTint={false}
          />
        </Suspense>
      </ModelErrorBoundary>

      <ModelErrorBoundary
        url={PROPS.bunga.url}
        fallback={<FallbackInstancedFoliage spots={flowerSpots} activeCount={flowerCount} isFlower />}
      >
        <Suspense fallback={<FallbackInstancedFoliage spots={flowerSpots} activeCount={flowerCount} isFlower />}>
          <GltfInstancedGroup
            def={PROPS.bunga}
            spots={flowerSpots}
            activeCount={flowerCount}
            applyColorTint={false}
          />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
};
