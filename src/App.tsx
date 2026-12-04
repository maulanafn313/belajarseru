import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AdabModal } from './components/AdabModal';
import { AlbumTumbuhkuModal } from './components/AlbumTumbuhkuModal';
import { DaySummaryModal } from './components/DaySummaryModal';
import { DialogModal } from './components/DialogModal';
import { FriendVisitModal } from './components/FriendVisitModal';
import { GameHUD } from './components/GameHUD';
import { GrowthCelebrationModal } from './components/GrowthCelebrationModal';
import { ActiveHabitGame, HabitMiniGameModal } from './components/HabitMiniGameModal';
import { LearningMissionModal, WrongTopicRecord } from './components/LearningMissionModal';
import { MathMissionModal } from './components/MathMissionModal';
import { NightRoutineModal } from './components/NightRoutineModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ParentModeModal } from './components/ParentModeModal';
import { TKMissionModal } from './components/TKMissionModal';
import { GameLockedScreen, TimeLimitFarewellModal } from './components/TimeLimitFarewellModal';
import { VirtualJoystick } from './components/VirtualJoystick';
import { getAdabScenario } from './data/adabScenarios';
import { buildNpcDialog } from './data/npcs';
import {
  evaluateProgression,
  GrowthStageMeta,
  MAX_TREE_LEVEL,
  OUTFIT_META,
  RewardMeta,
} from './data/progression';
import {
  computeNextUnlockTimestamp,
  getLocalDateKey,
  isCurrentlyBedtime,
} from './data/realWorldMissions';
import { gameBus } from './game/eventBus';
import {
  AdabId,
  CharacterConfig,
  DailyActivityLog,
  DialogScript,
  GraphicsQuality,
  HABIT_META,
  HabitId,
  InteractableInfo,
  MinimalChildProfile,
  MissionId,
  OutfitStyle,
  ParentNotification,
  ParentSettings,
  RealWorldMission,
  RELIGION_META,
  ReviewTopicItem,
  SaveData,
  TIME_OF_DAY_META,
  TimeOfDay,
} from './types/game';
import { playSfx, speakIndonesian, stopSpeaking } from './utils/speech';
import { clearSaveData, createDefaultSave, loadSaveData, persistSaveData } from './utils/storage';
import { checkWebGLSupport, GRAPHICS_PRESETS } from './world3d/graphicsConfig';
import { buildActiveInteractables3D } from './world3d/villageInteractables';

const GameWorld3D = lazy(() =>
  import('./world3d/GameWorld3D').then((m) => ({ default: m.GameWorld3D }))
);
const GameCanvas = lazy(() =>
  import('./components/GameCanvas').then((m) => ({ default: m.GameCanvas }))
);

type ActiveOverlay =
  | { type: 'none' }
  | { type: 'dialog'; dialog: DialogScript }
  | { type: 'math' }
  | { type: 'tk' }
  | {
      type: 'learning';
      mode: 'pasar_rupiah' | 'kebun_panen' | 'perpustakaan_baca' | 'ulangan_harian';
    }
  | { type: 'adab'; adabId: AdabId }
  | { type: 'habit'; habit: ActiveHabitGame }
  | { type: 'night' }
  | { type: 'summary' }
  | { type: 'parent' }
  | { type: 'album' }
  | { type: 'celebration'; stage: GrowthStageMeta | null; rewards: RewardMeta[] }
  | { type: 'farewell'; reason: 'time_limit' | 'bedtime' }
  | { type: 'friend_visit'; friendId: string };

const MISSION_TITLES: Record<MissionId, string> = {
  math_kelereng: 'Berhitung Kelereng bersama Raka',
  tk_warna_bentuk: 'Mengenal Warna & Bentuk di Rumah',
  pasar_rupiah: 'Belanja & Hitung Rupiah di Pasar Desa',
  kebun_panen: 'Panen & Memilah di Kebun Pak Tani',
  perpustakaan_baca: 'Membaca & Cerita di Perpustakaan Desa',
  ulangan_harian: 'Misi Ulangan Kecil Berjarak',
};

function appendUniqueHabit(list: HabitId[], habit: HabitId): HabitId[] {
  return list.includes(habit) ? list : [...list, habit];
}

