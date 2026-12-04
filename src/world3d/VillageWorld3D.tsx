import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PROPS } from '../assets3d';
import { MAX_TREE_LEVEL } from '../data/progression';
import { SaveData, TimeOfDay } from '../types/game';
import { FoliageInstances } from './FoliageInstances';
import { GraphicsPresetConfig } from './graphicsConfig';
import { MissionArrow3D } from './MissionArrow3D';
import { SafeModel } from './ModelAsset';
import { VillageInteractableObjects3D } from './VillageInteractableObjects3D';
import { VillageNpcs3D } from './VillageNpcs3D';
import {
  BuildingPlacement,
  PERIMETER_FENCES,
  PLAYABLE_BOUND,
  PROGRESS_TREES,
  PropPlacement,
  VILLAGE_BUILDINGS,
  VILLAGE_PROPS,
  VILLAGE_ROADS,
  WORLD_SIZE,
} from './villageLayout';

interface LightingPreset {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  isNight: boolean;
}

const LIGHTING_BY_TIME: Record<TimeOfDay, LightingPreset> = {
  pagi: {
    skyTop: '#56B4F8',
    skyHorizon: '#DDF3FF',
    fogColor: '#D6F0FF',
    sunColor: '#FFF3D1',
    sunIntensity: 2.15,
    sunPos: [36, 46, 28],
    hemiSky: '#B2E4FF',
    hemiGround: '#7EC85A',
    hemiIntensity: 1.0,
    isNight: false,
  },
  siang: {
    skyTop: '#3FA4F6',
    skyHorizon: '#CFEFFF',
    fogColor: '#CFEFFF',
    sunColor: '#FFF7E0',
    sunIntensity: 2.35,
    sunPos: [22, 58, 24],
    hemiSky: '#C4EBFF',
    hemiGround: '#82CA5E',
    hemiIntensity: 1.05,
    isNight: false,
  },
  sore: {
    skyTop: '#5A89D6',
    skyHorizon: '#FFD1A1',
    fogColor: '#FCD9B6',
    sunColor: '#FFB870',
    sunIntensity: 2.0,
    sunPos: [-42, 26, 22],
    hemiSky: '#FFD8B8',
    hemiGround: '#7B9455',
    hemiIntensity: 0.9,
    isNight: false,
  },
  malam: {
    skyTop: '#152347',
    skyHorizon: '#2B4275',
    fogColor: '#253966',
    sunColor: '#A9C8FF',
    sunIntensity: 0.85,
    sunPos: [-24, 42, -26],
    hemiSky: '#4B6CA8',
    hemiGround: '#24373D',
    hemiIntensity: 0.65,
    isNight: true,
  },
};

/**
 * Environment map prosedural (RoomEnvironment) agar warna & pantulan model PBR selalu cerah.
 */
const ProceduralEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();

    return () => {
      if (scene.environment === envTex) {
        scene.environment = null;
      }
      envTex.dispose();
    };
  }, [gl, scene]);

  return null;
};

/**
 * Kubah langit kartun gradasi biru lembut dengan awan-awan low-poly melayang pelan.
 */
