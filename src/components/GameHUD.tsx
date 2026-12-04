import React, { useEffect, useRef, useState } from 'react';
import {
  Bike,
  BookHeart,
  BookOpen,
  Check,
  Compass,
  Gamepad2,
  Heart,
  HeartHandshake,
  Home,
  Lock,
  Moon,
  RotateCcw,
  School,
  ShoppingBasket,
  Sparkles,
  Sprout,
  Sun,
  Sunrise,
  Sunset,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getAllAdabScenarios } from '../data/adabScenarios';
import { MAX_TREE_LEVEL } from '../data/progression';
import { gameBus } from '../game/eventBus';
import {
  GraphicsQuality,
  HABIT_META,
  HabitId,
  InteractableInfo,
  RELIGION_META,
  SaveData,
  TIME_OF_DAY_META,
} from '../types/game';
import { playSfx, speakIndonesian } from '../utils/speech';
import { GRAPHICS_ORDER, GRAPHICS_PRESETS } from '../world3d/graphicsConfig';
import { PLAYER_START_3D } from '../world3d/villageLayout';
import { ActiveHabitGame } from './HabitMiniGameModal';
import { VillageMiniMap3D } from './VillageMiniMap3D';

interface Props {
  save: SaveData;
  zoneName: string;
  nearby: InteractableInfo | null;
  isModalOpen: boolean;
  is2DMode: boolean;
  webglSupported: boolean;
  onToggleMute: () => void;
  onToggleJoystick: () => void;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
  onToggle2DMode: () => void;
  onOpenParentGate: () => void;
  onInteract: (info: InteractableInfo) => void;
  onStartReview: () => void;
  onStartHabit: (habit: ActiveHabitGame) => void;
  onOpenAlbum: () => void;
  onToggleBike: () => void;
}

const ALL_HABITS: HabitId[] = [
  'bangun_pagi',
  'beribadah',
  'berolahraga',
  'makan_sehat',
  'gemar_belajar',
  'bermasyarakat',
  'tidur_cepat',
];

