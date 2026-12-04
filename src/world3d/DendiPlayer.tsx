import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { CapsuleCollider, RapierRigidBody, RigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { CHARACTERS } from '../assets3d';
import { gameBus } from '../game/eventBus';
import { SaveData } from '../types/game';
import { playSfx } from '../utils/speech';
import {
  cloneAndNormalizeScene,
  ModelErrorBoundary,
  SimpleFallbackShape,
} from './ModelAsset';
import { ActiveInteractable3D, buildActiveInteractables3D } from './villageInteractables';
import {
  BoxColliderDef,
  CAMERA_OCCLUDER_BOXES,
  getZoneName3D,
  PLAYABLE_BOUND,
  PLAYER_START_3D,
  QUICK_TRAVEL_3D,
} from './villageLayout';

export type DendiAnimState = 'idle' | 'walk' | 'run';

export interface CameraControlState {
  targetYaw: number;
  targetPitch: number;
  targetDistance: number;
  currentYaw: number;
  currentPitch: number;
  currentDistance: number;
  effectiveDistance: number;
}

const CROSSFADE_SECONDS = 0.2;
const WALK_SPEED = 4.0;
const RUN_SPEED = 7.0;

// Helper reusable untuk zero-GC di dalam useFrame
const _pivot = new THREE.Vector3();
const _desiredCam = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _smoothLook = new THREE.Vector3();
const _smoothCamPos = new THREE.Vector3();

/**
 * Ray-AABB slab intersection agar kamera tidak pernah menembus bangunan.
 */
function rayIntersectsBox(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  maxDist: number,
  box: BoxColliderDef
): number | null {
  const pad = 0.25;
  const minX = box.x - box.sizeX / 2 - pad;
  const maxX = box.x + box.sizeX / 2 + pad;
  const minY = -0.5;
  const maxY = box.sizeY + 0.35;
  const minZ = box.z - box.sizeZ / 2 - pad;
  const maxZ = box.z + box.sizeZ / 2 + pad;

  let tMin = 0;
  let tMax = maxDist;

  if (Math.abs(dx) < 1e-6) {
    if (ox < minX || ox > maxX) return null;
  } else {
    let t1 = (minX - ox) / dx;
    let t2 = (maxX - ox) / dx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-6) {
    if (oy < minY || oy > maxY) return null;
  } else {
    let t1 = (minY - oy) / dy;
    let t2 = (maxY - oy) / dy;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dz) < 1e-6) {
    if (oz < minZ || oz > maxZ) return null;
  } else {
    let t1 = (minZ - oz) / dz;
    let t2 = (maxZ - oz) / dz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin >= 0 && tMin <= maxDist ? tMin : null;
}

/**
 * Model 3D Dendi dengan AnimationMixer yang memutar HANYA klip di CHARACTERS.dendi.clips
 * (idle, walk, run) dengan crossfade halus 0,2 detik.
 */
const DendiAnimatedModel: React.FC<{
  animStateRef: React.MutableRefObject<DendiAnimState>;
}> = ({ animStateRef }) => {
  const def = CHARACTERS.dendi;
  const gltf = useGLTF(def.url);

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
  const actionsRef = useRef<Partial<Record<DendiAnimState, THREE.AnimationAction>>>({});
  const currentStateRef = useRef<DendiAnimState>('idle');
  const activeActionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(normalized.scene);
    mixerRef.current = mixer;
    const allowedClips = def.clips ?? {};
    const actions: Partial<Record<DendiAnimState, THREE.AnimationAction>> = {};

    const keys: DendiAnimState[] = ['idle', 'walk', 'run'];
    for (const key of keys) {
      const clipName = allowedClips[key];
      if (!clipName) continue;
      const clip = THREE.AnimationClip.findByName(gltf.animations, clipName);
      if (clip) {
        const action = mixer.clipAction(clip);
        action.loop = THREE.LoopRepeat;
        actions[key] = action;
      }
    }

    actionsRef.current = actions;
    const initial = actions.idle ?? actions.walk ?? null;
    if (initial) {
      initial.reset().setEffectiveWeight(1).play();
      activeActionRef.current = initial;
      currentStateRef.current = 'idle';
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

    const desiredState = animStateRef.current;
    if (desiredState !== currentStateRef.current) {
      const nextAction = actionsRef.current[desiredState] ?? actionsRef.current.idle;
      const prevAction = activeActionRef.current;
      if (nextAction && nextAction !== prevAction) {
        nextAction.reset();
        nextAction.setEffectiveTimeScale(1);
        nextAction.setEffectiveWeight(1);
        nextAction.play();
        if (prevAction) {
          prevAction.crossFadeTo(nextAction, CROSSFADE_SECONDS, false);
        }
        activeActionRef.current = nextAction;
      }
      currentStateRef.current = desiredState;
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

interface DendiPlayerProps {
  save: SaveData;
  cameraControlRef: React.MutableRefObject<CameraControlState>;
  playerPosRef: React.MutableRefObject<{ x: number; z: number }>;
  dialogFocus: { id: string; x: number; z: number } | null;
}

export const DendiPlayer: React.FC<DendiPlayerProps> = ({
  save,
  cameraControlRef,
  playerPosRef,
  dialogFocus,
}) => {
  const { camera } = useThree();
  const { rapier, world } = useRapier();

  const bodyRef = useRef<RapierRigidBody | null>(null);
  const visualRef = useRef<THREE.Group | null>(null);
  const animStateRef = useRef<DendiAnimState>('idle');

  const keysRef = useRef<Set<string>>(new Set());
  const joystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pausedRef = useRef<boolean>(false);
  const facingYawRef = useRef<number>(0);
  const lastZoneRef = useRef<string>('');
  const camInitializedRef = useRef<boolean>(false);

  const saveRef = useRef<SaveData>(save);
  saveRef.current = save;

  const dialogFocusRef = useRef(dialogFocus);
  dialogFocusRef.current = dialogFocus;

  const interactables = useMemo(() => buildActiveInteractables3D(save), [save]);
  const interactablesRef = useRef<ActiveInteractable3D[]>(interactables);
  interactablesRef.current = interactables;

  const nearestRef = useRef<ActiveInteractable3D | null>(null);
  const lastNearbySignatureRef = useRef<string>('');
  const doorwayCooldownRef = useRef<number>(0);
  const zebraCooldownRef = useRef<number>(0);
  const posEmitTimerRef = useRef<number>(0);
  const footstepTimerRef = useRef<number>(0.12);

  // Dengarkan keyboard (WASD / Panah + Shift + E untuk Sapa/Interaksi)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }
      keysRef.current.add(e.code);

      // Tombol E (atau Enter) untuk menyapa NPC / interaksi objek saat jarak < 2m
      if (
        (e.code === 'KeyE' || e.code === 'Enter') &&
        !e.repeat &&
        !pausedRef.current &&
        nearestRef.current
      ) {
        const target = nearestRef.current;
        gameBus.emit('dialog-focus', { id: target.info.id, x: target.x, z: target.z });
        gameBus.emit('interact-triggered', target.info);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Hubungkan ke gameBus (joystick, pause, quick-travel Peta, trigger-interact)
  useEffect(() => {
    const unsubJoy = gameBus.on('joystick-move', (vec) => {
      joystickRef.current = vec;
    });
    const unsubPause = gameBus.on('set-paused', (paused) => {
      pausedRef.current = paused;
      if (paused) {
        keysRef.current.clear();
        joystickRef.current = { x: 0, y: 0 };
      }
    });
    const unsubTrigger = gameBus.on('trigger-interact', (id) => {
      if (pausedRef.current) return;
      const target = id
        ? interactablesRef.current.find((it) => it.info.id === id) ?? null
        : nearestRef.current;
      if (target) {
        gameBus.emit('dialog-focus', { id: target.info.id, x: target.x, z: target.z });
        gameBus.emit('interact-triggered', target.info);
      }
    });
    const unsubWalkTo = gameBus.on('walk-to-location', (loc) => {
      const target = QUICK_TRAVEL_3D[loc];
      const body = bodyRef.current;
      if (target && body) {
        body.setTranslation({ x: target[0], y: target[1], z: target[2] }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        playerPosRef.current.x = target[0];
        playerPosRef.current.z = target[2];
        const zone = getZoneName3D(target[0], target[2]);
        lastZoneRef.current = zone;
        gameBus.emit('zone-changed', zone);
        gameBus.emit('player-pos-3d', {
          x: target[0],
          z: target[2],
          yaw: facingYawRef.current,
        });
      }
    });

    const initialZone = getZoneName3D(PLAYER_START_3D[0], PLAYER_START_3D[2]);
    lastZoneRef.current = initialZone;
    gameBus.emit('zone-changed', initialZone);
    gameBus.emit('player-pos-3d', {
      x: PLAYER_START_3D[0],
      z: PLAYER_START_3D[2],
      yaw: 0,
    });
    gameBus.emit('scene-ready');

    return () => {
      unsubJoy();
      unsubPause();
      unsubTrigger();
      unsubWalkTo();
    };
  }, [playerPosRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const body = bodyRef.current;
    if (!body) return;

    if (doorwayCooldownRef.current > 0) doorwayCooldownRef.current -= delta;
    if (zebraCooldownRef.current > 0) zebraCooldownRef.current -= delta;

    const camCtrl = cameraControlRef.current;
    const isPaused = pausedRef.current;

    // 1. Haluskan rotasi & jarak target kamera
    const rotBlend = 1 - Math.exp(-14 * delta);
    camCtrl.currentYaw += (camCtrl.targetYaw - camCtrl.currentYaw) * rotBlend;
    camCtrl.currentPitch += (camCtrl.targetPitch - camCtrl.currentPitch) * rotBlend;
    camCtrl.currentDistance += (camCtrl.targetDistance - camCtrl.currentDistance) * rotBlend;

    // 2. Baca input gerakan (keyboard + joystick kiri)
    let inputForward = 0;
    let inputRight = 0;
    let wantsRun = false;

    if (!isPaused) {
      const keys = keysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputForward += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputForward -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) wantsRun = true;

      const jx = joystickRef.current.x;
      const jy = joystickRef.current.y;
      const jMag = Math.hypot(jx, jy);
      if (jMag > 0.12) {
        inputRight += jx;
        inputForward += -jy;
        if (jMag > 0.82) wantsRun = true;
      }
    }

    const inputLen = Math.hypot(inputForward, inputRight);
    const curVel = body.linvel();
    const curSave = saveRef.current;
    const ridingBike =
      Boolean(curSave.progression?.ridingBike) &&
      (curSave.progression?.unlockedRewards || []).includes('sepeda');

    if (inputLen > 0.08 && !isPaused) {
      const normF = inputForward / Math.max(1, inputLen);
      const normR = inputRight / Math.max(1, inputLen);

      const sinY = Math.sin(camCtrl.currentYaw);
      const cosY = Math.cos(camCtrl.currentYaw);
      const fwdX = -sinY;
      const fwdZ = -cosY;
      const rightX = cosY;
      const rightZ = -sinY;

      let moveX = fwdX * normF + rightX * normR;
      let moveZ = fwdZ * normF + rightZ * normR;
      const moveMag = Math.hypot(moveX, moveZ);
      if (moveMag > 0.001) {
        moveX /= moveMag;
        moveZ /= moveMag;
      }

      const speedMult = ridingBike ? 1.25 : 1.0;
      const speed = (wantsRun ? RUN_SPEED : WALK_SPEED) * speedMult * Math.min(1, inputLen);

      body.setLinvel(
        {
          x: moveX * speed,
          y: Math.min(curVel.y, 0.5),
          z: moveZ * speed,
        },
        true
      );

      const targetFacing = Math.atan2(moveX, moveZ);
      const angleDiff = Math.atan2(
        Math.sin(targetFacing - facingYawRef.current),
        Math.cos(targetFacing - facingYawRef.current)
      );
      facingYawRef.current += angleDiff * (1 - Math.exp(-14 * delta));

      animStateRef.current = wantsRun ? 'run' : 'walk';

      // Suara langkah lembut berkala saat berjalan atau berlari
      footstepTimerRef.current -= delta;
      if (footstepTimerRef.current <= 0) {
        playSfx(wantsRun ? 'footstepRun' : 'footstep', curSave.parent.sfxEnabled);
        footstepTimerRef.current = wantsRun ? 0.27 : 0.42;
      }
    } else {
      body.setLinvel({ x: 0, y: Math.min(curVel.y, 0.5), z: 0 }, true);
      animStateRef.current = 'idle';
      footstepTimerRef.current = 0.1;

      // Saat dialog berlangsung, Dendi berputar menghadap NPC/objek yang diajak bicara
      const focus = dialogFocusRef.current;
      if (focus) {
        const posNow = body.translation();
        const fdx = focus.x - posNow.x;
        const fdz = focus.z - posNow.z;
        if (Math.hypot(fdx, fdz) > 0.05) {
          const targetFacing = Math.atan2(fdx, fdz);
          const angleDiff = Math.atan2(
            Math.sin(targetFacing - facingYawRef.current),
            Math.cos(targetFacing - facingYawRef.current)
          );
          facingYawRef.current += angleDiff * (1 - Math.exp(-12 * delta));
        }
      }
    }

    if (visualRef.current) {
      visualRef.current.rotation.y = facingYawRef.current;
    }

    // 3. Pengaman posisi agar Dendi tidak pernah jatuh atau keluar batas 80x80m
    const pos = body.translation();
    let px = pos.x;
    let py = pos.y;
    let pz = pos.z;
    let clamped = false;
    const maxCoord = PLAYABLE_BOUND - 0.8;
    if (px < -maxCoord) {
      px = -maxCoord;
      clamped = true;
    } else if (px > maxCoord) {
      px = maxCoord;
      clamped = true;
    }
    if (pz < -maxCoord) {
      pz = -maxCoord;
      clamped = true;
    } else if (pz > maxCoord) {
      pz = maxCoord;
      clamped = true;
    }
    if (py < -0.4 || py > 8) {
      py = 0.1;
      clamped = true;
    }
    if (clamped) {
      body.setTranslation({ x: px, y: py, z: pz }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }

    playerPosRef.current.x = px;
    playerPosRef.current.z = pz;

    // Kirim posisi 3D secara berkala untuk Peta 3D di HUD
    posEmitTimerRef.current += delta;
    if (posEmitTimerRef.current >= 0.18) {
      posEmitTimerRef.current = 0;
      gameBus.emit('player-pos-3d', { x: px, z: pz, yaw: facingYawRef.current });
    }

    // Perbarui nama zona di HUD jika berpindah wilayah
    const nextZone = getZoneName3D(px, pz);
    if (nextZone !== lastZoneRef.current) {
      lastZoneRef.current = nextZone;
      gameBus.emit('zone-changed', nextZone);
    }

    // 4. Cek pemicu adab alami (pintu Rumah Dendi & Zebra Cross) seperti game 2D
    if (!isPaused) {
      if (
        doorwayCooldownRef.current <= 0 &&
        !curSave.session.completedAdabToday.includes('salam_rumah') &&
        px >= -26.2 &&
        px <= -19.8 &&
        pz >= -18.8 &&
        pz <= -15.6
      ) {
        doorwayCooldownRef.current = 12;
        gameBus.emit('doorway-salam-triggered');
      }

      if (
        zebraCooldownRef.current <= 0 &&
        !curSave.session.completedAdabToday.includes('seberang_jalan') &&
        px >= -6.6 &&
        px <= -1.4 &&
        pz >= -2.8 &&
        pz <= 2.8
      ) {
        zebraCooldownRef.current = 14;
        gameBus.emit('zebra-adab-triggered');
      }
    }

    // 5. Deteksi NPC/Objek terdekat (jarak < 2m untuk NPC, <= radius objek) -> tombol "Sapa" / E
    const list = interactablesRef.current;
    let closest: ActiveInteractable3D | null = null;
    let closestScore = Infinity;

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const dist = Math.hypot(px - item.x, pz - item.z);
      if (dist < item.radius) {
        // Prioritaskan sedikit NPC yang tepat di dekat pemain bila jaraknya nyaris sama
        const score = item.info.kind === 'npc' ? dist - 0.15 : dist;
        if (score < closestScore) {
          closestScore = score;
          closest = item;
        }
      }
    }

    nearestRef.current = closest;
    const nextSig = closest
      ? `${closest.info.id}|${closest.info.label}|${closest.info.badge}`
      : '';
    if (nextSig !== lastNearbySignatureRef.current) {
      lastNearbySignatureRef.current = nextSig;
      gameBus.emit('nearby-interactable', closest ? closest.info : null);
    }

    // 6. Kamera third-person mengikuti halus di belakang Dendi & tidak menembus bangunan
    _pivot.set(px, py + 1.2, pz);

    const cosP = Math.cos(camCtrl.currentPitch);
    const sinP = Math.sin(camCtrl.currentPitch);
    const sinY = Math.sin(camCtrl.currentYaw);
    const cosY = Math.cos(camCtrl.currentYaw);

    _rayDir.set(sinY * cosP, sinP, cosY * cosP).normalize();
    let maxAllowedDist = camCtrl.currentDistance;

    for (let i = 0; i < CAMERA_OCCLUDER_BOXES.length; i++) {
      const hitT = rayIntersectsBox(
        _pivot.x,
        _pivot.y,
        _pivot.z,
        _rayDir.x,
        _rayDir.y,
        _rayDir.z,
        maxAllowedDist,
        CAMERA_OCCLUDER_BOXES[i]
      );
      if (hitT !== null) {
        maxAllowedDist = Math.min(maxAllowedDist, Math.max(1.35, hitT - 0.35));
      }
    }

    try {
      const ray = new rapier.Ray(
        { x: _pivot.x, y: _pivot.y, z: _pivot.z },
        { x: _rayDir.x, y: _rayDir.y, z: _rayDir.z }
      );
      const hit = world.castRay(ray, maxAllowedDist, true, undefined, undefined, undefined, body);
      if (hit && hit.timeOfImpact > 0.1) {
        maxAllowedDist = Math.min(maxAllowedDist, Math.max(1.35, hit.timeOfImpact - 0.35));
      }
    } catch {
      // Abaikan jika physics world sedang re-init
    }

    const distLambda = maxAllowedDist < camCtrl.effectiveDistance ? 24 : 8;
    camCtrl.effectiveDistance +=
      (maxAllowedDist - camCtrl.effectiveDistance) * (1 - Math.exp(-distLambda * delta));

    _desiredCam.copy(_pivot).addScaledVector(_rayDir, camCtrl.effectiveDistance);

    if (_desiredCam.y < 0.75) {
      _desiredCam.y = 0.75;
    }

    if (!camInitializedRef.current) {
      _smoothCamPos.copy(_desiredCam);
      _smoothLook.set(px, py + 0.95, pz);
      camInitializedRef.current = true;
    } else {
      const camLerp = 1 - Math.exp(-12 * delta);
      _smoothCamPos.lerp(_desiredCam, camLerp);
      _smoothLook.lerp(_pivot.set(px, py + 0.95, pz), 1 - Math.exp(-15 * delta));
    }

    camera.position.copy(_smoothCamPos);
    camera.lookAt(_smoothLook);
  });

  const dendiFallback = (
    <SimpleFallbackShape size={[0.6, 1.15, 0.6]} color="#2563EB" variant="character" />
  );

  return (
    <RigidBody
      ref={bodyRef}
      position={PLAYER_START_3D}
      colliders={false}
      enabledRotations={[false, false, false]}
      linearDamping={0}
      friction={0}
      gravityScale={2.2}
      name="player_dendi"
    >
      <CapsuleCollider args={[0.31, 0.26]} position={[0, 0.57, 0]} />

      <group ref={visualRef}>
        <ModelErrorBoundary url={CHARACTERS.dendi.url} fallback={dendiFallback}>
          <Suspense fallback={dendiFallback}>
            <DendiAnimatedModel animStateRef={animStateRef} />
          </Suspense>
        </ModelErrorBoundary>
      </group>
    </RigidBody>
  );
};