const CartoonSkyDome: React.FC<{ preset: LightingPreset }> = ({ preset }) => {
  const cloudsRef = useRef<THREE.Group | null>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(preset.skyTop) },
        uHorizon: { value: new THREE.Color(preset.skyHorizon) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.05, 0.55, h);
          gl_FragColor = vec4(mix(uHorizon, uTop, t), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    skyMaterial.uniforms.uTop.value.set(preset.skyTop);
    skyMaterial.uniforms.uHorizon.value.set(preset.skyHorizon);
  }, [preset.skyTop, preset.skyHorizon, skyMaterial]);

  useEffect(() => {
    return () => skyMaterial.dispose();
  }, [skyMaterial]);

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.008;
    }
  });

  const clouds = useMemo(
    () => [
      { pos: [-38, 34, -46] as [number, number, number], s: 2.2 },
      { pos: [26, 38, -52] as [number, number, number], s: 2.6 },
      { pos: [54, 32, 12] as [number, number, number], s: 2.0 },
      { pos: [-48, 36, 36] as [number, number, number], s: 2.4 },
      { pos: [10, 40, 56] as [number, number, number], s: 2.3 },
    ],
    []
  );

  return (
    <group>
      <mesh material={skyMaterial}>
        <sphereGeometry args={[180, 24, 16]} />
      </mesh>
      <group ref={cloudsRef}>
        {clouds.map((c, idx) => (
          <group key={idx} position={c.pos} scale={c.s}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[2.1, 0]} />
              <meshStandardMaterial
                color={preset.isNight ? '#4A5F8A' : '#FFFFFF'}
                roughness={0.95}
              />
            </mesh>
            <mesh position={[1.9, -0.35, 0.3]}>
              <dodecahedronGeometry args={[1.5, 0]} />
              <meshStandardMaterial
                color={preset.isNight ? '#4A5F8A' : '#F8FAFC'}
                roughness={0.95}
              />
            </mesh>
            <mesh position={[-1.8, -0.3, -0.2]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial
                color={preset.isNight ? '#4A5F8A' : '#F8FAFC'}
                roughness={0.95}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Membuat tekstur papan nama "SDN Desa Ceria" untuk ditempel ke node "PapanNama" sekolahSD.
 */
function createSchoolSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
    ctx.fillStyle = '#4A2C1D';
    ctx.font = 'bold 46px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SDN DESA CERIA', canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mencari node GLTF berdasarkan nama persis terlebih dahulu, lalu fallback case-insensitive/prefix.
 */
function findNamedNode(root: THREE.Object3D, targetName: string): THREE.Object3D | null {
  const exact = root.getObjectByName(targetName);
  if (exact) return exact;
  const lower = targetName.toLowerCase();
  let found: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (found) return;
    const n = obj.name.toLowerCase();
    if (n === lower || n.startsWith(`${lower}_`) || n.startsWith(`${lower}.`)) {
      found = obj;
    }
  });
  return found;
}

/**
 * Komponen bangunan dengan collider kotak Rapier solid + animasi khusus Bendera & PapanNama SDN Desa Ceria.
 */
const VillageBuildingItem: React.FC<{ item: BuildingPlacement; reducedMotion: boolean }> = ({
  item,
  reducedMotion,
}) => {
  const flagNodeRef = useRef<THREE.Object3D | null>(null);
  const flagBaseRotRef = useRef<{ y: number; z: number }>({ y: 0, z: 0 });
  const signTexRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    return () => {
      signTexRef.current?.dispose();
    };
  }, []);

  const handleReady = useCallback(
    (root: THREE.Object3D) => {
      if (item.special === 'sekolah') {
        const bendera = findNamedNode(root, 'Bendera');
        if (bendera) {
          flagNodeRef.current = bendera;
          flagBaseRotRef.current = { y: bendera.rotation.y, z: bendera.rotation.z };
        }
        const papan = findNamedNode(root, 'PapanNama');
        if (papan && (papan as THREE.Mesh).isMesh) {
          const mesh = papan as THREE.Mesh;
          if (!signTexRef.current) {
            signTexRef.current = createSchoolSignTexture();
          }
          mesh.material = new THREE.MeshStandardMaterial({
            map: signTexRef.current,
            roughness: 0.7,
          });
        }
      }
    },
    [item.special]
  );

  useFrame(({ clock }) => {
    const flag = flagNodeRef.current;
    if (flag) {
      const amp = reducedMotion ? 0.25 : 1;
      const t = clock.getElapsedTime();
      flag.rotation.y =
        flagBaseRotRef.current.y + (Math.sin(t * 3.4) * 0.24 + Math.sin(t * 7.2) * 0.06) * amp;
      flag.rotation.z = flagBaseRotRef.current.z + Math.cos(t * 5.0) * 0.045 * amp;
    }
  });

  const [sx, sy, sz] = item.collider;
  const [ox, oy, oz] = item.colliderOffset ?? [0, 0, 0];

  return (
    <RigidBody type="fixed" colliders={false} position={item.position} name={`building_${item.id}`}>
      <CuboidCollider args={[sx / 2, sy / 2, sz / 2]} position={[ox, sy / 2 + oy, oz]} />
      <SafeModel
        def={item.model}
        rotation={[0, item.rotationY, 0]}
        fallbackSize={item.collider}
        fallbackColor={item.fallbackColor}
        roofColor={item.roofColor}
        fallbackVariant="building"
        onReady={handleReady}
      />
    </RigidBody>
  );
};

/**
 * Komponen prop desa (ayunan node Dudukan1/Dudukan2 sumbu X, jungkat-jungkit node Papan sumbu Z,
 * lampu jalan malam, pepohonan).
 */
