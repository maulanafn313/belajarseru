import React, { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { gameBus } from '../game/eventBus';
import { SaveData } from '../types/game';
import { CameraControlState, DendiPlayer } from './DendiPlayer';
import { detectSoftwareWebGL, getGraphicsPreset } from './graphicsConfig';
import { LoadingOverlay3D, resetLoadingTracker } from './LoadingOverlay3D';
import { getNextMissionTarget3D } from './villageInteractables';
import { PLAYER_START_3D } from './villageLayout';
import { VillageWorld3D } from './VillageWorld3D';

// Aktifkan cache bawaan Three.js agar aset tidak diunduh ulang
THREE.Cache.enabled = true;

interface WebGLErrorBoundaryProps {
  onWebGLFailed: (reason: string) => void;
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  failed: boolean;
}

/**
 * ErrorBoundary khusus kanvas WebGL 3D: jika inisialisasi WebGL/Three.js gagal,
 * otomatis mengalihkan permainan ke Mode Hemat (2D Phaser).
 */
class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error): void {
    console.error('[GameWorld3D] WebGL gagal dimuat, beralih ke Mode Hemat (2D):', error.message);
    this.props.onWebGLFailed(error.message || 'WebGL tidak tersedia');
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * Menyinkronkan perubahan Pengaturan Grafis (pixel ratio maksimal 1 / 1.5 / 2 & bayangan)
 * langsung pada WebGLRenderer aktif tanpa perlu me-remount seluruh scene 3D.
 */
const RendererQualitySync: React.FC<{
  maxDpr: number;
  shadowsEnabled: boolean;
}> = ({ maxDpr, shadowsEnabled }) => {
  const gl = useThree((s) => s.gl);
  const setDpr = useThree((s) => s.setDpr);

  useEffect(() => {
    const clampedDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    setDpr(clampedDpr);
    gl.setPixelRatio(clampedDpr);
    if (gl.shadowMap.enabled !== shadowsEnabled) {
      gl.shadowMap.enabled = shadowsEnabled;
      gl.shadowMap.needsUpdate = true;
    }
  }, [gl, setDpr, maxDpr, shadowsEnabled]);

  return null;
};

interface Props {
  initialSave: SaveData;
  onWebGLFallback: (reason?: string) => void;
}

/**
 * Kanvas 3D React Three Fiber + Rapier untuk Petualangan Desa Ceria (Tahap 1–3).
 * Mendukung pengaturan grafis Rendah/Sedang/Tinggi, layar loading dengan progres & penanganan offline,
 * serta fallback otomatis ke Mode Hemat (2D) bila WebGL gagal atau context terputus.
 */
export const GameWorld3D: React.FC<Props> = ({ initialSave, onWebGLFallback }) => {
  const [save, setSave] = useState<SaveData>(initialSave);
  const [dialogFocus, setDialogFocus] = useState<{ id: string; x: number; z: number } | null>(null);
  const [customWaypoint, setCustomWaypoint] = useState<{
    x: number;
    z: number;
    label: string;
  } | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const graphics = useMemo(
    () => getGraphicsPreset(save.parent.graphicsQuality),
    [save.parent.graphicsQuality]
  );

  const effectiveMaxDpr = isSoftwareGl ? 1 : graphics.maxDpr;
  const effectiveShadows = !isSoftwareGl && graphics.shadows;

  const playerPosRef = useRef<{ x: number; z: number }>({
    x: PLAYER_START_3D[0],
    z: PLAYER_START_3D[2],
  });

  // Orientasi awal kamera: di belakang Dendi menghadap selatan (+Z) menuju jalan desa & taman
  const cameraControlRef = useRef<CameraControlState>({
    targetYaw: Math.PI,
    targetPitch: 0.34,
    targetDistance: 6.4,
    currentYaw: Math.PI,
    currentPitch: 0.34,
    currentDistance: 6.4,
    effectiveDistance: 6.4,
  });

  const dragStateRef = useRef<{
    pointerId: number | null;
    lastX: number;
    lastY: number;
  }>({
    pointerId: null,
    lastX: 0,
    lastY: 0,
  });

  const contextLostTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (contextLostTimerRef.current !== null) {
        window.clearTimeout(contextLostTimerRef.current);
      }
    };
  }, []);

  // Sinkronisasi state SaveData, waktu, dialog-focus, waypoint & status scene siap
  useEffect(() => {
    const unsubReady = gameBus.on('scene-ready', () => {
      setSceneReady(true);
    });
    const unsubSave = gameBus.on('sync-save', (nextSave) => {
      setSave((prev) => {
        if (
          prev.session.completedMissionsToday.length !==
            nextSave.session.completedMissionsToday.length ||
          prev.session.completedAdabToday.length !== nextSave.session.completedAdabToday.length ||
          prev.session.completedHabitsToday.length !== nextSave.session.completedHabitsToday.length
        ) {
          setCustomWaypoint(null);
        }
        return nextSave;
      });
    });
    const unsubTime = gameBus.on('set-time-of-day', (time) => {
      setSave((prev) => ({
        ...prev,
        session: { ...prev.session, timeOfDay: time },
      }));
    });
    const unsubFocus = gameBus.on('dialog-focus', (focus) => {
      setDialogFocus(focus);
    });
    const unsubWaypoint = gameBus.on('set-mission-waypoint', (wp) => {
      setCustomWaypoint(wp);
    });
    const unsubWalk = gameBus.on('walk-to-location', () => {
      setCustomWaypoint(null);
    });
    return () => {
      unsubReady();
      unsubSave();
      unsubTime();
      unsubFocus();
      unsubWaypoint();
      unsubWalk();
    };
  }, []);

  const autoMissionTarget = useMemo(() => getNextMissionTarget3D(save), [save]);
  const missionTarget = customWaypoint ?? autoMissionTarget;

  const handleRetry3D = useCallback(() => {
    resetLoadingTracker();
    setSceneReady(false);
    setReloadNonce((n) => n + 1);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Pada layar sentuh (HP/tablet), geser kamera dilakukan di sisi kanan layar agar tidak bentrok dengan joystick kiri
    if (e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.42) {
      return;
    }
    if (dragStateRef.current.pointerId !== null) return;
    dragStateRef.current = {
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    const dy = e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;

    const sensitivity = e.pointerType === 'touch' ? 0.0065 : 0.0052;
    const ctrl = cameraControlRef.current;
    ctrl.targetYaw -= dx * sensitivity;
    ctrl.targetPitch = THREE.MathUtils.clamp(ctrl.targetPitch + dy * sensitivity, 0.16, 1.05);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.pointerId !== e.pointerId) return;
    dragStateRef.current.pointerId = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const ctrl = cameraControlRef.current;
    ctrl.targetDistance = THREE.MathUtils.clamp(
      ctrl.targetDistance + e.deltaY * 0.004,
      4.2,
      9.5
    );
  };

  return (
    <div
      className="relative w-full h-full touch-none select-none overflow-hidden cursor-grab active:cursor-grabbing"
      aria-label="Dunia 3D Desa Ceria"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onContextMenu={(e) => e.preventDefault()}
      onWheel={handleWheel}
    >
      <WebGLErrorBoundary onWebGLFailed={(reason) => onWebGLFallback(reason)}>
        <Canvas
          key={reloadNonce}
          shadows={effectiveShadows}
          dpr={[1, effectiveMaxDpr]}
          camera={{ fov: 50, near: 0.2, far: 240, position: [-23, 3.6, -15] }}
          gl={{
            antialias: !isSoftwareGl && graphics.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl }) => {
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            const canvas = gl.domElement;
            const onLost = (ev: Event) => {
              ev.preventDefault();
              console.warn('[GameWorld3D] WebGL context lost; menunggu pemulihan...');
              if (contextLostTimerRef.current !== null) {
                window.clearTimeout(contextLostTimerRef.current);
              }
              contextLostTimerRef.current = window.setTimeout(() => {
                onWebGLFallback('WebGL context terputus');
              }, 2200);
            };
            const onRestored = () => {
              if (contextLostTimerRef.current !== null) {
                window.clearTimeout(contextLostTimerRef.current);
                contextLostTimerRef.current = null;
              }
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <RendererQualitySync maxDpr={effectiveMaxDpr} shadowsEnabled={effectiveShadows} />
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <VillageWorld3D
                save={save}
                isSoftwareGl={isSoftwareGl}
                graphics={graphics}
                activeDialogId={dialogFocus?.id ?? null}
                playerPosRef={playerPosRef}
                missionTarget={missionTarget}
              />
              <DendiPlayer
                save={save}
                cameraControlRef={cameraControlRef}
                playerPosRef={playerPosRef}
                dialogFocus={dialogFocus}
              />
            </Physics>
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      <LoadingOverlay3D
        key={`loader_${reloadNonce}`}
        sceneReady={sceneReady}
        onSwitchTo2D={() => onWebGLFallback('Mode Hemat (2D) dipilih pengguna')}
        onRetry={handleRetry3D}
      />
    </div>
  );
};