export const GameHUD: React.FC<Props> = ({
  save,
  zoneName,
  nearby,
  isModalOpen,
  is2DMode,
  webglSupported,
  onToggleMute,
  onToggleJoystick,
  onChangeGraphicsQuality,
  onToggle2DMode,
  onOpenParentGate,
  onInteract,
  onStartReview,
  onStartHabit,
  onOpenAlbum,
  onToggleBike,
}) => {
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'peta' | 'kebiasaan' | 'adab'>('peta');
  const latestPosRef = useRef<{ x: number; z: number; yaw: number }>({
    x: PLAYER_START_3D[0],
    z: PLAYER_START_3D[2],
    yaw: 0,
  });
  const [playerPos3D, setPlayerPos3D] = useState<{ x: number; z: number; yaw: number }>(
    latestPosRef.current
  );

  useEffect(() => {
    const unsub = gameBus.on('player-pos-3d', (pos) => {
      latestPosRef.current = pos;
      if (showGuide) {
        setPlayerPos3D(pos);
      }
    });
    return unsub;
  }, [showGuide]);

  useEffect(() => {
    if (showGuide) {
      setPlayerPos3D(latestPosRef.current);
      gameBus.emit('set-paused', true);
    } else if (!isModalOpen) {
      gameBus.emit('set-paused', false);
    }
  }, [showGuide, isModalOpen]);

  const isMuted = !save.parent.sfxEnabled && !save.parent.ttsEnabled;
  const activeQuality: GraphicsQuality = save.parent.graphicsQuality ?? 'sedang';
  const hideHudControls = isModalOpen || showGuide;

  const isTK = save.parent.grade === 'TK';
  const timeMeta = TIME_OF_DAY_META[save.session.timeOfDay];
  const religionActive = save.parent.religion !== 'nonaktif';
  const relMeta = RELIGION_META[save.parent.religion];

  const doneMath = save.session.completedMissionsToday.includes('math_kelereng');
  const doneTk = save.session.completedMissionsToday.includes('tk_warna_bentuk');
  const donePasar = save.session.completedMissionsToday.includes('pasar_rupiah');
  const doneKebun = save.session.completedMissionsToday.includes('kebun_panen');
  const donePerpus = save.session.completedMissionsToday.includes('perpustakaan_baca');
  const doneSalam = save.session.completedAdabToday.includes('salam_rumah');
  const doneBola = save.session.completedAdabToday.includes('pinjam_bola');
  const dueReviews = save.reviewQueue.filter((r) => r.dueDay <= save.session.dayNumber);

  const activeHabits = ALL_HABITS.filter((h) => h !== 'beribadah' || religionActive);
  const habitsDoneCount = activeHabits.filter((h) =>
    save.session.completedHabitsToday.includes(h)
  ).length;
  const allAdabScenarios = getAllAdabScenarios(save);
  const adabDoneCount = allAdabScenarios.filter((s) =>
    save.session.completedAdabToday.includes(s.id)
  ).length;
  const unreadParentNotifs = save.social.parentNotifications.filter((n) => !n.read).length;

  const TimeIcon =
    save.session.timeOfDay === 'pagi'
      ? Sunrise
      : save.session.timeOfDay === 'siang'
        ? Sun
        : save.session.timeOfDay === 'sore'
          ? Sunset
          : Moon;

  const goToPlace = (
    place: 'rumah' | 'halaman' | 'sekolah' | 'taman' | 'pasar' | 'kebun' | 'perpustakaan' | 'ibadah',
    spoken: string
  ) => {
    playSfx('tap', save.parent.sfxEnabled);
    gameBus.emit('walk-to-location', place);
    setShowGuide(false);
    if (isTK) {
      speakIndonesian(spoken, { enabled: save.parent.ttsEnabled, isTK });
    }
  };

  return (
    <>
      {/* Bilah Atas Ringkas (disembunyikan saat dialog/modal terbuka agar tidak pernah menutupi dialog) */}
      {!hideHudControls && (
        <header className="fixed top-0 left-0 right-0 z-30 p-2 sm:p-3 [@media(max-height:480px)]:p-1.5 pointer-events-none">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
            {/* Info Hari, Waktu & Lokasi */}
            <div className="pointer-events-auto storybook-card-sm rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-3 min-w-0">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl border-2 border-[#4A2C1D] flex items-center justify-center shrink-0 ${
                  save.session.timeOfDay === 'malam'
                    ? 'bg-[#1E3A8A] text-[#FDE047]'
                    : save.session.timeOfDay === 'sore'
                      ? 'bg-[#F97316] text-white'
                      : 'bg-[#FBBF24] text-[#4A2C1D]'
                }`}
              >
                <TimeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-base font-extrabold text-[#4A2C1D] truncate leading-tight">
                  Hari {save.session.dayNumber} · {timeMeta.label}
                </div>
                <div className="text-[11px] sm:text-sm font-bold text-[#704934] truncate leading-tight">
                  {zoneName}
                  {is2DMode && <span className="ml-1 text-[#15803D]">· 2D</span>}
                  {save.parent.dailyLimitMinutes > 0 && (
                    <span className="ml-1 text-[#1D4ED8]">
                      ·{' '}
                      {Math.max(
                        0,
                        save.parent.dailyLimitMinutes +
                          save.timeControl.bonusMinutesToday -
                          Math.floor(save.timeControl.secondsPlayedToday / 60)
                      )}{' '}
                      mnt
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Progres 2 Pohon (Ilmu & Kebaikan) & 7 Kebiasaan (Tampil di tablet/desktop) */}
            <div className="hidden lg:flex pointer-events-auto storybook-card-sm rounded-2xl px-3.5 py-2 items-center gap-2.5 text-sm font-extrabold text-[#4A2C1D]">
              <div className="flex items-center gap-1">
                <Sprout className="w-5 h-5 text-[#16A34A]" />
                <span>
                  Ilmu {Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel)}/{MAX_TREE_LEVEL}
                </span>
              </div>
              <span className="text-[#C2A88B]">·</span>
              <div className="flex items-center gap-1">
                <Heart className="w-5 h-5 text-[#EA580C]" />
                <span>
                  Kebaikan {Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel)}/{MAX_TREE_LEVEL}
                </span>
              </div>
              <span className="text-[#C2A88B]">·</span>
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  setGuideTab('kebiasaan');
                  setShowGuide(true);
                }}
                className="flex items-center gap-1 text-[#1D4ED8] hover:underline"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  Kebiasaan {habitsDoneCount}/{activeHabits.length}
                </span>
              </button>
            </div>

            {/* Tombol Aksi HUD */}
            <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 shrink-0">
              {save.progression.unlockedRewards.includes('sepeda') && (
                <button
                  type="button"
                  onClick={onToggleBike}
                  aria-label={save.progression.ridingBike ? 'Turun dari sepeda' : 'Naik sepeda'}
                  className={`storybook-btn min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:px-3 rounded-2xl font-extrabold flex items-center justify-center gap-1.5 ${
                    save.progression.ridingBike
                      ? 'bg-[#22C55E] text-white'
                      : 'bg-[#FFEDD5] text-[#C2410C]'
                  }`}
                >
                  <Bike className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                  <span className="hidden md:inline whitespace-nowrap">
                    {save.progression.ridingBike ? 'Turun' : 'Sepeda'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onOpenAlbum();
                }}
                aria-label="Album Tumbuhku"
                className="storybook-btn min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:px-3.5 rounded-2xl bg-[#F97316] text-white font-extrabold flex items-center justify-center gap-1.5"
              >
                <BookHeart className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">Album</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  setShowGuide(true);
                }}
                aria-label="Panduan Desa, Peta, dan Pengaturan Grafis"
                className="storybook-btn min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:px-3.5 rounded-2xl bg-[#FBBF24] text-[#4A2C1D] font-extrabold flex items-center justify-center gap-1.5"
              >
                <Compass className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">Peta</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Nyalakan semua suara' : 'Bisukan semua suara'}
                title={isMuted ? 'Suara Bisu (Ketuk untuk nyalakan)' : 'Suara Aktif (Ketuk untuk bisu)'}
                className={`storybook-btn min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:min-w-[54px] rounded-2xl flex items-center justify-center ${
                  !isMuted ? 'bg-[#DBEAFE] text-[#1D4ED8]' : 'bg-[#FEE2E2] text-[#B91C1C]'
                }`}
              >
                {!isMuted ? (
                  <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleJoystick}
                aria-label={
                  save.parent.controlMode === 'joystick' ? 'Matikan joystick' : 'Nyalakan joystick'
                }
                className={`storybook-btn hidden sm:flex min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:min-w-[54px] rounded-2xl items-center justify-center ${
                  save.parent.controlMode === 'joystick'
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#FFFDF7] text-[#704934]'
                }`}
              >
                <Gamepad2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={onOpenParentGate}
                aria-label="Mode Orang Tua"
                className="relative storybook-btn min-h-[44px] min-w-[44px] sm:min-h-[54px] sm:px-3.5 rounded-2xl bg-[#FFFDF7] text-[#4A2C1D] font-extrabold flex items-center justify-center gap-1.5"
              >
                <Lock className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#D97706]" />
                <span className="hidden lg:inline whitespace-nowrap">Orang Tua</span>
                {unreadParentNotifs > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#DC2626] text-white border-2 border-[#4A2C1D] text-[11px] font-extrabold flex items-center justify-center">
                    {unreadParentNotifs}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Baris ringkas Ilmu, Kebaikan & Kebiasaan untuk layar HP/tablet kecil (< lg) */}
          <div className="flex lg:hidden mt-1.5 [@media(max-height:440px)]:mt-1 max-w-6xl mx-auto pointer-events-none">
            <div className="pointer-events-auto storybook-card-sm rounded-xl px-2.5 py-0.5 sm:py-1 flex items-center gap-2 text-[11px] sm:text-xs font-extrabold text-[#4A2C1D]">
              <span className="inline-flex items-center gap-1">
                <Sprout className="w-3.5 h-3.5 text-[#16A34A]" />
                Ilmu {Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel)}/{MAX_TREE_LEVEL}
              </span>
              <span className="text-[#C2A88B]">·</span>
              <span className="inline-flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-[#EA580C]" />
                Kebaikan {Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel)}/{MAX_TREE_LEVEL}
              </span>
              <span className="text-[#C2A88B]">·</span>
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  setGuideTab('kebiasaan');
                  setShowGuide(true);
                }}
                className="inline-flex items-center gap-1 text-[#1D4ED8]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Kebiasaan {habitsDoneCount}/{activeHabits.length}
              </button>
            </div>
          </div>

          {/* Pengingat Misi Ulangan Kecil (Pengulangan Berjarak dari Kemarin) */}
          {save.session.timeOfDay !== 'malam' && dueReviews.length > 0 && (
            <div className="max-w-md mx-auto mt-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onStartReview();
                }}
                className="storybook-btn w-full min-h-[44px] sm:min-h-[50px] px-3.5 rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] font-extrabold text-xs sm:text-base flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="truncate">
                  Ada {dueReviews.length} Misi Ulangan Kecil! Ketuk untuk coba
                </span>
              </button>
            </div>
          )}

          {/* Pengingat Lembut Saat Malam */}
          {save.session.timeOfDay === 'malam' && (
            <div className="max-w-md mx-auto mt-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() =>
                  goToPlace('rumah', 'Ayo pulang ke kamar untuk gosok gigi, berdoa, dan tidur cepat!')
                }
                className="storybook-btn w-full min-h-[46px] sm:min-h-[54px] px-3.5 rounded-2xl bg-[#1E3A8A] text-[#FEF9C3] font-extrabold text-xs sm:text-lg flex items-center justify-center gap-2"
              >
                <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-[#FDE047] shrink-0" />
                <span className="truncate">Sudah malam! Ketuk untuk pulang & tidur cepat</span>
              </button>
            </div>
          )}
        </header>
      )}

      {/* Tombol Interaksi Kontekstual Besar "Sapa" di Kanan Bawah (jarak < 2m / keyboard: E) */}
      {nearby && !hideHudControls && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 max-w-[calc(100vw-138px)] sm:max-w-none">
          <button
            type="button"
            onClick={() => onInteract(nearby)}
            className={`storybook-btn w-full min-h-[56px] sm:min-h-[66px] px-4 sm:px-6 rounded-3xl font-display text-lg sm:text-2xl flex items-center gap-2.5 sm:gap-3 ${
              nearby.badge === '!'
                ? 'bg-[#F97316] text-white'
                : 'bg-[#FBBF24] text-[#4A2C1D]'
            }`}
          >
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#FFFDF7] text-[#4A2C1D] border-2 border-[#4A2C1D] flex items-center justify-center font-display text-base sm:text-xl shrink-0">
              {nearby.badge}
            </span>
            <span className="truncate">
              {nearby.kind === 'npc'
                ? `Sapa ${nearby.label}`
                : nearby.kind === 'friend'
                  ? `Sapa ${nearby.label}`
                  : `Sapa · ${nearby.label}`}
            </span>
            <span className="hidden sm:inline-flex items-center justify-center min-w-[30px] h-[30px] px-1.5 rounded-lg bg-[#FFFDF7]/90 text-[#4A2C1D] border-2 border-[#4A2C1D] font-sans text-sm font-extrabold shrink-0">
              E
            </span>
          </button>
        </div>
      )}

      {/* Modal Panduan Peta, 7 Kebiasaan & 12+ Situasi Adab */}
      {showGuide && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-6 max-h-[88dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">
                Jelajah Desa Ceria
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center"
                aria-label="Tutup panduan"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* 3 Tab Navigasi */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setGuideTab('peta')}
                className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-sm sm:text-base ${
                  guideTab === 'peta' ? 'bg-[#FBBF24] text-[#4A2C1D]' : 'bg-[#FFFDF7] text-[#704934]'
                }`}
              >
                Peta & Misi
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('kebiasaan')}
                className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-sm sm:text-base ${
                  guideTab === 'kebiasaan'
                    ? 'bg-[#22C55E] text-white'
                    : 'bg-[#FFFDF7] text-[#704934]'
                }`}
              >
                7 Kebiasaan ({habitsDoneCount}/{activeHabits.length})
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('adab')}
                className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-sm sm:text-base ${
                  guideTab === 'adab'
                    ? 'bg-[#F97316] text-white'
                    : 'bg-[#FFFDF7] text-[#704934]'
                }`}
              >
                Adab ({adabDoneCount}/{allAdabScenarios.length})
              </button>
            </div>

            {/* === TAB 1: PETA & MISI BELAJAR === */}
            {guideTab === 'peta' && (
              <>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border-2 border-[#4A2C1D] bg-[#DCFCE7] p-3.5">
                    <div className="flex items-center gap-2 font-extrabold text-[#15803D]">
                      <Sprout className="w-5 h-5" />
                      <span>Pohon Ilmu</span>
                    </div>
                    <div className="font-display text-2xl text-[#4A2C1D] mt-1">
                      Tingkat {Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel)}/{MAX_TREE_LEVEL}
                    </div>
                  </div>
                  <div className="rounded-2xl border-2 border-[#4A2C1D] bg-[#FFEDD5] p-3.5">
                    <div className="flex items-center gap-2 font-extrabold text-[#C2410C]">
                      <Heart className="w-5 h-5" />
                      <span>Pohon Kebaikan</span>
                    </div>
                    <div className="font-display text-2xl text-[#4A2C1D] mt-1">
                      Tingkat {Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel)}/{MAX_TREE_LEVEL}
                    </div>
                  </div>
                </div>

                {/* Peta Dunia 3D dengan posisi langsung Dendi & pin misi */}
                {!is2DMode && (
                  <VillageMiniMap3D
                    save={save}
                    playerPos={playerPos3D}
                    onSelectDestination={() => setShowGuide(false)}
                  />
                )}

                {/* Pengaturan Grafis Cepat (Rendah / Sedang / Tinggi) & Mode Hemat (2D) */}
                <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-sm sm:text-base text-[#4A2C1D]">
                      Pengaturan Grafis
                    </span>
                    <button
                      type="button"
                      disabled={!webglSupported && is2DMode}
                      onClick={() => {
                        playSfx('tap', save.parent.sfxEnabled);
                        onToggle2DMode();
                      }}
                      className={`storybook-btn min-h-[38px] px-3 rounded-xl text-xs font-extrabold ${
                        is2DMode
                          ? 'bg-[#22C55E] text-white'
                          : 'bg-white text-[#4A2C1D]'
                      } disabled:opacity-70`}
                    >
                      {is2DMode
                        ? webglSupported
                          ? 'Mode Hemat (2D) · Kembali ke 3D'
                          : 'Mode Hemat (2D · WebGL Tidak Aktif)'
                        : 'Aktifkan Mode Hemat (2D)'}
                    </button>
                  </div>
                  {!is2DMode && (
                    <div className="grid grid-cols-3 gap-2">
                      {GRAPHICS_ORDER.map((q) => {
                        const cfg = GRAPHICS_PRESETS[q];
                        const isSelected = activeQuality === q;
                        return (
                          <button
                            key={q}
                            type="button"
                            onClick={() => {
                              playSfx('tap', save.parent.sfxEnabled);
                              onChangeGraphicsQuality(q);
                            }}
                            className={`storybook-btn min-h-[46px] px-2 py-1 rounded-xl text-center ${
                              isSelected
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-white text-[#4A2C1D]'
                            }`}
                          >
                            <div className="font-extrabold text-xs sm:text-sm">{cfg.label}</div>
                            <div
                              className={`text-[10px] font-bold ${
                                isSelected ? 'text-blue-100' : 'text-[#704934]'
                              }`}
                            >
                              {cfg.shadows ? 'Bayangan' : 'Ringan'} · {cfg.maxDpr}x
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Jalan Cepat ke Semua Lokasi Desa */}
                <div className="mt-5">
                  <p className={`font-extrabold text-[#4A2C1D] mb-2.5 ${isTK ? 'text-xl' : 'text-lg'}`}>
                    Ketuk tempat yang ingin kamu tuju:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => goToPlace('rumah', 'Yuk berjalan ke Dalam Rumah!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#FEF3C7] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <Home className="w-5 h-5 text-[#D97706] shrink-0" />
                      <span>Rumah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('halaman', 'Yuk lihat Pohon Ilmu dan Pohon Kebaikan!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#DCFCE7] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <Sprout className="w-5 h-5 text-[#15803D] shrink-0" />
                      <span>Halaman</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('sekolah', 'Yuk ke Sekolah SD Desa Ceria!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#FEE2E2] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <School className="w-5 h-5 text-[#DC2626] shrink-0" />
                      <span>Sekolah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('taman', 'Yuk main ke Taman dan Lapangan Desa!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#D1FAE5] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <Trees className="w-5 h-5 text-[#15803D] shrink-0" />
                      <span>Taman</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('pasar', 'Yuk belanja di Pasar Desa bersama Bu Warung!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#FFEDD5] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBasket className="w-5 h-5 text-[#EA580C] shrink-0" />
                      <span>Pasar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('kebun', 'Yuk panen buah dan sayur di Kebun Pak Tani!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#ECFCCB] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <Sprout className="w-5 h-5 text-[#4D7C0F] shrink-0" />
                      <span>Kebun</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('perpustakaan', 'Yuk membaca cerita di Perpustakaan Desa!')}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#DBEAFE] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-5 h-5 text-[#2563EB] shrink-0" />
                      <span>Perpus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPlace('ibadah', `Yuk berjalan ke ${relMeta.placeName}!`)}
                      className="storybook-btn min-h-[58px] px-3 rounded-2xl bg-[#CCFBF1] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5"
                    >
                      <HeartHandshake className="w-5 h-5 text-[#0F766E] shrink-0" />
                      <span className="truncate">{religionActive ? relMeta.placeName.split(' ')[0] : 'Balai'}</span>
                    </button>
                  </div>
                </div>

                {/* Daftar Misi Belajar Hari Ini */}
                <div className="mt-5 space-y-2.5">
                  <p className="font-extrabold text-lg text-[#4A2C1D]">Misi Belajar Hari Ini:</p>
                  <div className="rounded-2xl border-2 border-[#4A2C1D]/20 bg-[#FFF9EE] p-3.5 space-y-2 text-base font-bold">
                    {dueReviews.length > 0 && (
                      <div className="flex items-center justify-between gap-2 text-[#1D4ED8] pb-1.5 border-b border-[#4A2C1D]/15">
                        <span>★ Ulangan Kecil ({dueReviews.length} topik dari kemarin)</span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowGuide(false);
                            onStartReview();
                          }}
                          className="underline font-extrabold"
                        >
                          Mulai
                        </button>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span>1. Pasar: Uang Rupiah & Belanja (Bu Warung)</span>
                      <span className={donePasar ? 'text-[#15803D]' : 'text-[#D97706]'}>
                        {donePasar ? 'Selesai' : 'Ayo coba'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>2. Kebun: Menghitung & Memilah (Pak Tani)</span>
                      <span className={doneKebun ? 'text-[#15803D]' : 'text-[#D97706]'}>
                        {doneKebun ? 'Selesai' : 'Ayo coba'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>3. Perpustakaan: Huruf, Suku Kata & Cerita</span>
                      <span className={donePerpus ? 'text-[#15803D]' : 'text-[#D97706]'}>
                        {donePerpus ? 'Selesai' : 'Ayo coba'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>4. Taman: Hitung Kelereng & Pinjam Bola (Raka)</span>
                      <span className={doneMath && doneBola ? 'text-[#15803D]' : 'text-[#D97706]'}>
                        {doneMath && doneBola ? 'Selesai' : 'Ayo coba'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>5. Rumah: Salam Masuk & Warna-Bentuk ({save.parent.motherCall})</span>
                      <span className={doneTk && doneSalam ? 'text-[#15803D]' : 'text-[#D97706]'}>
                        {doneTk && doneSalam ? 'Selesai' : 'Ayo coba'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Misi Dunia Nyata dari Orang Tua */}
                {save.realWorldMissions.some((m) => !m.completedAt) && (
                  <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D] bg-[#FEF9C3] p-3.5">
                    <p className="font-extrabold text-base text-[#4A2C1D]">
                      Misi Dunia Nyata dari {save.parent.fatherCall} & {save.parent.motherCall}:
                    </p>
                    <ul className="mt-1.5 space-y-1 text-sm font-bold text-[#5C3A21]">
                      {save.realWorldMissions
                        .filter((m) => !m.completedAt)
                        .map((m) => (
                          <li key={m.id}>★ {m.title}</li>
                        ))}
                    </ul>
                    <p className="mt-1.5 text-xs font-extrabold text-[#B45309]">
                      Lakukan di dunia nyata, lalu minta {save.parent.fatherCall}/{save.parent.motherCall} mengonfirmasi di Mode Orang Tua!
                    </p>
                  </div>
                )}
              </>
            )}

            {/* === TAB 2: 7 KEBIASAAN ANAK INDONESIA HEBAT === */}
            {guideTab === 'kebiasaan' && (
              <div className="mt-4 space-y-2.5">
                <p className="text-sm font-bold text-[#704934]">
                  Jalankan rutinitas harian Gerakan 7 Kebiasaan Anak Indonesia Hebat!
                  {!religionActive && ' (Kebiasaan ibadah sedang dilewati sesuai pengaturan Orang Tua.)'}
                </p>
                {activeHabits.map((habitId) => {
                  const meta = HABIT_META[habitId];
                  const done = save.session.completedHabitsToday.includes(habitId);
                  const directGame: ActiveHabitGame | null =
                    habitId === 'bangun_pagi' ||
                    habitId === 'makan_sehat' ||
                    habitId === 'berolahraga' ||
                    habitId === 'beribadah'
                      ? habitId
                      : null;

                  return (
                    <div
                      key={habitId}
                      className={`rounded-2xl border-2 border-[#4A2C1D] p-3.5 flex items-center justify-between gap-3 ${
                        done ? 'bg-[#DCFCE7]' : 'bg-[#FFF9EE]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-base text-[#4A2C1D] flex items-center gap-1.5">
                          {done && <Check className="w-4 h-4 text-[#15803D] shrink-0" />}
                          <span>{meta.title}</span>
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-[#704934] mt-0.5">
                          {meta.description}
                        </p>
                      </div>

                      {directGame ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('tap', save.parent.sfxEnabled);
                            setShowGuide(false);
                            onStartHabit(directGame);
                          }}
                          className={`storybook-btn min-h-[48px] px-3.5 rounded-xl font-extrabold text-sm shrink-0 ${
                            done
                              ? 'bg-white text-[#15803D]'
                              : 'bg-[#F97316] text-white'
                          }`}
                        >
                          {done ? 'Ulangi' : 'Lakukan'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            goToPlace(
                              habitId === 'gemar_belajar'
                                ? 'sekolah'
                                : habitId === 'bermasyarakat'
                                  ? 'taman'
                                  : 'rumah',
                              `Ayo berjalan ke lokasi ${meta.shortLabel}!`
                            )
                          }
                          className="storybook-btn min-h-[48px] px-3.5 rounded-xl bg-[#FEF3C7] font-extrabold text-sm text-[#4A2C1D] shrink-0"
                        >
                          {done ? 'Selesai ✓' : 'Ke Lokasi'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* === TAB 3: 12+ SITUASI ADAB DI SELURUH DESA === */}
            {guideTab === 'adab' && (
              <div className="mt-4 space-y-2.5">
                <p className="text-sm font-bold text-[#704934]">
                  Temukan {allAdabScenarios.length} situasi adab nyata yang tersebar di seluruh Desa Ceria! Ketuk lokasi untuk langsung berjalan ke sana.
                </p>
                <div className="space-y-2">
                  {allAdabScenarios.map((sc, idx) => {
                    const done = save.session.completedAdabToday.includes(sc.id);
                    return (
                      <div
                        key={sc.id}
                        className={`rounded-2xl border-2 border-[#4A2C1D]/25 p-3 flex items-center justify-between gap-2.5 ${
                          done ? 'bg-[#DCFCE7]' : 'bg-[#FFF9EE]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm sm:text-base text-[#4A2C1D]">
                            {idx + 1}. {sc.title}
                          </div>
                          <div className="text-xs font-bold text-[#704934]">
                            {sc.location} · {sc.adabPrinciple}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            goToPlace(sc.locationKey, `Yuk berjalan ke ${sc.location}!`)
                          }
                          className={`storybook-btn min-h-[46px] px-3 rounded-xl font-extrabold text-xs sm:text-sm shrink-0 ${
                            done
                              ? 'bg-white text-[#15803D]'
                              : 'bg-[#FBBF24] text-[#4A2C1D]'
                          }`}
                        >
                          {done ? 'Selesai ✓' : 'Ke Lokasi'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