const VillagePropItem: React.FC<{
  item: PropPlacement;
  isNight: boolean;
  allowNightLight: boolean;
  reducedMotion: boolean;
}> = ({ item, isNight, allowNightLight, reducedMotion }) => {
  const swing1Ref = useRef<THREE.Object3D | null>(null);
  const swing2Ref = useRef<THREE.Object3D | null>(null);
  const seesawRef = useRef<THREE.Object3D | null>(null);
  const baseRotRef = useRef<{ s1x: number; s2x: number; pz: number }>({
    s1x: 0,
    s2x: 0,
    pz: 0,
  });

  const handleReady = useCallback(
    (root: THREE.Object3D) => {
      if (item.special === 'ayunan') {
        const d1 = findNamedNode(root, 'Dudukan1');
        const d2 = findNamedNode(root, 'Dudukan2');
        swing1Ref.current = d1;
        swing2Ref.current = d2;
        if (d1) baseRotRef.current.s1x = d1.rotation.x;
        if (d2) baseRotRef.current.s2x = d2.rotation.x;
      } else if (item.special === 'jungkatJungkit') {
        const papan = findNamedNode(root, 'Papan');
        seesawRef.current = papan;
        if (papan) baseRotRef.current.pz = papan.rotation.z;
      }
    },
    [item.special]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const amp = reducedMotion ? 0.25 : 1;
    if (swing1Ref.current) {
      swing1Ref.current.rotation.x = baseRotRef.current.s1x + Math.sin(t * 1.85) * 0.36 * amp;
    }
    if (swing2Ref.current) {
      swing2Ref.current.rotation.x =
        baseRotRef.current.s2x + Math.sin(t * 1.65 + 1.8) * 0.3 * amp;
    }
    if (seesawRef.current) {
      seesawRef.current.rotation.z = baseRotRef.current.pz + Math.sin(t * 1.25) * 0.22 * amp;
    }
  });

  const isTree =
    item.model.url.includes('pohon') || item.model.url.includes('bambu');
  const content = (
    <>
      <SafeModel
        def={item.model}
        rotation={[0, item.rotationY ?? 0, 0]}
        extraScale={item.scale ?? 1}
        fallbackSize={item.collider ?? [1.1, item.model.height ?? 1.2, 1.1]}
        fallbackColor={item.fallbackColor ?? '#22C55E'}
        fallbackVariant={isTree ? 'tree' : 'box'}
        onReady={handleReady}
      />
      {item.special === 'lampuJalan' && isNight && allowNightLight && (
        <pointLight
          position={[0, 3.6, 0.3]}
          color="#FFD88A"
          intensity={6}
          distance={14}
          decay={2}
        />
      )}
    </>
  );

  if (item.collider) {
    const [cx, cy, cz] = item.collider;
    return (
      <RigidBody type="fixed" colliders={false} position={item.position} name={`prop_${item.id}`}>
        <CuboidCollider args={[cx / 2, cy / 2, cz / 2]} position={[0, cy / 2, 0]} />
        {content}
      </RigidBody>
    );
  }

  return <group position={item.position}>{content}</group>;
};

/**
 * Permukaan tanah desa 80x80m + sawah alami di luar batas + zona visual (taman, sekolah, pasar, kebun).
 */
