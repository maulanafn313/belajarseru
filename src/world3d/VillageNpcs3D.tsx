import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { ANIMALS, FRIENDS, ModelDef } from '../assets3d';
import { getNpcDisplayName } from '../data/npcs';
import { SaveData } from '../types/game';
import { FloatingLabel3D } from './FloatingLabel3D';
import {
  cloneAndNormalizeScene,
  ModelErrorBoundary,
  SimpleFallbackShape,
} from './ModelAsset';
import {
  FRIEND_PARK_SLOTS_3D,
  npcHasMissionBadge,
  NpcPlacement3D,
  VILLAGE_NPCS_3D,
} from './villageInteractables';

const NPC_CROSSFADE = 0.2;

type NpcAnimMode = 'idle' | 'talk';

/**
 * Model NPC 3D dengan AnimationMixer yang memutar HANYA klip aman di `def.clips`
 * (idle saat diam, talk/wave/happy saat diajak berbicara).
 */
const NpcAnimatedModel: React.FC<{
  def: ModelDef;
  isTalking: boolean;
  worldX: number;
  worldZ: number;
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  animMaxDist: number;
}> = ({ def, isTalking, worldX, worldZ, playerPosRef, animMaxDist }) => {
  const gltf = useGLTF(def.url);
  const frameAccumRef = useRef(0);

  const normalized = useMemo(
    () =>
      cloneAndNormalizeScene(gltf.scene, def, {
        castShadow: true,
        receiveShadow: true,
        centerXZ: true,
      }),
    [gltf.scene, def]
  );

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Partial<Record<NpcAnimMode, THREE.AnimationAction>>>({});
  const currentModeRef = useRef<NpcAnimMode>('idle');
  const activeActionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(normalized.scene);
    mixerRef.current = mixer;
    const allowed = def.clips ?? {};
    const actions: Partial<Record<NpcAnimMode, THREE.AnimationAction>> = {};

    const idleName = allowed.idle;
    if (idleName) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, idleName);
      if (clip) {
        const action = mixer.clipAction(clip);
        action.loop = THREE.LoopRepeat;
        actions.idle = action;
      }
    }

    const talkName = allowed.talk ?? allowed.wave ?? allowed.happy ?? allowed.idle;
    if (talkName) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, talkName);
      if (clip) {
        const action = mixer.clipAction(clip);
        action.loop = THREE.LoopRepeat;
        actions.talk = action;
      }
    }

    actionsRef.current = actions;
    const initial = actions.idle ?? actions.talk ?? null;
    if (initial) {
      initial.reset().setEffectiveWeight(1).play();
      activeActionRef.current = initial;
      currentModeRef.current = 'idle';
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(normalized.scene);
      mixerRef.current = null;
      actionsRef.current = {};
      activeActionRef.current = null;
    };
  }, [normalized.scene, gltf.animations, def.clips]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const mixer = mixerRef.current;
    if (!mixer) return;

    // Optimasi CPU HP menengah: lewati atau pelankan update tulang NPC yang jauh di luar jarak dekat
    if (!isTalking) {
      const dx = playerPosRef.current.x - worldX;
      const dz = playerPosRef.current.z - worldZ;
      const distSq = dx * dx + dz * dz;
      if (distSq > animMaxDist * animMaxDist) {
        return;
      }
      if (distSq > 14 * 14) {
        frameAccumRef.current += delta;
        if (frameAccumRef.current < 0.066) return; // ~15 Hz untuk NPC menengah
        const stepped = frameAccumRef.current;
        frameAccumRef.current = 0;
        mixer.update(stepped);
        return;
      }
    }

    const desired: NpcAnimMode = isTalking ? 'talk' : 'idle';
    if (desired !== currentModeRef.current) {
      const nextAction = actionsRef.current[desired] ?? actionsRef.current.idle;
      const prevAction = activeActionRef.current;
      if (nextAction && nextAction !== prevAction) {
        nextAction.reset();
        nextAction.setEffectiveTimeScale(1);
        nextAction.setEffectiveWeight(1);
        nextAction.play();
        if (prevAction) {
          prevAction.crossFadeTo(nextAction, NPC_CROSSFADE, false);
        }
        activeActionRef.current = nextAction;
      }
      currentModeRef.current = desired;
    }

    mixer.update(delta);
  });

  return (
    <group
      position={[normalized.offset.x, normalized.offset.y, normalized.offset.z]}
      scale={normalized.scale}
    >
      <primitive object={normalized.scene} />
    </group>
  );
};

interface SingleNpcProps {
  placement: NpcPlacement3D;
  displayName: string;
  hasMission: boolean;
  isTalking: boolean;
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  reducedMotion: boolean;
  animMaxDist: number;
}

