import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MissionArrow3DProps {
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  target: { x: number; z: number; label: string } | null;
  reducedMotion: boolean;
}

/**
 * Panah penunjuk di permukaan tanah dekat Dendi yang mengarah langsung ke tujuan misi aktif,
 * disertai cincin penanda ramah di tanah pada lokasi tujuan.
 */
export const MissionArrow3D: React.FC<MissionArrow3DProps> = ({
  playerPosRef,
  target,
  reducedMotion,
}) => {
  const arrowGroupRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);

  // Bentuk panah kartun pipih yang mengarah ke +Z lokal
  const arrowGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.52); // ujung panah
    shape.lineTo(0.36, 0.04);
    shape.lineTo(0.15, 0.04);
    shape.lineTo(0.15, -0.42);
    shape.lineTo(-0.15, -0.42);
    shape.lineTo(-0.15, 0.04);
    shape.lineTo(-0.36, 0.04);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    // Putar agar rata di bidang XZ dan ujung panah menunjuk ke +Z
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const group = arrowGroupRef.current;
    const ring = ringRef.current;
    if (!target) {
      if (group) group.visible = false;
      if (ring) ring.visible = false;
      return;
    }

    const px = playerPosRef.current.x;
    const pz = playerPosRef.current.z;
    const dx = target.x - px;
    const dz = target.z - pz;
    const dist = Math.hypot(dx, dz);

    if (group) {
      if (dist < 2.2) {
        group.visible = false;
      } else {
        group.visible = true;
        const nx = dx / dist;
        const nz = dz / dist;
        const pulse = reducedMotion ? 0 : Math.sin(clock.getElapsedTime() * 4.5) * 0.14;
        const offsetDist = 1.45 + pulse;
        group.position.set(px + nx * offsetDist, 0.11, pz + nz * offsetDist);
        group.rotation.y = Math.atan2(dx, dz);
      }
    }

    if (ring) {
      ring.visible = true;
      ring.position.set(target.x, 0.05, target.z);
      const scale = reducedMotion ? 1 : 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
      ring.scale.set(scale, scale, 1);
    }
  });

  if (!target) return null;

  return (
    <group name="mission_ground_arrow">
      {/* Panah emas-oranye di tanah dekat kaki Dendi */}
      <group ref={arrowGroupRef} visible={false}>
        <mesh geometry={arrowGeometry} castShadow>
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#D97706"
            emissiveIntensity={0.35}
            roughness={0.4}
          />
        </mesh>
        {/* Garis tepi cokelat gelap halus di bawah panah agar kontras di atas rumput */}
        <mesh geometry={arrowGeometry} position={[0, -0.025, 0]} scale={[1.12, 0.6, 1.12]}>
          <meshStandardMaterial color="#4A2C1D" roughness={0.9} />
        </mesh>
      </group>

      {/* Cincin penanda halus di tanah tujuan misi */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.95, 1.25, 28]} />
        <meshBasicMaterial
          color="#FBBF24"
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