const VillageGround: React.FC = () => {
  return (
    <group name="village_ground">
      {/* Collider lantai utama solid agar Dendi tidak pernah jatuh */}
      <RigidBody type="fixed" colliders={false} name="ground_collider">
        <CuboidCollider args={[60, 0.5, 60]} position={[0, -0.5, 0]} />
      </RigidBody>

      {/* Pembatas tepi peta 80x80m (4 dinding tak terlihat agar pemain tetap di dalam desa) */}
      <RigidBody type="fixed" colliders={false} name="world_bounds">
        <CuboidCollider args={[WORLD_SIZE / 2 + 2, 4, 0.6]} position={[0, 2, -PLAYABLE_BOUND]} />
        <CuboidCollider args={[WORLD_SIZE / 2 + 2, 4, 0.6]} position={[0, 2, PLAYABLE_BOUND]} />
        <CuboidCollider args={[0.6, 4, WORLD_SIZE / 2 + 2]} position={[-PLAYABLE_BOUND, 2, 0]} />
        <CuboidCollider args={[0.6, 4, WORLD_SIZE / 2 + 2]} position={[PLAYABLE_BOUND, 2, 0]} />
      </RigidBody>

      {/* Hamparan luar pedesaan & sawah (mencegah dunia mengambang di kehampaan) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#78C257" roughness={0.95} />
      </mesh>

      {/* Permukaan rumput utama desa 80x80m */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[WORLD_SIZE, WORLD_SIZE]} />
        <meshStandardMaterial color="#8BD45D" roughness={0.92} />
      </mesh>

      {/* Petak sawah hijau khas Indonesia di tepi utara-tengah dan sekeliling luar desa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6, 0.012, -27]} receiveShadow>
        <planeGeometry args={[12, 16]} />
        <meshStandardMaterial color="#A3D95B" roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Halaman SDN Desa Ceria (cerah & rapi) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11, 0.014, -14]} receiveShadow>
        <planeGeometry args={[17, 13]} />
        <meshStandardMaterial color="#EFE3C2" roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Plaza Pasar & Warung Desa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[27, 0.014, 1]} receiveShadow>
        <planeGeometry args={[16, 20]} />
        <meshStandardMaterial color="#EBD6B2" roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Rumput cerah Taman & Lapangan Desa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 19.5]} receiveShadow>
        <planeGeometry args={[30, 21]} />
        <meshStandardMaterial color="#7AD456" roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Area Tanah Subur Kebun Desa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-28, 0.013, 19]} receiveShadow>
        <planeGeometry args={[16, 18]} />
        <meshStandardMaterial color="#9AC95B" roughness={0.92} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Halaman Rumah Dendi */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-23, 0.013, -13]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#96D968" roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Alas jalan utama mulus di bawah segmen GLB agar sambungan selalu rapat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.016, 0]} receiveShadow>
        <planeGeometry args={[61, 6.2]} />
        <meshStandardMaterial color="#A8A29E" roughness={0.92} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.016, 5.5]} receiveShadow>
        <planeGeometry args={[6.2, 8]} />
        <meshStandardMaterial color="#A8A29E" roughness={0.92} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
};

interface VillageWorld3DProps {
  save: SaveData;
  isSoftwareGl: boolean;
  graphics: GraphicsPresetConfig;
  activeDialogId: string | null;
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  missionTarget: { x: number; z: number; label: string } | null;
}

/**
 * Dunia 3D Desa Ceria (80x80m): langit biru cerah, pencahayaan hangat, bayangan lembut,
 * jalan & zebra cross, bangunan dengan collider kotak, NPC, objek misi, pohon progres,
 * pagar pembatas, panah penunjuk misi di tanah, serta InstancedMesh rumput dan bunga.
 */