const SingleNpc3D: React.FC<SingleNpcProps> = ({
  placement,
  displayName,
  hasMission,
  isTalking,
  playerPosRef,
  reducedMotion,
  animMaxDist,
}) => {
  const visualRef = useRef<THREE.Group | null>(null);
  const currentYawRef = useRef<number>(placement.defaultYaw);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    let targetYaw = placement.defaultYaw;

    // Saat dialog terbuka, NPC menoleh menghadap Dendi dengan halus
    if (isTalking) {
      const dx = playerPosRef.current.x - placement.position[0];
      const dz = playerPosRef.current.z - placement.position[2];
      if (Math.hypot(dx, dz) > 0.05) {
        targetYaw = Math.atan2(dx, dz);
      }
    }

    const diff = Math.atan2(
      Math.sin(targetYaw - currentYawRef.current),
      Math.cos(targetYaw - currentYawRef.current)
    );
    currentYawRef.current += diff * (1 - Math.exp(-10 * delta));
    if (visualRef.current) {
      visualRef.current.rotation.y = currentYawRef.current;
    }
  });

  const height = placement.model.height ?? 1.6;
  const fallback = (
    <SimpleFallbackShape
      size={[0.6, height, 0.6]}
      color={placement.accentHex}
      variant="character"
    />
  );

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={placement.position}
      name={`npc_body_${placement.npcId}`}
    >
      <CapsuleCollider args={[Math.max(0.25, height * 0.3), 0.3]} position={[0, height * 0.5, 0]} />
      <group ref={visualRef} rotation={[0, placement.defaultYaw, 0]}>
        <ModelErrorBoundary url={placement.model.url} fallback={fallback}>
          <Suspense fallback={fallback}>
            <NpcAnimatedModel
              def={placement.model}
              isTalking={isTalking}
              worldX={placement.position[0]}
              worldZ={placement.position[2]}
              playerPosRef={playerPosRef}
              animMaxDist={animMaxDist}
            />
          </Suspense>
        </ModelErrorBoundary>
      </group>
      <FloatingLabel3D
        name={displayName}
        y={height + 0.34}
        showMissionBadge={hasMission}
        reducedMotion={reducedMotion}
      />
    </RigidBody>
  );
};

/**
 * Kucing peliharaan Mochi (hadiah terbuka Tahap 4) yang mengikuti Dendi dengan animasi idle/walk/run.
 */
