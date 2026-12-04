import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RefreshCw, Smartphone, Trees, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface LoadingSnapshot {
  active: boolean;
  progress: number;
  loaded: number;
  total: number;
  errors: string[];
}

type Listener = (snapshot: LoadingSnapshot) => void;

const trackerState: LoadingSnapshot = {
  active: false,
  progress: 0,
  loaded: 0,
  total: 0,
  errors: [],
};

const listeners = new Set<Listener>();
let managerHooked = false;
let flushTimer: number | null = null;

function scheduleNotify() {
  if (flushTimer !== null) return;
  // Tunda & gabungkan notifikasi ke macrotask (80ms) agar ratusan callback sinkron
  // dari Three.js DefaultLoadingManager / THREE.Cache tidak pernah memicu nested setState di React 19.
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    const snap: LoadingSnapshot = {
      active: trackerState.active,
      progress: trackerState.progress,
      loaded: trackerState.loaded,
      total: trackerState.total,
      errors: [...trackerState.errors],
    };
    listeners.forEach((fn) => fn(snap));
  }, 80);
}

function ensureManagerHooked() {
  if (managerHooked) return;
  managerHooked = true;

  const manager = THREE.DefaultLoadingManager;
  const prevStart = manager.onStart;
  const prevProgress = manager.onProgress;
  const prevLoad = manager.onLoad;
  const prevError = manager.onError;

  manager.onStart = (url, itemsLoaded, itemsTotal) => {
    prevStart?.(url, itemsLoaded, itemsTotal);
    trackerState.active = true;
    trackerState.loaded = itemsLoaded;
    trackerState.total = Math.max(trackerState.total, itemsTotal);
    if (trackerState.total > 0) {
      trackerState.progress = Math.min(100, (itemsLoaded / trackerState.total) * 100);
    }
    scheduleNotify();
  };

  manager.onProgress = (url, itemsLoaded, itemsTotal) => {
    prevProgress?.(url, itemsLoaded, itemsTotal);
    trackerState.active = itemsLoaded < itemsTotal;
    trackerState.loaded = itemsLoaded;
    trackerState.total = Math.max(trackerState.total, itemsTotal);
    if (trackerState.total > 0) {
      trackerState.progress = Math.min(100, (itemsLoaded / trackerState.total) * 100);
    }
    scheduleNotify();
  };

  manager.onLoad = () => {
    prevLoad?.();
    trackerState.active = false;
    trackerState.progress = 100;
    if (trackerState.total > 0) {
      trackerState.loaded = trackerState.total;
    }
    scheduleNotify();
  };

  manager.onError = (url) => {
    prevError?.(url);
    if (url && !trackerState.errors.includes(url)) {
      trackerState.errors.push(url);
    }
    scheduleNotify();
  };
}

export function resetLoadingTracker(): void {
  trackerState.active = false;
  trackerState.progress = 0;
  trackerState.loaded = 0;
  trackerState.total = 0;
  trackerState.errors = [];
  scheduleNotify();
}

function useSafeLoadingProgress(): LoadingSnapshot {
  const [snapshot, setSnapshot] = useState<LoadingSnapshot>(() => {
    ensureManagerHooked();
    return {
      active: trackerState.active,
      progress: trackerState.progress,
      loaded: trackerState.loaded,
      total: trackerState.total,
      errors: [...trackerState.errors],
    };
  });

  useEffect(() => {
    ensureManagerHooked();
    listeners.add(setSnapshot);
    scheduleNotify();
    return () => {
      listeners.delete(setSnapshot);
    };
  }, []);

  return snapshot;
}

interface LoadingOverlay3DProps {
  sceneReady: boolean;
  onSwitchTo2D: () => void;
  onRetry: () => void;
}

/**
 * Layar loading Desa Ceria 3D dengan progres persentase nyata dari Three.js LoadingManager,
 * serta pesan ramah & tombol pemulihan jelas saat internet putus atau aset gagal diunduh.
 */