export const VillageWorld3D: React.FC<VillageWorld3DProps> = ({
  save,
  isSoftwareGl,
  graphics,
  activeDialogId,
  playerPosRef,
  missionTarget,
}) => {
  const timeOfDay = save.session.timeOfDay;
  const trees = save.trees;
  const reducedMotion = Boolean(save.parent.reducedMotion);
  const preset = LIGHTING_BY_TIME[timeOfDay] ?? LIGHTING_BY_TIME.pagi;
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);

  const castShadows = graphics.shadows && !isSoftwareGl;
  const shadowSize = isSoftwareGl ? 512 : graphics.shadowMapSize;

  // Perbarui resolusi shadow map secara bersih saat pengguna mengubah Pengaturan Grafis
  useEffect(() => {
    const light = sunLightRef.current;
    if (!light) return;
    light.castShadow = castShadows;
    if (light.shadow.mapSize.width !== shadowSize || light.shadow.mapSize.height !== shadowSize) {
      light.shadow.mapSize.set(shadowSize, shadowSize);
      if (light.shadow.map) {
        light.shadow.map.dispose();
        light.shadow.map = null;
      }
      light.shadow.needsUpdate = true;
    }
  }, [castShadows, shadowSize]);

  // Skala Pohon Ilmu & Pohon Kebaikan: 0.3 -> 1.0 sesuai level (sesuai catatan assets3d.ts)
  const ilmuScale = 0.3 + (Math.min(MAX_TREE_LEVEL, trees.ilmuLevel) / MAX_TREE_LEVEL) * 0.7;
  const kebaikanScale =
    0.3 + (Math.min(MAX_TREE_LEVEL, trees.kebaikanLevel) / MAX_TREE_LEVEL) * 0.7;

  let nightLightCounter = 0;

  return (
    <>
      <color attach="background" args={[preset.fogColor]} />
      <fog attach="fog" args={[preset.fogColor, 52, graphics.fogFar]} />

      <ProceduralEnvironment />
      <CartoonSkyDome preset={preset} />

      {/* Cahaya langit-tanah hangat/sejuk + cahaya matahari utama dengan bayangan sesuai preset grafis */}
      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]} />
      <directionalLight
        ref={sunLightRef}
        position={preset.sunPos}
        intensity={preset.sunIntensity}
        color={preset.sunColor}
        castShadow={castShadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={5}
        shadow-camera-far={135}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />

      {/* Tanah, zona warna, dan dinding batas desa */}
      <VillageGround />

      {/* Jalan desa, pertigaan, zebra cross, dan jalan setapak */}
      <group name="village_roads">
        {VILLAGE_ROADS.map((r) => (
          <SafeModel
            key={r.id}
            def={r.model}
            position={[r.position[0], 0.025, r.position[2]]}
            rotation={[0, r.rotationY ?? 0, 0]}
            castShadow={false}
            receiveShadow
            fallbackSize={r.isPath ? [2, 0.06, 5] : [6, 0.08, 6]}
            fallbackColor={r.isZebra ? '#F8FAFC' : r.isPath ? '#D6B88D' : '#94A3B8'}
          />
        ))}
      </group>

      {/* Bangunan utama dengan collider kotak */}
      <group name="village_buildings">
        {VILLAGE_BUILDINGS.map((b) => (
          <VillageBuildingItem key={b.id} item={b} reducedMotion={reducedMotion} />
        ))}
      </group>

      {/* Pohon Ilmu & Pohon Kebaikan di Halaman Rumah Dendi */}
      <RigidBody type="fixed" colliders={false} position={PROGRESS_TREES.ilmu.position}>
        <CuboidCollider args={[0.7, 2.2, 0.7]} position={[0, 2.2, 0]} />
        <SafeModel
          def={PROPS.pohon}
          extraScale={ilmuScale}
          fallbackSize={[1.5 * ilmuScale, 5.5 * ilmuScale, 1.5 * ilmuScale]}
          fallbackColor="#16A34A"
          fallbackVariant="tree"
        />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={PROGRESS_TREES.kebaikan.position}>
        <CuboidCollider args={[0.7, 2.2, 0.7]} position={[0, 2.2, 0]} />
        <SafeModel
          def={PROPS.pohon}
          extraScale={kebaikanScale}
          fallbackSize={[1.5 * kebaikanScale, 5.5 * kebaikanScale, 1.5 * kebaikanScale]}
          fallbackColor="#22C55E"
          fallbackVariant="tree"
        />
      </RigidBody>

      {/* Prop taman, kebun, pepohonan, lampu jalan */}
      <group name="village_props">
        {VILLAGE_PROPS.map((p) => {
          const allowNightLight =
            p.special === 'lampuJalan' ? nightLightCounter++ < graphics.maxNightLights : false;
          return (
            <VillagePropItem
              key={p.id}
              item={p}
              isNight={preset.isNight}
              allowNightLight={allowNightLight}
              reducedMotion={reducedMotion}
            />
          );
        })}
      </group>

      {/* Seluruh 13 NPC Desa Ceria (termasuk Yohana), Teman Kunjungan, dan Kucing Mochi */}
      <VillageNpcs3D
        save={save}
        activeDialogId={activeDialogId}
        playerPosRef={playerPosRef}
        animMaxDist={graphics.npcAnimMaxDist}
      />

      {/* Seluruh objek interaktif misi, 7 kebiasaan, 13 adab & hadiah terbuka */}
      <VillageInteractableObjects3D save={save} />

      {/* Panah di tanah menuju tujuan misi aktif */}
      <MissionArrow3D
        playerPosRef={playerPosRef}
        target={missionTarget}
        reducedMotion={reducedMotion}
      />

      {/* Pagar kayu pembatas alami di tepi desa 80x80m */}
      <group name="perimeter_fences">
        {PERIMETER_FENCES.map((f) => (
          <SafeModel
            key={f.id}
            def={PROPS.pagar}
            position={f.position}
            rotation={[0, f.rotationY, 0]}
            castShadow={false}
            receiveShadow
            fallbackSize={[3.8, 1.0, 0.3]}
            fallbackColor="#B45309"
          />
        ))}
      </group>

      {/* InstancedMesh untuk rumput dan bunga sesuai preset grafis */}
      <FoliageInstances
        grassCount={graphics.grassCount}
        flowerCount={graphics.flowerCount}
      />
    </>
  );
};