const PetMochi3D: React.FC<{
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  reducedMotion: boolean;
}> = ({ playerPosRef, reducedMotion }) => {
  const def = ANIMALS.kucing;
  const gltf = useGLTF(def.url);
  const groupRef = useRef<THREE.Group | null>(null);
  const posRef = useRef<{ x: number; z: number; yaw: number }>({
    x: playerPosRef.current.x - 1.4,
    z: playerPosRef.current.z + 0.8,
    yaw: 0,
  });

  const normalized = useMemo(
    () => cloneAndNormalizeScene(gltf.scene, def, { castShadow: true, receiveShadow: true }),
    [gltf.scene, def]
  );

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Partial<Record<'idle' | 'walk', THREE.AnimationAction>>>({});
  const stateRef = useRef<'idle' | 'walk'>('idle');

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(normalized.scene);
    mixerRef.current = mixer;
    const allowed = def.clips ?? {};
    const actions: Partial<Record<'idle' | 'walk', THREE.AnimationAction>> = {};
    if (allowed.idle) {
      const c = THREE.AnimationClip.findByName(gltf.animations, allowed.idle);
      if (c) actions.idle = mixer.clipAction(c);
    }
    if (allowed.walk) {
      const c = THREE.AnimationClip.findByName(gltf.animations, allowed.walk);
      if (c) actions.walk = mixer.clipAction(c);
    }
    actionsRef.current = actions;
    actions.idle?.play();
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(normalized.scene);
    };
  }, [normalized.scene, gltf.animations, def.clips]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetX = playerPosRef.current.x - 1.3;
    const targetZ = playerPosRef.current.z + 1.0;
    const dx = targetX - posRef.current.x;
    const dz = targetZ - posRef.current.z;
    const dist = Math.hypot(dx, dz);

    let moving = false;
    if (dist > 1.2) {
      moving = true;
      const step = Math.min(dist - 0.8, 4.6 * delta);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;
      const desiredYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(desiredYaw - posRef.current.yaw),
        Math.cos(desiredYaw - posRef.current.yaw)
      );
      posRef.current.yaw += diff * (1 - Math.exp(-10 * delta));
    }

    if (groupRef.current) {
      groupRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      groupRef.current.rotation.y = posRef.current.yaw;
    }

    const nextMode: 'idle' | 'walk' = moving ? 'walk' : 'idle';
    if (nextMode !== stateRef.current) {
      const prevA = actionsRef.current[stateRef.current];
      const nextA = actionsRef.current[nextMode] ?? actionsRef.current.idle;
      if (nextA && nextA !== prevA) {
        nextA.reset().play();
        prevA?.crossFadeTo(nextA, 0.2, false);
      }
      stateRef.current = nextMode;
    }

    mixerRef.current?.update(delta);
  });

  return (
    <group ref={groupRef} position={[posRef.current.x, 0, posRef.current.z]}>
      <group
        position={[normalized.offset.x, normalized.offset.y, normalized.offset.z]}
        scale={normalized.scale}
      >
        <primitive object={normalized.scene} />
      </group>
      <FloatingLabel3D
        name="Mochi"
        y={0.72}
        compact
        bgColor="#FFEDD5"
        textColor="#9A3412"
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

interface VillageNpcs3DProps {
  save: SaveData;
  activeDialogId: string | null;
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  animMaxDist?: number;
}

const FRIEND_MODEL_POOL: ModelDef[] = [
  FRIENDS.raka,
  FRIENDS.sari,
  FRIENDS.ucok,
  FRIENDS.made,
  FRIENDS.yohana,
];

/**
 * Merender seluruh 13 NPC Desa Ceria (Mama, Papa, Bu Guru, Pak Budi, Mbah Wiro, Bu Warung,
 * Pak Tani, Kak Pustaka, Raka, Sari, Ucok, Made, Yohana), teman kunjungan di Taman, dan kucing Mochi.
 */
export const VillageNpcs3D: React.FC<VillageNpcs3DProps> = ({
  save,
  activeDialogId,
  playerPosRef,
  animMaxDist = 28,
}) => {
  const reducedMotion = Boolean(save.parent.reducedMotion);
  const hasPet = (save.progression?.unlockedRewards || []).includes('hewan_peliharaan');

  const activeFriends = useMemo(
    () =>
      (save.social?.friends || [])
        .filter((f) => f.status === 'aktif')
        .slice(0, FRIEND_PARK_SLOTS_3D.length),
    [save.social?.friends]
  );

  return (
    <group name="village_npcs_3d">
      {VILLAGE_NPCS_3D.map((npc) => {
        const displayName = getNpcDisplayName(npc.npcId, save);
        const hasMission = npcHasMissionBadge(npc.npcId, save);
        const isTalking = activeDialogId === `npc_${npc.npcId}`;
        return (
            <SingleNpc3D
              key={npc.npcId}
              placement={npc}
              displayName={displayName}
              hasMission={hasMission}
              isTalking={isTalking}
              playerPosRef={playerPosRef}
              reducedMotion={reducedMotion}
              animMaxDist={animMaxDist}
            />
          );
        })}

        {/* Teman kunjungan asinkron di Taman Desa (Tahap 6) */}
        {activeFriends.map((friend, idx) => {
          const slot = FRIEND_PARK_SLOTS_3D[idx];
          const baseModel = FRIEND_MODEL_POOL[idx % FRIEND_MODEL_POOL.length];
          const tintedModel: ModelDef = {
            ...baseModel,
            tint: friend.profile.outfitColor || baseModel.tint,
          };
          const isTalking = activeDialogId === `friend_visit_${friend.id}`;
          const height = tintedModel.height ?? 1.15;
          const fallback = (
            <SimpleFallbackShape size={[0.55, height, 0.55]} color="#0F766E" variant="character" />
          );

          return (
            <RigidBody
              key={friend.id}
              type="fixed"
              colliders={false}
              position={slot}
              name={`friend_body_${friend.id}`}
            >
              <CapsuleCollider args={[0.3, 0.28]} position={[0, 0.6, 0]} />
              <ModelErrorBoundary url={tintedModel.url} fallback={fallback}>
                <Suspense fallback={fallback}>
                  <NpcAnimatedModel
                    def={tintedModel}
                    isTalking={isTalking}
                    worldX={slot[0]}
                    worldZ={slot[2]}
                    playerPosRef={playerPosRef}
                    animMaxDist={animMaxDist}
                  />
                </Suspense>
              </ModelErrorBoundary>
            <FloatingLabel3D
              name={`Teman: ${friend.profile.nickname}`}
              y={height + 0.34}
              showMissionBadge={save.session.timeOfDay !== 'malam'}
              bgColor="#CCFBF1"
              textColor="#0F766E"
              reducedMotion={reducedMotion}
            />
          </RigidBody>
        );
      })}

      {/* Kucing Mochi jika sudah terbuka */}
      {hasPet && (
        <ModelErrorBoundary url={ANIMALS.kucing.url} fallback={null}>
          <Suspense fallback={null}>
            <PetMochi3D playerPosRef={playerPosRef} reducedMotion={reducedMotion} />
          </Suspense>
        </ModelErrorBoundary>
      )}
    </group>
  );
};
