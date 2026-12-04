import React from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { RELIGION_META, SaveData } from '../types/game';
import { FloatingLabel3D } from './FloatingLabel3D';
import { SafeModel } from './ModelAsset';
import {
  objectHasMissionBadge,
  VILLAGE_OBJECTS_3D,
  WorldObject3D,
} from './villageInteractables';

/**
 * Prop rendah-poligon komposit (3–7 bagian) untuk stasiun misi/adab khusus yang tidak memiliki GLB terpisah.
 * Alas selalu tepat di y = 0.
 */
const CustomStationProp: React.FC<{
  kind: NonNullable<WorldObject3D['visualKind']>;
  religionAccent: string;
}> = ({ kind, religionAccent }) => {
  if (kind === 'mainan_tk') {
    // Balok warna & bentuk di atas meja belajar (y = 0.76)
    return (
      <group position={[0, 0.76, 0]}>
        <mesh position={[-0.28, 0.11, 0]} castShadow>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color="#EF4444" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.12, 0.05]} castShadow>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#3B82F6" roughness={0.55} />
        </mesh>
        <mesh position={[0.28, 0.13, -0.02]} castShadow>
          <coneGeometry args={[0.13, 0.26, 4]} />
          <meshStandardMaterial color="#FACC15" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (kind === 'bekal') {
    return (
      <group>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.08, 0.65]} />
          <meshStandardMaterial color="#D97706" roughness={0.8} />
        </mesh>
        <mesh position={[-0.36, 0.18, -0.24]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.08]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        <mesh position={[0.36, 0.18, -0.24]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.08]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        <mesh position={[-0.36, 0.18, 0.24]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.08]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        <mesh position={[0.36, 0.18, 0.24]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.08]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        {/* Kotak bekal & botol minum */}
        <mesh position={[-0.14, 0.48, 0]} castShadow>
          <boxGeometry args={[0.32, 0.16, 0.24]} />
          <meshStandardMaterial color="#F97316" roughness={0.5} />
        </mesh>
        <mesh position={[0.22, 0.54, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.28, 10]} />
          <meshStandardMaterial color="#2563EB" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (kind === 'dompet') {
    return (
      <group position={[0, 0.04, 0]}>
        <mesh rotation={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.34, 0.08, 0.22]} />
          <meshStandardMaterial color="#92400E" roughness={0.7} />
        </mesh>
        <mesh position={[0.06, 0.045, 0]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.09, 0.02, 0.14]} />
          <meshStandardMaterial color="#FBBF24" roughness={0.4} metalness={0.35} />
        </mesh>
      </group>
    );
  }

  if (kind === 'olahraga') {
    return (
      <group>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[2.2, 0.05, 1.3]} />
          <meshStandardMaterial color="#2563EB" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.058, 0]} receiveShadow>
          <boxGeometry args={[1.95, 0.015, 1.05]} />
          <meshStandardMaterial color="#60A5FA" roughness={0.8} />
        </mesh>
        <mesh position={[-0.85, 0.18, -0.45]} castShadow>
          <coneGeometry args={[0.14, 0.3, 8]} />
          <meshStandardMaterial color="#F97316" roughness={0.6} />
        </mesh>
        <mesh position={[0.85, 0.18, -0.45]} castShadow>
          <coneGeometry args={[0.14, 0.3, 8]} />
          <meshStandardMaterial color="#F97316" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (kind === 'meja_pasar') {
    return (
      <group>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.1, 0.9]} />
          <meshStandardMaterial color="#B45309" roughness={0.85} />
        </mesh>
        <mesh position={[-0.6, 0.35, -0.35]} castShadow>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#78350F" roughness={0.9} />
        </mesh>
        <mesh position={[0.6, 0.35, -0.35]} castShadow>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#78350F" roughness={0.9} />
        </mesh>
        <mesh position={[-0.6, 0.35, 0.35]} castShadow>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#78350F" roughness={0.9} />
        </mesh>
        <mesh position={[0.6, 0.35, 0.35]} castShadow>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#78350F" roughness={0.9} />
        </mesh>
        {/* Buah-buahan warna cerah di meja pasar */}
        <mesh position={[-0.38, 0.88, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#EF4444" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.88, 0.04]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#F97316" roughness={0.55} />
        </mesh>
        <mesh position={[0.38, 0.88, -0.02]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#22C55E" roughness={0.55} />
        </mesh>
      </group>
    );
  }

  if (kind === 'antrean') {
    return (
      <group>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.04, 8]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[0.85, 0.42, 0.08]} />
          <meshStandardMaterial color="#FBBF24" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.32, 0.35, 0.08, 12]} />
          <meshStandardMaterial color="#D97706" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (kind === 'keranjang_kebun') {
    return (
      <group>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.32, 0.56, 10]} />
          <meshStandardMaterial color="#C28840" roughness={0.88} />
        </mesh>
        <mesh position={[-0.12, 0.58, 0.06]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#F97316" roughness={0.6} />
        </mesh>
        <mesh position={[0.14, 0.56, -0.06]} castShadow>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial color="#22C55E" roughness={0.6} />
        </mesh>
        <mesh position={[0.02, 0.62, 0.14]} castShadow>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#EF4444" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (kind === 'tempat_ibadah') {
    return (
      <group>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[2.0, 0.06, 1.4]} />
          <meshStandardMaterial color={religionAccent} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.065, 0]} receiveShadow>
          <boxGeometry args={[1.65, 0.02, 1.05]} />
          <meshStandardMaterial color="#FFFDF7" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.55, -0.82]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 1.1, 8]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.02, -0.82]} castShadow>
          <boxGeometry args={[1.1, 0.38, 0.08]} />
          <meshStandardMaterial color={religionAccent} roughness={0.65} />
        </mesh>
      </group>
    );
  }

  if (kind === 'kebun_sendiri') {
    return (
      <group>
        <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.0, 0.24, 1.4]} />
          <meshStandardMaterial color="#78350F" roughness={0.92} />
        </mesh>
        <mesh position={[-0.5, 0.32, -0.2]} castShadow>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#22C55E" roughness={0.8} />
        </mesh>
        <mesh position={[0.1, 0.34, 0.15]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#16A34A" roughness={0.8} />
        </mesh>
        <mesh position={[0.6, 0.3, -0.15]} castShadow>
          <dodecahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#EF4444" roughness={0.65} />
        </mesh>
      </group>
    );
  }

  return null;
};