export const LoadingOverlay3D: React.FC<LoadingOverlay3DProps> = ({
  sceneReady,
  onSwitchTo2D,
  onRetry,
}) => {
  const { active, progress, errors, loaded, total } = useSafeLoadingProgress();
  const isOnline = useOnlineStatus();

  const [dismissed, setDismissed] = useState(false);
  const [stalled, setStalled] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const lastProgressRef = useRef({ pct: 0, ts: Date.now() });

  // Pastikan progres bergerak halus dan tidak mundur selama fase loading awal
  useEffect(() => {
    const rawPct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : Math.round(progress);
    const targetPct = sceneReady && !active ? 100 : rawPct;
    const nextPct = Math.max(lastProgressRef.current.pct, targetPct);

    if (nextPct !== lastProgressRef.current.pct) {
      lastProgressRef.current = { pct: nextPct, ts: Date.now() };
      setDisplayPct(nextPct);
      setStalled(false);
    }
  }, [active, progress, loaded, total, sceneReady]);

  // Deteksi koneksi melambat / putus di tengah unduhan aset 3D (> 9 detik tanpa kemajuan)
  useEffect(() => {
    if (dismissed) return;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - lastProgressRef.current.ts;
      if (elapsed > 9000 && (active || !sceneReady)) {
        setStalled(true);
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [active, dismissed, sceneReady]);

  // Tutup otomatis layar loading begitu seluruh aset awal selesai & tidak ada gangguan offline
  useEffect(() => {
    if (dismissed) return;
    const hasHardError = !isOnline || errors.length > 0;
    if (sceneReady && !active && !hasHardError) {
      const t = window.setTimeout(() => {
        setDismissed(true);
      }, 380);
      return () => window.clearTimeout(t);
    }
  }, [active, dismissed, errors.length, isOnline, sceneReady]);

  // Jika sudah masuk ke desa, jangan tampilkan layar loading penuh lagi
  if (dismissed) return null;

  const isOfflineIssue = !isOnline;
  const hasLoadErrors = errors.length > 0;
  const showRecovery = isOfflineIssue || hasLoadErrors || stalled;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-[#FFF9EE] flex items-center justify-center p-4"
    >
      <div className="storybook-card w-full max-w-md rounded-3xl p-5 sm:p-6 text-center max-h-[92dvh] overflow-y-auto bg-[#FFFDF7]">
        <div
          className={`mx-auto w-16 h-16 rounded-2xl border-[3px] border-[#4A2C1D] flex items-center justify-center ${
            isOfflineIssue ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#FEF3C7] text-[#15803D]'
          }`}
        >
          {isOfflineIssue ? <WifiOff className="w-8 h-8" /> : <Trees className="w-8 h-8" />}
        </div>

        <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#4A2C1D]">
          {isOfflineIssue ? 'Internet Sedang Putus' : 'Menyiapkan Desa Ceria 3D'}
        </h2>

        {isOfflineIssue ? (
          <p className="mt-2 text-sm sm:text-base font-bold text-[#704934] leading-relaxed">
            Koneksi internet terputus sehingga model 3D belum bisa diunduh. Sambungkan internet lalu
            tekan <strong>Coba Lagi</strong>, atau mainkan <strong>Mode Hemat (2D)</strong> yang
            bisa berjalan tanpa internet!
          </p>
        ) : hasLoadErrors ? (
          <p className="mt-2 text-sm sm:text-base font-bold text-[#704934] leading-relaxed">
            Sebagian model 3D ({errors.length} aset) gagal diunduh karena jaringan kurang stabil.
            Kamu bisa mencoba ulang, melanjutkan dengan bentuk sederhana, atau memakai Mode Hemat
            (2D).
          </p>
        ) : stalled ? (
          <p className="mt-2 text-sm sm:text-base font-bold text-[#704934] leading-relaxed">
            Koneksi internet terasa lambat saat memuat desa 3D. Kamu bisa menunggu sebentar, coba
            muat ulang, atau beralih ke <strong>Mode Hemat (2D)</strong> agar langsung bermain.
          </p>
        ) : (
          <p className="mt-1.5 text-sm sm:text-base font-bold text-[#704934]">
            Menata rumah Dendi, sekolah, taman, dan teman-teman desa...
          </p>
        )}

        {/* Bar Progres */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#4A2C1D] mb-1.5">
            <span>{total > 0 ? `Aset dimuat: ${loaded}/${total}` : 'Memulai mesin 3D...'}</span>
            <span>{displayPct}%</span>
          </div>
          <div className="w-full h-5 rounded-full bg-[#FEF3C7] border-[2.5px] border-[#4A2C1D] overflow-hidden">
            <div
              className="h-full bg-[#22C55E] transition-[width] duration-200 ease-out"
              style={{ width: `${Math.max(6, displayPct)}%` }}
            />
          </div>
        </div>

        {/* Tombol pemulihan saat offline / jaringan lambat / gagal unduh */}
        {showRecovery && (
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onRetry}
              className="storybook-btn min-h-[52px] px-4 rounded-2xl bg-[#FBBF24] text-[#4A2C1D] font-extrabold text-base flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5 shrink-0" />
              <span>Coba Muat Ulang 3D</span>
            </button>

            <button
              type="button"
              onClick={onSwitchTo2D}
              className="storybook-btn min-h-[52px] px-4 rounded-2xl bg-[#22C55E] text-white font-extrabold text-base flex items-center justify-center gap-2"
            >
              <Smartphone className="w-5 h-5 shrink-0" />
              <span>Mainkan Mode Hemat (2D)</span>
            </button>

            {(hasLoadErrors || (stalled && sceneReady)) && (
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="storybook-btn min-h-[48px] px-4 rounded-2xl bg-[#FFF9EE] text-[#4A2C1D] font-extrabold text-sm"
              >
                Tetap Masuk ke Desa 3D
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