function updateTodayDailyLog(
  logs: DailyActivityLog[],
  delta: {
    missionsCompleted?: number;
    adabCompleted?: number;
    habitsCompleted?: number;
    realWorldCompleted?: number;
    minutesPlayedAbsolute?: number;
  },
  dateKey = getLocalDateKey()
): DailyActivityLog[] {
  const next = [...logs];
  const idx = next.findIndex((l) => l.dateKey === dateKey);
  const current: DailyActivityLog =
    idx >= 0
      ? next[idx]
      : {
          dateKey,
          minutesPlayed: 0,
          missionsCompleted: 0,
          adabCompleted: 0,
          habitsCompleted: 0,
          realWorldCompleted: 0,
        };

  const updated: DailyActivityLog = {
    dateKey,
    minutesPlayed:
      delta.minutesPlayedAbsolute !== undefined
        ? Math.max(current.minutesPlayed, delta.minutesPlayedAbsolute)
        : current.minutesPlayed,
    missionsCompleted: current.missionsCompleted + (delta.missionsCompleted || 0),
    adabCompleted: current.adabCompleted + (delta.adabCompleted || 0),
    habitsCompleted: current.habitsCompleted + (delta.habitsCompleted || 0),
    realWorldCompleted: current.realWorldCompleted + (delta.realWorldCompleted || 0),
  };

  if (idx >= 0) {
    next[idx] = updated;
  } else {
    next.push(updated);
  }
  return next.slice(-30);
}

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [overlay, setOverlay] = useState<ActiveOverlay>({ type: 'none' });
  const [nearby, setNearby] = useState<InteractableInfo | null>(null);
  const [zoneName, setZoneName] = useState('Halaman Rumah');
  const [toast, setToast] = useState<string | null>(null);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window
      : false
  );
  const [webglSupported] = useState<boolean>(() => checkWebGLSupport());
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !checkWebGLSupport());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = () => setIsTouchDevice(mq.matches || 'ontouchstart' in window);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const saveRef = useRef(save);
  saveRef.current = save;
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;

  const isGameLocked =
    save.onboarded &&
    typeof save.timeControl.lockedUntilTs === 'number' &&
    save.timeControl.lockedUntilTs > nowTs;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  // Sinkronkan pengaturan Kurangi Animasi (Reduced Motion) ke DOM
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', Boolean(save.parent.reducedMotion));
  }, [save.parent.reducedMotion]);

  // Persist save ke localStorage & sinkronkan ke Phaser
  useEffect(() => {
    persistSaveData(save);
    if (save.onboarded) {
      gameBus.emit('sync-save', save);
    }
  }, [save]);

  // Jeda gerak 3D saat ada modal terbuka atau game terkunci; hapus fokus dialog saat ditutup
  useEffect(() => {
    const paused = overlay.type !== 'none' || isGameLocked;
    gameBus.emit('set-paused', paused);
    if (overlay.type === 'none') {
      gameBus.emit('dialog-focus', null);
    }
  }, [overlay.type, isGameLocked]);

  // Penghitung batas waktu harian, jadwal jam tidur, dan log menit mingguan
  useEffect(() => {
    if (!save.onboarded) return;

    const interval = window.setInterval(() => {
      const now = new Date();
      const ts = now.getTime();
      setNowTs(ts);

      const cur = saveRef.current;
      const curOverlay = overlayRef.current;
      const todayKey = getLocalDateKey(now);

      const lockedNow =
        typeof cur.timeControl.lockedUntilTs === 'number' && cur.timeControl.lockedUntilTs > ts;
      if (lockedNow || curOverlay.type === 'parent' || curOverlay.type === 'farewell') {
        return;
      }

      // Cek jam tidur malam otomatis
      if (
        cur.parent.bedtimeEnabled &&
        cur.timeControl.bedtimeOverrideDateKey !== todayKey &&
        isCurrentlyBedtime(now, cur.parent.bedtimeHour, cur.parent.wakeHour)
      ) {
        setOverlay({ type: 'farewell', reason: 'bedtime' });
        return;
      }

      setSave((prev) => {
        const sameDay = prev.timeControl.dateKey === todayKey;
        const nextSeconds = sameDay ? prev.timeControl.secondsPlayedToday + 1 : 1;
        const bonusMins = sameDay ? prev.timeControl.bonusMinutesToday : 0;
        const nextMinutes = Math.floor(nextSeconds / 60);

        const limitMins =
          prev.parent.dailyLimitMinutes > 0 ? prev.parent.dailyLimitMinutes + bonusMins : 0;

        if (limitMins > 0 && nextSeconds >= limitMins * 60) {
          setTimeout(() => {
            if (overlayRef.current.type !== 'farewell' && overlayRef.current.type !== 'parent') {
              setOverlay({ type: 'farewell', reason: 'time_limit' });
            }
          }, 0);
        }

        const shouldUpdateLog = !sameDay || nextSeconds % 60 === 0;
        return {
          ...prev,
          timeControl: {
            ...prev.timeControl,
            dateKey: todayKey,
            secondsPlayedToday: nextSeconds,
            bonusMinutesToday: bonusMins,
            lockedUntilTs: null,
            lockReason: null,
          },
          dailyLogs: shouldUpdateLog
            ? updateTodayDailyLog(
                prev.dailyLogs,
                { minutesPlayedAbsolute: nextMinutes },
                todayKey
              )
            : prev.dailyLogs,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [save.onboarded]);

  // Siklus hari otomatis: Pagi -> Siang -> Sore -> Malam (setiap 75 detik bermain aktif)
  useEffect(() => {
    if (!save.onboarded || overlay.type !== 'none' || isGameLocked) return;
    if (save.session.timeOfDay === 'malam') return;

    const timer = window.setInterval(() => {
      setSave((prev) => {
        const next = TIME_OF_DAY_META[prev.session.timeOfDay].next;
        if (!next) return prev;
        const nextSave: SaveData = {
          ...prev,
          session: { ...prev.session, timeOfDay: next },
        };
        if (next === 'malam') {
          playSfx('night', prev.parent.sfxEnabled);
          speakIndonesian(
            'Hari sudah malam! Yuk pulang ke rumah untuk gosok gigi, berdoa, dan tidur cepat.',
            { enabled: prev.parent.ttsEnabled, isTK: prev.parent.grade === 'TK' }
          );
          showToast('Hari sudah malam! Yuk pulang ke kamar untuk tidur cepat.');
        } else {
          showToast(`Waktu desa sekarang: ${TIME_OF_DAY_META[next].label}`);
        }
        return nextSave;
      });
    }, 75000);

    return () => window.clearInterval(timer);
  }, [save.onboarded, save.session.timeOfDay, overlay.type, showToast]);

  const advanceTimeOneStep = useCallback(
    (prev: SaveData): TimeOfDay => {
      const next = TIME_OF_DAY_META[prev.session.timeOfDay].next;
      if (!next) return prev.session.timeOfDay;
      if (next === 'malam') {
        setTimeout(() => {
          playSfx('night', prev.parent.sfxEnabled);
          showToast('Hari mulai malam! Yuk pulang ke rumah untuk gosok gigi, berdoa, dan tidur cepat.');
        }, 600);
      }
      return next;
    },
    [showToast]
  );

  /**
   * Menjadwalkan topik yang salah agar muncul lagi besok sebagai Misi Ulangan Kecil (pengulangan berjarak).
   */
  const scheduleSpacedRepetition = useCallback(
    (missionId: Exclude<MissionId, 'ulangan_harian'>, topicTag: string) => {
      setSave((prev) => {
        const dueDay = prev.session.dayNumber + 1;
        const existingIdx = prev.reviewQueue.findIndex(
          (item) => item.missionId === missionId && item.topicTag === topicTag
        );
        const nextQueue = [...prev.reviewQueue];
        if (existingIdx >= 0) {
          nextQueue[existingIdx] = {
            ...nextQueue[existingIdx],
            grade: prev.parent.grade,
            dueDay,
            intervalDays: 1,
            wrongCount: nextQueue[existingIdx].wrongCount + 1,
          };
        } else {
          const item: ReviewTopicItem = {
            id: `rv_${missionId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            missionId,
            topicTag,
            grade: prev.parent.grade,
            dueDay,
            intervalDays: 1,
            wrongCount: 1,
          };
          nextQueue.push(item);
        }
        return { ...prev, reviewQueue: nextQueue };
      });
    },
    []
  );

  const handleInteract = useCallback((info: InteractableInfo) => {
    const currentSave = saveRef.current;
    playSfx(
      info.kind === 'npc' || info.kind === 'friend' ? 'greet' : 'tap',
      currentSave.parent.sfxEnabled
    );

    // Fokuskan pandangan saling berhadapan antara Dendi dan NPC/objek di dunia 3D
    const activeItem = buildActiveInteractables3D(currentSave).find((it) => it.info.id === info.id);
    if (activeItem) {
      gameBus.emit('dialog-focus', { id: info.id, x: activeItem.x, z: activeItem.z });
    }

    if (info.kind === 'friend' && info.friendId) {
      setOverlay({ type: 'friend_visit', friendId: info.friendId });
      return;
    }

    if (info.kind === 'npc' && info.npcId) {
      const dialog = buildNpcDialog(info.npcId, currentSave);
      setOverlay({ type: 'dialog', dialog });
      return;
    }

    if (info.objectType === 'mainan_tk') {
      setOverlay({ type: 'tk' });
      return;
    }

    if (info.objectType === 'bola_raka') {
      setOverlay({ type: 'adab', adabId: 'pinjam_bola' });
      return;
    }

    if (info.objectType === 'meja_pasar') {
      setOverlay({ type: 'learning', mode: 'pasar_rupiah' });
      return;
    }

    if (info.objectType === 'keranjang_kebun') {
      setOverlay({ type: 'learning', mode: 'kebun_panen' });
      return;
    }

    if (info.objectType === 'rak_buku') {
      setOverlay({ type: 'learning', mode: 'perpustakaan_baca' });
      return;
    }

    // === INTERAKSI BARU TAHAP 3: 7 KEBIASAAN & 12+ SITUASI ADAB ===
    if (info.objectType === 'meja_makan') {
      const doneSarapan = currentSave.session.completedHabitsToday.includes('makan_sehat');
      const doneBantu = currentSave.session.completedAdabToday.includes('bantu_orangtua');
      if (!doneSarapan) {
        setOverlay({ type: 'habit', habit: 'makan_sehat' });
      } else if (!doneBantu) {
        setOverlay({ type: 'adab', adabId: 'bantu_orangtua' });
      } else {
        setOverlay({ type: 'habit', habit: 'makan_sehat' });
      }
      return;
    }

    if (info.objectType === 'bekal_sekolah') {
      setOverlay({ type: 'adab', adabId: 'berbagi_bekal' });
      return;
    }

    if (info.objectType === 'dompet_jatuh') {
      setOverlay({ type: 'adab', adabId: 'jujur_dompet' });
      return;
    }

    if (info.objectType === 'ayunan_taman') {
      setOverlay({ type: 'adab', adabId: 'bergantian_ayunan' });
      return;
    }

    if (info.objectType === 'tong_sampah') {
      setOverlay({ type: 'adab', adabId: 'buang_sampah' });
      return;
    }

    if (info.objectType === 'alat_olahraga') {
      setOverlay({ type: 'habit', habit: 'berolahraga' });
      return;
    }

    if (info.objectType === 'antrean_pasar') {
      setOverlay({ type: 'adab', adabId: 'antre_pasar' });
      return;
    }

    if (info.objectType === 'buku_jatuh') {
      setOverlay({ type: 'adab', adabId: 'minta_maaf' });
      return;
    }

    if (info.objectType === 'tempat_ibadah') {
      if (currentSave.parent.religion === 'nonaktif') {
        setOverlay({
          type: 'dialog',
          dialog: {
            speakerId: 'ayah',
            speakerName: currentSave.parent.fatherCall,
            expression: 'happy',
            text: `Ini Balai Tenang Desa Ceria, ${currentSave.character.nickname}. Aktivitas ibadah saat ini sedang dilewati sesuai pengaturan Orang Tua. Orang Tua dapat mengaktifkannya kapan saja di Mode Orang Tua.`,
            primaryAction: { label: 'Baik!', type: 'close' },
          },
        });
        return;
      }

      const relMeta = RELIGION_META[currentSave.parent.religion];
      const doneSopanIbadah = currentSave.session.completedAdabToday.includes('sopan_ibadah');
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ayah',
          speakerName: currentSave.parent.fatherCall,
          expression: 'happy',
          text: `Selamat datang di ${relMeta.placeName}, ${currentSave.character.nickname}! Di sini kita belajar datang dengan rapi, bersikap tenang, dan berdoa sesuai agama ${relMeta.label}.`,
          primaryAction: !doneSopanIbadah
            ? { label: 'Adab di Tempat Ibadah', type: 'start_adab_ibadah' }
            : { label: 'Berdoa dengan Tenang', type: 'start_habit_ibadah' },
          secondaryAction: !doneSopanIbadah
            ? { label: 'Berdoa dengan Tenang', type: 'start_habit_ibadah' }
            : { label: 'Latihan Adab Lagi', type: 'start_adab_ibadah' },
        },
      });
      return;
    }

    if (info.objectType === 'kasur') {
      if (currentSave.session.timeOfDay === 'malam') {
        setOverlay({ type: 'night' });
      } else if (!currentSave.session.completedHabitsToday.includes('bangun_pagi')) {
        setOverlay({ type: 'habit', habit: 'bangun_pagi' });
      } else {
        setOverlay({
          type: 'dialog',
          dialog: {
            speakerId: 'ibu',
            speakerName: currentSave.parent.motherCall,
            expression: 'happy',
            text: `Kasur ${currentSave.character.nickname} sudah rapi sekali pagi ini! Sekarang masih ${TIME_OF_DAY_META[currentSave.session.timeOfDay].label}, ayo bermain dan belajar dulu. Nanti saat malam tiba, kita gosok gigi dan tidur cepat di sini ya.`,
            primaryAction: { label: 'Rapikan Kasur Lagi', type: 'start_habit_bangun' },
            secondaryAction: { label: 'Siap!', type: 'close' },
          },
        });
      }
      return;
    }

    if (info.objectType === 'rak_buku_kamar') {
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ibu',
          speakerName: currentSave.parent.motherCall,
          expression: 'proud',
          text: `Wah, ini Rak Buku Kamar hadiah belajarmu, ${currentSave.character.nickname}! Kamu bisa membaca cerita seru langsung dari kamarmu kapan saja.`,
          primaryAction: { label: 'Baca Cerita Sekarang!', type: 'start_perpustakaan' },
          secondaryAction: { label: 'Nanti Dulu', type: 'close' },
        },
      });
      return;
    }

    if (info.objectType === 'kebun_sendiri') {
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ayah',
          speakerName: currentSave.parent.fatherCall,
          expression: 'proud',
          text: `Lihat kebun stroberi dan bunga pribadimu di halaman rumah, ${currentSave.character.nickname}! Tumbuh subur karena kamu rajin belajar dan berbuat baik.`,
          primaryAction: { label: 'Rawat & Hitung Panen!', type: 'start_kebun' },
          secondaryAction: { label: 'Asyik!', type: 'close' },
        },
      });
      return;
    }

    if (info.objectType === 'hewan_peliharaan') {
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ibu',
          speakerName: currentSave.parent.motherCall,
          expression: 'happy',
          text: `Meong~! Mochi si kucing manis senang sekali berjalan menemani ${currentSave.character.nickname} keliling Desa Ceria!`,
          primaryAction: { label: 'Elus Mochi', type: 'close' },
        },
      });
      return;
    }

    if (info.objectType === 'pohon_ilmu') {
      const lvl = Math.min(MAX_TREE_LEVEL, currentSave.trees.ilmuLevel);
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ayah',
          speakerName: currentSave.parent.fatherCall,
          expression: 'proud',
          text: `Ini Pohon Ilmu di halaman rumah kita! Sekarang tingkat ${lvl} dari ${MAX_TREE_LEVEL}. Setiap tingkat menambah daun, bunga, dan buah emas. Progresnya tidak pernah berkurang!`,
          primaryAction: { label: 'Keren!', type: 'close' },
        },
      });
      return;
    }

    if (info.objectType === 'pohon_kebaikan') {
      const lvl = Math.min(MAX_TREE_LEVEL, currentSave.trees.kebaikanLevel);
      setOverlay({
        type: 'dialog',
        dialog: {
          speakerId: 'ibu',
          speakerName: currentSave.parent.motherCall,
          expression: 'proud',
          text: `Ini Pohon Kebaikan milik ${currentSave.character.nickname}, sekarang tingkat ${lvl} dari ${MAX_TREE_LEVEL}! Setiap sikap santun dan 7 Kebiasaan Hebat membuat pohon ini makin rindang dan berbunga.`,
          primaryAction: { label: 'Asyik!', type: 'close' },
        },
      });
    }
  }, []);

  // Dengarkan event dari Phaser VillageScene
  useEffect(() => {
    if (!save.onboarded) return;

    const unsubs = [
      gameBus.on('scene-ready', () => {
        gameBus.emit('sync-save', saveRef.current);
      }),
      gameBus.on('nearby-interactable', (info) => {
        setNearby(info);
      }),
      gameBus.on('zone-changed', (zone) => {
        setZoneName(zone);
      }),
      gameBus.on('interact-triggered', (info) => {
        handleInteract(info);
      }),
      gameBus.on('doorway-salam-triggered', () => {
        if (!saveRef.current.session.completedAdabToday.includes('salam_rumah')) {
          setOverlay({ type: 'adab', adabId: 'salam_rumah' });
        }
      }),
      gameBus.on('zebra-adab-triggered', () => {
        if (!saveRef.current.session.completedAdabToday.includes('seberang_jalan')) {
          setOverlay({ type: 'adab', adabId: 'seberang_jalan' });
        }
      }),
    ];

    return () => unsubs.forEach((fn) => fn());
  }, [save.onboarded, handleInteract]);

  const handleCompleteOnboarding = (parent: ParentSettings, character: CharacterConfig) => {
    const initialEntries =
      save.progression.albumEntries.length > 0
        ? save.progression.albumEntries
        : [
            {
              id: `alb_welcome_${Date.now()}`,
              dayNumber: 1,
              category: 'tumbuh' as const,
              title: `Petualangan ${character.nickname} Dimulai!`,
              detail: 'Siap menjelajah Desa Ceria, belajar, dan berbuat baik setiap hari.',
              timestamp: Date.now(),
            },
          ];

    const unlockedOutfits: OutfitStyle[] = Array.from(
      new Set<OutfitStyle>([...save.progression.unlockedOutfits, character.outfitStyle])
    );

    const nextSave: SaveData = {
      ...save,
      onboarded: true,
      parent,
      character,
      progression: {
        ...save.progression,
        unlockedOutfits,
        albumEntries: initialEntries,
      },
    };
    setSave(nextSave);
    showToast(
      `Selamat datang di Desa Ceria 3D, ${character.nickname}! Pakai WASD/panah atau joystick untuk jalan, geser layar untuk kamera.`
    );
    speakIndonesian(
      `Selamat datang di Desa Ceria, ${character.nickname}! Ayo jelajahi desa bersama Dendi!`,
      { enabled: parent.ttsEnabled, isTK: parent.grade === 'TK' }
    );
  };

  const handleSelectOutfit = (style: OutfitStyle) => {
    setSave((prev) => {
      if (!prev.progression.unlockedOutfits.includes(style)) return prev;
      const nextChar: CharacterConfig = { ...prev.character, outfitStyle: style };
      gameBus.emit('update-character', nextChar);
      return {
        ...prev,
        character: nextChar,
      };
    });
    showToast(`Keren! Sekarang kamu memakai ${OUTFIT_META[style].label}!`);
  };

  const handleToggleBike = (forceRide?: boolean) => {
    setSave((prev) => {
      if (!prev.progression.unlockedRewards.includes('sepeda')) return prev;
      const nextRiding = forceRide !== undefined ? forceRide : !prev.progression.ridingBike;
      playSfx('tap', prev.parent.sfxEnabled);
      showToast(
        nextRiding
          ? 'Asyik! Sekarang kamu mengayuh sepeda lebih cepat keliling desa!'
          : 'Sepeda diparkir rapi. Kamu kembali berjalan santai.'
      );
      return {
        ...prev,
        progression: {
          ...prev.progression,
          ridingBike: nextRiding,
        },
      };
    });
  };

  const handleMissionComplete = (
    missionId: MissionId,
    correctCount: number,
    wrongTopics: WrongTopicRecord[] = [],
    masteredReviewIds: string[] = []
  ) => {
    const prev = saveRef.current;
    const alreadyDoneToday = prev.session.completedMissionsToday.includes(missionId);
    const nextCompleted = alreadyDoneToday
      ? prev.session.completedMissionsToday
      : [...prev.session.completedMissionsToday, missionId];
    const nextTime = advanceTimeOneStep(prev);

    let nextQueue = [...prev.reviewQueue];
    if (masteredReviewIds.length > 0) {
      nextQueue = nextQueue.filter((item) => !masteredReviewIds.includes(item.id));
    }

    for (const wt of wrongTopics) {
      const dueDay = prev.session.dayNumber + 1;
      const idx = nextQueue.findIndex(
        (r) => r.missionId === wt.missionId && r.topicTag === wt.topicTag
      );
      if (idx >= 0) {
        nextQueue[idx] = {
          ...nextQueue[idx],
          grade: prev.parent.grade,
          dueDay,
          intervalDays: 1,
          wrongCount: nextQueue[idx].wrongCount + 1,
        };
      } else {
        nextQueue.push({
          id: `rv_${wt.missionId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          missionId: wt.missionId,
          topicTag: wt.topicTag,
          grade: prev.parent.grade,
          dueDay,
          intervalDays: 1,
          wrongCount: 1,
        });
      }
    }

    const nextIlmuLevel = Math.min(MAX_TREE_LEVEL, prev.trees.ilmuLevel + 1);
    const candidateSave: SaveData = {
      ...prev,
      trees: {
        ...prev.trees,
        ilmuLevel: nextIlmuLevel,
        ilmuPoints: prev.trees.ilmuPoints + correctCount,
      },
      session: {
        ...prev.session,
        timeOfDay: nextTime,
        completedMissionsToday: nextCompleted,
        completedHabitsToday: appendUniqueHabit(
          prev.session.completedHabitsToday,
          'gemar_belajar'
        ),
        mathCorrectTotal:
          missionId === 'math_kelereng' || missionId === 'pasar_rupiah'
            ? prev.session.mathCorrectTotal + correctCount
            : prev.session.mathCorrectTotal,
        tkCorrectTotal:
          missionId === 'tk_warna_bentuk'
            ? prev.session.tkCorrectTotal + correctCount
            : prev.session.tkCorrectTotal,
      },
      reviewQueue: nextQueue,
    };

    const evalRes = evaluateProgression(candidateSave, {
      dayNumber: prev.session.dayNumber,
      category: 'akademik',
      title: MISSION_TITLES[missionId],
      detail: `Menyelesaikan ${correctCount} tantangan belajar · Pohon Ilmu Lv.${nextIlmuLevel}/${MAX_TREE_LEVEL}.`,
    });

    setSave({
      ...candidateSave,
      progression: evalRes.nextProgression,
      dailyLogs: updateTodayDailyLog(prev.dailyLogs, { missionsCompleted: 1 }),
    });

    playSfx('success', prev.parent.sfxEnabled);
    gameBus.emit('tree-grow-effect', 'ilmu');

    if (evalRes.newlyUnlockedStage || evalRes.newlyUnlockedRewards.length > 0) {
      setOverlay({
        type: 'celebration',
        stage: evalRes.newlyUnlockedStage,
        rewards: evalRes.newlyUnlockedRewards,
      });
    } else {
      setOverlay({ type: 'none' });
      showToast(`Pohon Ilmu tingkat ${nextIlmuLevel}/${MAX_TREE_LEVEL}! Kebiasaan Gemar Belajar tercapai!`);
    }
  };

  const handleAdabComplete = (adabId: AdabId, attempts: number) => {
    const prev = saveRef.current;
    const alreadyDone = prev.session.completedAdabToday.includes(adabId);
    const nextCompleted = alreadyDone
      ? prev.session.completedAdabToday
      : [...prev.session.completedAdabToday, adabId];
    const nextTime = advanceTimeOneStep(prev);

    let nextHabits = appendUniqueHabit(prev.session.completedHabitsToday, 'bermasyarakat');
    if (adabId === 'sopan_ibadah' && prev.parent.religion !== 'nonaktif') {
      nextHabits = appendUniqueHabit(nextHabits, 'beribadah');
    }

    const nextKebaikanLevel = Math.min(MAX_TREE_LEVEL, prev.trees.kebaikanLevel + 1);
    const candidateSave: SaveData = {
      ...prev,
      trees: {
        ...prev.trees,
        kebaikanLevel: nextKebaikanLevel,
        kebaikanPoints: prev.trees.kebaikanPoints + 1,
      },
      session: {
        ...prev.session,
        timeOfDay: nextTime,
        completedAdabToday: nextCompleted,
        completedHabitsToday: nextHabits,
        greetedHomeToday: adabId === 'salam_rumah' ? true : prev.session.greetedHomeToday,
        adabTryCounts: {
          ...prev.session.adabTryCounts,
          [adabId]: (prev.session.adabTryCounts[adabId] || 0) + attempts,
        },
      },
    };

    const scenario = getAdabScenario(adabId, prev);
    const evalRes = evaluateProgression(candidateSave, {
      dayNumber: prev.session.dayNumber,
      category: 'kebaikan',
      title: `Sikap Santun: ${scenario.title}`,
      detail: `${scenario.adabPrinciple} di ${scenario.location} · Pohon Kebaikan Lv.${nextKebaikanLevel}/${MAX_TREE_LEVEL}.`,
    });

    setSave({
      ...candidateSave,
      progression: evalRes.nextProgression,
      dailyLogs: updateTodayDailyLog(prev.dailyLogs, { adabCompleted: 1 }),
    });

    gameBus.emit('tree-grow-effect', 'kebaikan');

    if (evalRes.newlyUnlockedStage || evalRes.newlyUnlockedRewards.length > 0) {
      setOverlay({
        type: 'celebration',
        stage: evalRes.newlyUnlockedStage,
        rewards: evalRes.newlyUnlockedRewards,
      });
    } else {
      setOverlay({ type: 'none' });
      showToast(`Pohon Kebaikan tingkat ${nextKebaikanLevel}/${MAX_TREE_LEVEL} di halaman rumah!`);
    }
  };

  const handleHabitComplete = (habitId: HabitId) => {
    const prev = saveRef.current;
    const nextKebaikanLevel = Math.min(MAX_TREE_LEVEL, prev.trees.kebaikanLevel + 1);
    const candidateSave: SaveData = {
      ...prev,
      trees: {
        ...prev.trees,
        kebaikanLevel: nextKebaikanLevel,
        kebaikanPoints: prev.trees.kebaikanPoints + 1,
      },
      session: {
        ...prev.session,
        completedHabitsToday: appendUniqueHabit(prev.session.completedHabitsToday, habitId),
      },
    };

    const evalRes = evaluateProgression(candidateSave, {
      dayNumber: prev.session.dayNumber,
      category: 'kebaikan',
      title: `Kebiasaan Hebat: ${HABIT_META[habitId].shortLabel}`,
      detail: `${HABIT_META[habitId].title} dijalankan dengan ceria · Pohon Kebaikan Lv.${nextKebaikanLevel}/${MAX_TREE_LEVEL}.`,
    });

    setSave({
      ...candidateSave,
      progression: evalRes.nextProgression,
      dailyLogs: updateTodayDailyLog(prev.dailyLogs, { habitsCompleted: 1 }),
    });

    playSfx('success', prev.parent.sfxEnabled);
    gameBus.emit('tree-grow-effect', 'kebaikan');

    if (evalRes.newlyUnlockedStage || evalRes.newlyUnlockedRewards.length > 0) {
      setOverlay({
        type: 'celebration',
        stage: evalRes.newlyUnlockedStage,
        rewards: evalRes.newlyUnlockedRewards,
      });
    } else {
      setOverlay({ type: 'none' });
      showToast(`Kebiasaan Anak Indonesia Hebat selesai! Pohon Kebaikan Lv.${nextKebaikanLevel}/${MAX_TREE_LEVEL}!`);
    }
  };

  // === HANDLER TAHAP 5: MISI DUNIA NYATA & KONTROL WAKTU ===
  const handleAddRealWorldMission = (
    mission: Omit<RealWorldMission, 'id' | 'createdAt' | 'dayAssigned'>
  ) => {
    setSave((prev) => ({
      ...prev,
      realWorldMissions: [
        {
          ...mission,
          id: `rwm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          createdAt: Date.now(),
          dayAssigned: prev.session.dayNumber,
        },
        ...prev.realWorldMissions,
      ],
    }));
    showToast(`Misi Dunia Nyata "${mission.title}" ditambahkan untuk ${saveRef.current.character.nickname}!`);
  };

  const handleConfirmRealWorldMission = (missionId: string) => {
    const prev = saveRef.current;
    const target = prev.realWorldMissions.find((m) => m.id === missionId);
    if (!target || target.completedAt) return;

    const growIlmu = target.rewardTree === 'ilmu';
    const nextIlmuLevel = growIlmu
      ? Math.min(MAX_TREE_LEVEL, prev.trees.ilmuLevel + 1)
      : prev.trees.ilmuLevel;
    const nextKebaikanLevel = !growIlmu
      ? Math.min(MAX_TREE_LEVEL, prev.trees.kebaikanLevel + 1)
      : prev.trees.kebaikanLevel;

    const candidateSave: SaveData = {
      ...prev,
      trees: {
        ...prev.trees,
        ilmuLevel: nextIlmuLevel,
        ilmuPoints: prev.trees.ilmuPoints + (growIlmu ? 1 : 0),
        kebaikanLevel: nextKebaikanLevel,
        kebaikanPoints: prev.trees.kebaikanPoints + (!growIlmu ? 1 : 0),
      },
      realWorldMissions: prev.realWorldMissions.map((m) =>
        m.id === missionId ? { ...m, completedAt: Date.now() } : m
      ),
      dailyLogs: updateTodayDailyLog(prev.dailyLogs, { realWorldCompleted: 1 }),
    };

    const evalRes = evaluateProgression(candidateSave, {
      dayNumber: prev.session.dayNumber,
      category: growIlmu ? 'akademik' : 'kebaikan',
      title: `Misi Dunia Nyata: ${target.title}`,
      detail: `Dikonfirmasi selesai bersama ${prev.parent.fatherCall}/${prev.parent.motherCall}!`,
    });

    setSave({
      ...candidateSave,
      progression: evalRes.nextProgression,
    });
    gameBus.emit('tree-grow-effect', growIlmu ? 'ilmu' : 'kebaikan');
    showToast(`Misi Dunia Nyata selesai! Pohon ${growIlmu ? 'Ilmu' : 'Kebaikan'} tumbuh +1!`);
  };

  const handleRemoveRealWorldMission = (missionId: string) => {
    setSave((prev) => ({
      ...prev,
      realWorldMissions: prev.realWorldMissions.filter((m) => m.id !== missionId),
    }));
  };

  const handleAddBonusMinutes = (minutes: number) => {
    const todayKey = getLocalDateKey();
    setSave((prev) => ({
      ...prev,
      timeControl: {
        ...prev.timeControl,
        dateKey: todayKey,
        bonusMinutesToday: prev.timeControl.bonusMinutesToday + minutes,
        lockedUntilTs: null,
        lockReason: null,
        bedtimeOverrideDateKey: todayKey,
      },
    }));
    showToast(`Waktu bermain ditambah +${minutes} menit hari ini!`);
  };

  const handleUnlockToday = () => {
    const todayKey = getLocalDateKey();
    setSave((prev) => ({
      ...prev,
      timeControl: {
        ...prev.timeControl,
        dateKey: todayKey,
        secondsPlayedToday: 0,
        lockedUntilTs: null,
        lockReason: null,
        bedtimeOverrideDateKey: todayKey,
      },
    }));
    showToast('Desa Ceria dibuka kembali untuk hari ini.');
  };

  const handleFinishFarewellLock = (reason: 'time_limit' | 'bedtime') => {
    const prev = saveRef.current;
    const lockedUntilTs = computeNextUnlockTimestamp(prev.parent.wakeHour, reason);
    setSave((curr) => ({
      ...curr,
      session: {
        ...curr.session,
        timeOfDay: 'malam',
        sleptToday: true,
        completedHabitsToday: appendUniqueHabit(curr.session.completedHabitsToday, 'tidur_cepat'),
      },
      timeControl: {
        ...curr.timeControl,
        lockedUntilTs,
        lockReason: reason,
      },
    }));
    setNowTs(Date.now());
    setOverlay({ type: 'none' });
  };

  // === HANDLER TAHAP 6: PERTEMANAN AMAN (KODE UNDANGAN, 2 ORANG TUA, BLOKIR/LAPOR) ===
  const pushParentNotif = (
    list: ParentNotification[],
    notif: Omit<ParentNotification, 'id' | 'timestamp' | 'read'>
  ): ParentNotification[] => [
    {
      ...notif,
      id: `pn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      read: false,
    },
    ...list,
  ].slice(0, 40);

  const handleAddFriendInvite = (inviteCodeId: string, profile: MinimalChildProfile) => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        friends: [
          {
            id: `fr_${inviteCodeId}_${Date.now().toString(36)}`,
            inviteCodeId,
            profile,
            status: 'menunggu_persetujuan_saya',
            myParentApproved: false,
            friendParentApproved: false,
            greetings: [],
            addedAt: Date.now(),
          },
          ...prev.social.friends,
        ],
        parentNotifications: pushParentNotif(prev.social.parentNotifications, {
          type: 'friend_request',
          title: `Permintaan Teman: ${profile.nickname}`,
          detail: `Kode undangan ${profile.nickname} diterima. Setujui pertemanan lalu tunggu persetujuan orang tua teman agar aktif di Taman Desa.`,
        }),
      },
    }));
    showToast(`Undangan ${profile.nickname} ditambahkan! Menunggu persetujuan kedua Orang Tua.`);
  };

  const handleApproveFriendMySide = (friendId: string) => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        friends: prev.social.friends.map((f) => {
          if (f.id !== friendId) return f;
          const bothApproved = true && f.friendParentApproved;
          return {
            ...f,
            myParentApproved: true,
            status: bothApproved ? 'aktif' : 'menunggu_orang_tua_teman',
          };
        }),
      },
    }));
    showToast('Persetujuan Anda tersimpan! Sekarang menunggu persetujuan Orang Tua teman.');
  };

  const handleApproveFriendOtherSide = (friendId: string) => {
    setSave((prev) => {
      const target = prev.social.friends.find((f) => f.id === friendId);
      if (!target) return prev;
      return {
        ...prev,
        social: {
          ...prev.social,
          friends: prev.social.friends.map((f) => {
            if (f.id !== friendId) return f;
            const bothApproved = f.myParentApproved && true;
            return {
              ...f,
              friendParentApproved: true,
              status: bothApproved ? 'aktif' : f.status,
            };
          }),
          parentNotifications: pushParentNotif(prev.social.parentNotifications, {
            type: 'friend_approved',
            title: `Pertemanan Aktif: ${target.profile.nickname}`,
            detail: `Kedua orang tua telah menyetujui. ${target.profile.nickname} kini bisa berkunjung secara asinkron di Taman Desa Ceria.`,
          }),
        },
      };
    });
    showToast('Hore! Kedua Orang Tua setuju. Teman kini berkunjung di Taman Desa!');
  };

  const handleSendFriendGreeting = (friendId: string, greetingId: string, stickerId: string) => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        friends: prev.social.friends.map((f) =>
          f.id === friendId
            ? {
                ...f,
                greetings: [
                  {
                    id: `gr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                    from: 'me' as const,
                    greetingId,
                    stickerId,
                    timestamp: Date.now(),
                  },
                  ...f.greetings,
                ].slice(0, 12),
              }
            : f
        ),
      },
    }));
  };

  const handleBlockFriend = (friendId: string) => {
    setSave((prev) => {
      const target = prev.social.friends.find((f) => f.id === friendId);
      if (!target) return prev;
      return {
        ...prev,
        social: {
          ...prev.social,
          friends: prev.social.friends.map((f) =>
            f.id === friendId ? { ...f, status: 'diblokir', blockedAt: Date.now() } : f
          ),
          parentNotifications: pushParentNotif(prev.social.parentNotifications, {
            type: 'friend_blocked',
            title: `Teman Diblokir: ${target.profile.nickname}`,
            detail: `${prev.character.nickname} memblokir ${target.profile.nickname}. Karakter teman langsung dihapus dari Taman Desa.`,
          }),
        },
      };
    });
    setOverlay({ type: 'none' });
    showToast('Teman sudah diblokir dan Orang Tua langsung diberi notifikasi.');
  };

  const handleReportFriend = (friendId: string, reasonLabel: string, alsoBlock: boolean) => {
    setSave((prev) => {
      const target = prev.social.friends.find((f) => f.id === friendId);
      if (!target) return prev;
      return {
        ...prev,
        social: {
          ...prev.social,
          friends: prev.social.friends.map((f) =>
            f.id === friendId
              ? {
                  ...f,
                  reportedReason: reasonLabel,
                  status: alsoBlock ? 'diblokir' : f.status,
                  blockedAt: alsoBlock ? Date.now() : f.blockedAt,
                }
              : f
          ),
          parentNotifications: pushParentNotif(prev.social.parentNotifications, {
            type: 'friend_reported',
            title: `Laporan Keamanan: ${target.profile.nickname}`,
            detail: `Alasan: "${reasonLabel}".${alsoBlock ? ' Teman juga langsung diblokir.' : ''}`,
          }),
        },
      };
    });
    setOverlay({ type: 'none' });
    showToast('Laporan keamanan sudah dikirim ke notifikasi Mode Orang Tua.');
  };

  const handleUnblockFriend = (friendId: string) => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        friends: prev.social.friends.map((f) => {
          if (f.id !== friendId) return f;
          const nextStatus =
            f.myParentApproved && f.friendParentApproved
              ? 'aktif'
              : f.myParentApproved
                ? 'menunggu_orang_tua_teman'
                : 'menunggu_persetujuan_saya';
          return { ...f, status: nextStatus, blockedAt: undefined };
        }),
      },
    }));
  };

  const handleRemoveFriend = (friendId: string) => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        friends: prev.social.friends.filter((f) => f.id !== friendId),
      },
    }));
  };

  const handleMarkNotificationsRead = () => {
    setSave((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        parentNotifications: prev.social.parentNotifications.map((n) => ({ ...n, read: true })),
      },
    }));
  };

  const handleFinishSleep = () => {
    setSave((prev) => {
      let nextHabits = appendUniqueHabit(prev.session.completedHabitsToday, 'tidur_cepat');
      if (prev.parent.religion !== 'nonaktif') {
        nextHabits = appendUniqueHabit(nextHabits, 'beribadah');
      }
      return {
        ...prev,
        session: {
          ...prev.session,
          sleptToday: true,
          completedHabitsToday: nextHabits,
        },
      };
    });
    setOverlay({ type: 'summary' });
  };

  const handleStartNewDay = () => {
    const nextDay = save.session.dayNumber + 1;
    const dueTomorrow = save.reviewQueue.filter((r) => r.dueDay <= nextDay);

    setSave((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        dayNumber: nextDay,
        timeOfDay: 'pagi',
        completedMissionsToday: [],
        completedAdabToday: [],
        completedHabitsToday: [],
        greetedHomeToday: false,
        sleptToday: false,
      },
    }));
    setOverlay({ type: 'none' });
    gameBus.emit('set-time-of-day', 'pagi');
    gameBus.emit('walk-to-location', 'halaman');

    if (dueTomorrow.length > 0) {
      showToast(
        `Selamat pagi Hari ke-${nextDay}! Ada ${dueTomorrow.length} Misi Ulangan Kecil dari kemarin.`
      );
    } else {
      showToast(`Selamat pagi! Hari ke-${nextDay} di Desa Ceria dimulai!`);
    }
  };

  if (!save.onboarded) {
    return (
      <>
        <OnboardingFlow
          initialParent={save.parent}
          initialCharacter={save.character}
          onComplete={handleCompleteOnboarding}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Layar terkunci tenang saat batas waktu habis atau sedang jam tidur
  if (isGameLocked) {
    return (
      <>
        <GameLockedScreen
          save={save}
          onOpenParentGate={() => setOverlay({ type: 'parent' })}
        />
        {overlay.type === 'parent' && (
          <ParentModeModal
            save={save}
            isLocked
            onUpdateParent={(nextParent) => {
              setSave((prev) => ({ ...prev, parent: nextParent }));
              showToast('Pengaturan Orang Tua diperbarui!');
            }}
            onSetTimeOfDay={(time) => {
              setSave((prev) => ({
                ...prev,
                session: { ...prev.session, timeOfDay: time },
              }));
              gameBus.emit('set-time-of-day', time);
            }}
            onAddRealWorldMission={handleAddRealWorldMission}
            onConfirmRealWorldMission={handleConfirmRealWorldMission}
            onRemoveRealWorldMission={handleRemoveRealWorldMission}
            onAddBonusMinutes={(mins) => {
              handleAddBonusMinutes(mins);
              setOverlay({ type: 'none' });
            }}
            onUnlockToday={() => {
              handleUnlockToday();
              setOverlay({ type: 'none' });
            }}
            onTestTimeLimit={(reason) => setOverlay({ type: 'farewell', reason })}
            onAddFriendInvite={handleAddFriendInvite}
            onApproveFriendMySide={handleApproveFriendMySide}
            onApproveFriendOtherSide={handleApproveFriendOtherSide}
            onUnblockFriend={handleUnblockFriend}
            onRemoveFriend={handleRemoveFriend}
            onMarkNotificationsRead={handleMarkNotificationsRead}
            onResetAll={() => {
              stopSpeaking();
              clearSaveData();
              setOverlay({ type: 'none' });
              setSave(createDefaultSave());
            }}
            onClose={() => setOverlay({ type: 'none' })}
          />
        )}
        <OfflineIndicator />
      </>
    );
  }

  const dueReviews = save.reviewQueue.filter((r) => r.dueDay <= save.session.dayNumber);
  const is2DMode = webglFailed || Boolean(save.parent.lowPower2D);

  const handleWebGLFallback = (reason?: string) => {
    if (reason === 'Mode Hemat (2D) dipilih pengguna') {
      setSave((prev) => ({ ...prev, parent: { ...prev.parent, lowPower2D: true } }));
      showToast('Mode Hemat (2D) aktif! Desa Ceria berjalan ringan.');
      return;
    }
    setWebglFailed(true);
    showToast('WebGL tidak tersedia — beralih otomatis ke Mode Hemat (2D).');
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#7CCBFF] select-none">
      {/* Dunia Game 3D (utama) atau Mode Hemat 2D Phaser (cadangan jika WebGL gagal / dipilih) */}
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-[#FFF9EE] text-[#4A2C1D] font-display text-2xl px-4 text-center">
            {is2DMode ? 'Menyiapkan Desa Ceria (Mode Hemat 2D)...' : 'Menyiapkan Desa Ceria 3D...'}
          </div>
        }
      >
        {is2DMode ? (
          <GameCanvas initialSave={save} />
        ) : (
          <GameWorld3D initialSave={save} onWebGLFallback={handleWebGLFallback} />
        )}
      </Suspense>

      {/* HUD Anak */}
      <GameHUD
        save={save}
        zoneName={zoneName}
        nearby={overlay.type === 'none' ? nearby : null}
        isModalOpen={overlay.type !== 'none'}
        is2DMode={is2DMode}
        webglSupported={webglSupported}
        onToggleMute={() => {
          stopSpeaking();
          setSave((prev) => {
            const currentlyMuted = !prev.parent.sfxEnabled && !prev.parent.ttsEnabled;
            const nextAudio = currentlyMuted;
            if (nextAudio) {
              playSfx('tap', true);
            }
            showToast(nextAudio ? 'Suara langkah, sapaan & dialog dinyalakan' : 'Semua suara dibisukan');
            return {
              ...prev,
              parent: { ...prev.parent, sfxEnabled: nextAudio, ttsEnabled: nextAudio },
            };
          });
        }}
        onChangeGraphicsQuality={(quality: GraphicsQuality) => {
          setSave((prev) => ({
            ...prev,
            parent: { ...prev.parent, graphicsQuality: quality },
          }));
          showToast(`Grafis 3D: ${GRAPHICS_PRESETS[quality].label} (${GRAPHICS_PRESETS[quality].shortDesc})`);
        }}
        onToggle2DMode={() => {
          setSave((prev) => {
            const next2D = !prev.parent.lowPower2D;
            if (!next2D && !webglSupported) {
              showToast('Perangkat ini tidak mendukung WebGL, tetap di Mode Hemat (2D).');
              return prev;
            }
            if (!next2D) {
              setWebglFailed(false);
            }
            showToast(next2D ? 'Mode Hemat (2D) diaktifkan' : 'Kembali ke Dunia 3D');
            return { ...prev, parent: { ...prev.parent, lowPower2D: next2D } };
          });
        }}
        onToggleJoystick={() => {
          setSave((prev) => {
            const nextMode = prev.parent.controlMode === 'joystick' ? 'tap' : 'joystick';
            playSfx('tap', prev.parent.sfxEnabled);
            showToast(
              nextMode === 'joystick'
                ? 'Joystick virtual aktif di kiri bawah'
                : 'Mode ketuk-untuk-jalan aktif'
            );
            return { ...prev, parent: { ...prev.parent, controlMode: nextMode } };
          });
        }}
        onOpenParentGate={() => {
          playSfx('tap', save.parent.sfxEnabled);
          setOverlay({ type: 'parent' });
        }}
        onInteract={handleInteract}
        onStartReview={() => setOverlay({ type: 'learning', mode: 'ulangan_harian' })}
        onStartHabit={(habit) => setOverlay({ type: 'habit', habit })}
        onOpenAlbum={() => setOverlay({ type: 'album' })}
        onToggleBike={() => handleToggleBike()}
      />

      {/* Joystick Virtual Kiri (otomatis aktif di HP/layar sentuh atau lewat tombol HUD, sembunyi saat dialog terbuka) */}
      {(isTouchDevice || save.parent.controlMode === 'joystick') && overlay.type === 'none' && (
        <VirtualJoystick />
      )}

      {/* Notifikasi Ramah — tidak menutupi joystick, tombol Sapa, maupun dialog di HP potret/lanskap */}
      {toast && overlay.type === 'none' && (
        <div className="fixed top-[5.4rem] sm:top-auto sm:bottom-6 [@media(max-height:480px)]:top-[4.3rem] left-1/2 -translate-x-1/2 z-20 pointer-events-none px-4 w-full max-w-md">
          <div className="storybook-card-sm rounded-2xl bg-[#FFFDF7] px-3.5 py-2.5 text-center text-xs sm:text-base font-extrabold text-[#4A2C1D]">
            {toast}
          </div>
        </div>
      )}

      {/* Modal Dialog NPC */}
      {overlay.type === 'dialog' && (
        <DialogModal
          dialog={overlay.dialog}
          save={save}
          onAction={(actionType) => {
            stopSpeaking();
            if (actionType === 'start_math') setOverlay({ type: 'math' });
            else if (actionType === 'start_tk') setOverlay({ type: 'tk' });
            else if (actionType === 'start_pasar')
              setOverlay({ type: 'learning', mode: 'pasar_rupiah' });
            else if (actionType === 'start_kebun')
              setOverlay({ type: 'learning', mode: 'kebun_panen' });
            else if (actionType === 'start_perpustakaan')
              setOverlay({ type: 'learning', mode: 'perpustakaan_baca' });
            else if (actionType === 'start_ulangan')
              setOverlay({ type: 'learning', mode: 'ulangan_harian' });
            else if (actionType === 'start_adab_salam')
              setOverlay({ type: 'adab', adabId: 'salam_rumah' });
            else if (actionType === 'start_adab_bola')
              setOverlay({ type: 'adab', adabId: 'pinjam_bola' });
            else if (actionType === 'start_adab_antre')
              setOverlay({ type: 'adab', adabId: 'antre_pasar' });
            else if (actionType === 'start_adab_berbagi')
              setOverlay({ type: 'adab', adabId: 'berbagi_bekal' });
            else if (actionType === 'start_adab_dompet')
              setOverlay({ type: 'adab', adabId: 'jujur_dompet' });
            else if (actionType === 'start_adab_sampah')
              setOverlay({ type: 'adab', adabId: 'buang_sampah' });
            else if (actionType === 'start_adab_lansia')
              setOverlay({ type: 'adab', adabId: 'hormati_lansia' });
            else if (actionType === 'start_adab_seberang')
              setOverlay({ type: 'adab', adabId: 'seberang_jalan' });
            else if (actionType === 'start_adab_jenguk')
              setOverlay({ type: 'adab', adabId: 'jenguk_teman' });
            else if (actionType === 'start_adab_ayunan')
              setOverlay({ type: 'adab', adabId: 'bergantian_ayunan' });
            else if (actionType === 'start_adab_bantu')
              setOverlay({ type: 'adab', adabId: 'bantu_orangtua' });
            else if (actionType === 'start_adab_ibadah')
              setOverlay({ type: 'adab', adabId: 'sopan_ibadah' });
            else if (actionType === 'start_adab_maaf')
              setOverlay({ type: 'adab', adabId: 'minta_maaf' });
            else if (actionType === 'start_habit_bangun')
              setOverlay({ type: 'habit', habit: 'bangun_pagi' });
            else if (actionType === 'start_habit_sarapan')
              setOverlay({ type: 'habit', habit: 'makan_sehat' });
            else if (actionType === 'start_habit_olahraga')
              setOverlay({ type: 'habit', habit: 'berolahraga' });
            else if (actionType === 'start_habit_ibadah')
              setOverlay({ type: 'habit', habit: 'beribadah' });
            else if (actionType === 'start_sleep') setOverlay({ type: 'night' });
            else setOverlay({ type: 'none' });
          }}
        />
      )}

      {/* Misi Belajar Matematika Fase A (Kelereng <= 20) — Tahap 1 + Tutor AI */}
      {overlay.type === 'math' && (
        <MathMissionModal
          save={save}
          onTopicMistake={(topic) => scheduleSpacedRepetition('math_kelereng', topic)}
          onComplete={(correctCount) => handleMissionComplete('math_kelereng', correctCount)}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Misi Belajar TK (Warna & Bentuk di Rumah) — Tahap 1 + Tutor AI */}
      {overlay.type === 'tk' && (
        <TKMissionModal
          save={save}
          onTopicMistake={(topic) => scheduleSpacedRepetition('tk_warna_bentuk', topic)}
          onComplete={(correctCount) => handleMissionComplete('tk_warna_bentuk', correctCount)}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Misi Belajar Tahap 2: Pasar, Kebun, Perpustakaan & Ulangan Kecil Berjarak */}
      {overlay.type === 'learning' && (
        <LearningMissionModal
          mode={overlay.mode}
          save={save}
          dueReviews={dueReviews}
          onComplete={(missionId, correctCount, wrongTopics, masteredIds) =>
            handleMissionComplete(missionId, correctCount, wrongTopics, masteredIds)
          }
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Situasi Adab Nyata (12–13 Situasi dari adabScenarios.json) */}
      {overlay.type === 'adab' && (
        <AdabModal
          adabId={overlay.adabId}
          save={save}
          onComplete={handleAdabComplete}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Mini-game Rutinitas 7 Kebiasaan Anak Indonesia Hebat */}
      {overlay.type === 'habit' && (
        <HabitMiniGameModal
          habit={overlay.habit}
          save={save}
          onComplete={handleHabitComplete}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Rutinitas Malam (Gosok Gigi -> Berdoa sesuai agama -> Tidur Cepat) */}
      {overlay.type === 'night' && (
        <NightRoutineModal
          save={save}
          onFinishSleep={handleFinishSleep}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Ringkasan Sesi Selesai */}
      {overlay.type === 'summary' && (
        <DaySummaryModal save={save} onStartNewDay={handleStartNewDay} />
      )}

      {/* Layar Album Tumbuhku (Tahap Tumbuh, Baju, Pohon 10 Tingkat, Hadiah & Linimasa) */}
      {overlay.type === 'album' && (
        <AlbumTumbuhkuModal
          save={save}
          onSelectOutfit={handleSelectOutfit}
          onToggleBike={() => handleToggleBike()}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Animasi Perayaan Tahap Tumbuh & Hadiah Terbuka */}
      {overlay.type === 'celebration' && (
        <GrowthCelebrationModal
          save={save}
          stage={overlay.stage}
          rewards={overlay.rewards}
          onEquipOutfit={(style) => {
            handleSelectOutfit(style);
            setOverlay({ type: 'none' });
          }}
          onStartRidingBike={() => {
            handleToggleBike(true);
            setOverlay({ type: 'none' });
          }}
          onOpenAlbum={() => setOverlay({ type: 'album' })}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      {/* Kunjungan Teman di Taman Desa (Tahap 6: Preset Sapaan, Stiker, Blokir & Lapor) */}
      {overlay.type === 'friend_visit' &&
        (() => {
          const activeFriend = save.social.friends.find(
            (f) => f.id === overlay.friendId && f.status === 'aktif'
          );
          if (!activeFriend) return null;
          return (
            <FriendVisitModal
              friend={activeFriend}
              save={save}
              onSendGreeting={handleSendFriendGreeting}
              onBlockFriend={handleBlockFriend}
              onReportFriend={handleReportFriend}
              onClose={() => setOverlay({ type: 'none' })}
            />
          );
        })()}

      {/* Alur Pamit & Tidur saat Batas Waktu Habis atau Jam Tidur Tiba */}
      {overlay.type === 'farewell' && (
        <TimeLimitFarewellModal
          save={save}
          reason={overlay.reason}
          onFinishFarewell={() => handleFinishFarewellLock(overlay.reason)}
        />
      )}

      {/* Mode Orang Tua (PIN 4 Digit — Dashboard 2D 5 Tab) */}
      {overlay.type === 'parent' && (
        <ParentModeModal
          save={save}
          isLocked={false}
          onUpdateParent={(nextParent) => {
            setSave((prev) => ({ ...prev, parent: nextParent }));
            showToast('Pengaturan Orang Tua diperbarui!');
          }}
          onSetTimeOfDay={(time) => {
            setSave((prev) => ({
              ...prev,
              session: { ...prev.session, timeOfDay: time },
            }));
            gameBus.emit('set-time-of-day', time);
            showToast(`Waktu desa diubah ke ${TIME_OF_DAY_META[time].label}`);
          }}
          onAddRealWorldMission={handleAddRealWorldMission}
          onConfirmRealWorldMission={handleConfirmRealWorldMission}
          onRemoveRealWorldMission={handleRemoveRealWorldMission}
          onAddBonusMinutes={handleAddBonusMinutes}
          onUnlockToday={handleUnlockToday}
          onTestTimeLimit={(reason) => setOverlay({ type: 'farewell', reason })}
          onAddFriendInvite={handleAddFriendInvite}
          onApproveFriendMySide={handleApproveFriendMySide}
          onApproveFriendOtherSide={handleApproveFriendOtherSide}
          onUnblockFriend={handleUnblockFriend}
          onRemoveFriend={handleRemoveFriend}
          onMarkNotificationsRead={handleMarkNotificationsRead}
          onResetAll={() => {
            stopSpeaking();
            clearSaveData();
            setOverlay({ type: 'none' });
            setSave(createDefaultSave());
          }}
          onClose={() => setOverlay({ type: 'none' })}
        />
      )}

      <OfflineIndicator />
    </main>
  );
}