interface VillageInteractableObjects3DProps {
  save: SaveData;
}

/**
 * Merender seluruh objek misi/adab/kebiasaan 3D dari game 2D beserta tanda "!" jika aktif.
 */
export const VillageInteractableObjects3D: React.FC<VillageInteractableObjects3DProps> = ({
  save,
}) => {
  const rewards = new Set(save.progression?.unlockedRewards || []);
  const relMeta = RELIGION_META[save.parent.religion];
  const reducedMotion = Boolean(save.parent.reducedMotion);

  return (
    <group name="village_interactable_objects_3d">
      {VILLAGE_OBJECTS_3D.map((obj) => {
        if (obj.requiresReward && !rewards.has(obj.requiresReward)) return null;

        const hasMission = objectHasMissionBadge(obj.objectType, save);
        const label = obj.objectType === 'tempat_ibadah' ? relMeta.placeName : obj.defaultLabel;
        const showLabel =
          hasMission ||
          obj.objectType === 'pohon_ilmu' ||
          obj.objectType === 'pohon_kebaikan' ||
          obj.objectType === 'tempat_ibadah' ||
          obj.objectType === 'rak_buku_kamar' ||
          obj.objectType === 'kebun_sendiri';

        const visuals = (
          <>
            {obj.model && (
              <SafeModel
                def={obj.model}
                rotation={[0, obj.rotationY ?? 0, 0]}
                fallbackSize={obj.collider ?? [1.0, obj.model.height ?? 1.0, 1.0]}
                fallbackColor="#F59E0B"
              />
            )}
            {obj.visualKind && obj.visualKind !== 'none' && (
              <group rotation={[0, obj.rotationY ?? 0, 0]}>
                <CustomStationProp kind={obj.visualKind} religionAccent={relMeta.accentHex} />
              </group>
            )}
            {showLabel && (
              <FloatingLabel3D
                name={label}
                y={obj.labelHeight}
                showMissionBadge={hasMission}
                compact
                bgColor={hasMission ? '#FEF3C7' : '#FFFDF7'}
                reducedMotion={reducedMotion}
              />
            )}
          </>
        );

        if (obj.collider) {
          const [cx, cy, cz] = obj.collider;
          return (
            <RigidBody
              key={obj.id}
              type="fixed"
              colliders={false}
              position={obj.position}
              name={`interact_body_${obj.id}`}
            >
              <CuboidCollider args={[cx / 2, cy / 2, cz / 2]} position={[0, cy / 2, 0]} />
              {visuals}
            </RigidBody>
          );
        }

        return (
          <group key={obj.id} position={obj.position}>
            {visuals}
          </group>
        );
      })}
    </group>
  );
};
