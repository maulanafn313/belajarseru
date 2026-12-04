import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Delete,
  Heart,
  KeyRound,
  Lock,
  MessageSquareHeart,
  Moon,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Sprout,
  Sun,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { getActiveAdabIds } from '../data/adabScenarios';
import { getGrowthStageMeta, MAX_TREE_LEVEL, REWARDS_LIST } from '../data/progression';
import {
  buildLast7DaysReport,
  DAILY_MESSAGE_PRESETS,
  formatClockHour,
  REAL_WORLD_CATEGORY_LABELS,
  REAL_WORLD_TEMPLATES,
} from '../data/realWorldMissions';
import {
  FatherCall,
  GRADE_LABELS,
  GradeLevel,
  HABIT_META,
  HabitId,
  MinimalChildProfile,
  MotherCall,
  ParentSettings,
  RealWorldMission,
  RealWorldMissionCategory,
  RELIGION_META,
  ReligionOption,
  SaveData,
  TIME_OF_DAY_META,
  TimeOfDay,
} from '../types/game';
import { playSfx } from '../utils/speech';
import { GRAPHICS_ORDER, GRAPHICS_PRESETS } from '../world3d/graphicsConfig';
import { ParentFriendsTab } from './ParentFriendsTab';
import { PWAInstallButton } from './PWAInstallButton';

interface Props {
  save: SaveData;
  isLocked?: boolean;
  onUpdateParent: (next: ParentSettings) => void;
  onSetTimeOfDay: (time: TimeOfDay) => void;
  onAddRealWorldMission: (
    mission: Omit<RealWorldMission, 'id' | 'createdAt' | 'dayAssigned'>
  ) => void;
  onConfirmRealWorldMission: (missionId: string) => void;
  onRemoveRealWorldMission: (missionId: string) => void;
  onAddBonusMinutes: (minutes: number) => void;
  onUnlockToday: () => void;
  onTestTimeLimit: (reason: 'time_limit' | 'bedtime') => void;
  onAddFriendInvite: (inviteCodeId: string, profile: MinimalChildProfile) => void;
  onApproveFriendMySide: (friendId: string) => void;
  onApproveFriendOtherSide: (friendId: string) => void;
  onUnblockFriend: (friendId: string) => void;
  onRemoveFriend: (friendId: string) => void;
  onMarkNotificationsRead: () => void;
  onResetAll: () => void;
  onClose: () => void;
}

const GRADES: GradeLevel[] = ['TK', 'SD_A', 'SD_B', 'SD_C'];
const FATHER_CALLS: FatherCall[] = ['Ayah', 'Bapak', 'Abi', 'Papa'];
const MOTHER_CALLS: MotherCall[] = ['Ibu', 'Bunda', 'Umi', 'Mama'];
const TIMES: TimeOfDay[] = ['pagi', 'siang', 'sore', 'malam'];
const DAILY_LIMIT_OPTIONS = [15, 20, 30, 45, 60, 0];
const BEDTIME_HOURS = [19, 20, 21, 22];
const WAKE_HOURS = [5, 6, 7, 8];
const RELIGIONS: ReligionOption[] = [
  'islam',
  'kristen',
  'katolik',
  'hindu',
  'buddha',
  'khonghucu',
  'nonaktif',
];
const ALL_HABITS: HabitId[] = [
  'bangun_pagi',
  'beribadah',
  'berolahraga',
  'makan_sehat',
  'gemar_belajar',
  'bermasyarakat',
  'tidur_cepat',
];

type DashboardTab = 'laporan' | 'misi_nyata' | 'teman' | 'waktu' | 'pengaturan';

export const ParentModeModal: React.FC<Props> = ({
  save,
  isLocked = false,
  onUpdateParent,
  onSetTimeOfDay,
  onAddRealWorldMission,
  onConfirmRealWorldMission,
  onRemoveRealWorldMission,
  onAddBonusMinutes,
  onUnlockToday,
  onTestTimeLimit,
  onAddFriendInvite,
  onApproveFriendMySide,
  onApproveFriendOtherSide,
  onUnblockFriend,
  onRemoveFriend,
  onMarkNotificationsRead,
  onResetAll,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const unreadNotifs = save.social.parentNotifications.filter((n) => !n.read).length;
  const [tab, setTab] = useState<DashboardTab>(unreadNotifs > 0 ? 'teman' : 'laporan');
  const [draft, setDraft] = useState<ParentSettings>(save.parent);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // State Misi Dunia Nyata
  const [templateCat, setTemplateCat] = useState<'semua' | RealWorldMissionCategory>('semua');
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCategory, setCustomCategory] = useState<RealWorldMissionCategory>('adab');
  const [customTree, setCustomTree] = useState<'ilmu' | 'kebaikan'>('kebaikan');

  // State Ubah PIN
  const [newPinDraft, setNewPinDraft] = useState('');
  const [pinChangedNotice, setPinChangedNotice] = useState('');

  const weeklyDays = useMemo(() => buildLast7DaysReport(save.dailyLogs), [save.dailyLogs]);
  const weeklyTotals = useMemo(
    () =>
      weeklyDays.reduce(
        (acc, d) => ({
          minutes: acc.minutes + d.minutesPlayed,
          missions: acc.missions + d.missionsCompleted,
          adab: acc.adab + d.adabCompleted,
          realWorld: acc.realWorld + d.realWorldCompleted,
        }),
        { minutes: 0, missions: 0, adab: 0, realWorld: 0 }
      ),
    [weeklyDays]
  );

  const maxWeeklyMinutes = Math.max(
    15,
    ...weeklyDays.map((d) => d.minutesPlayed)
  );
  const maxWeeklyScore = Math.max(
    4,
    ...weeklyDays.map((d) => d.missionsCompleted + d.adabCompleted + d.realWorldCompleted)
  );

  const activeRealMissions = save.realWorldMissions.filter((m) => !m.completedAt);
  const completedRealMissions = save.realWorldMissions.filter((m) => Boolean(m.completedAt));

  const effectiveLimitMinutes =
    draft.dailyLimitMinutes > 0
      ? draft.dailyLimitMinutes + save.timeControl.bonusMinutesToday
      : 0;
  const minutesPlayedToday = Math.floor(save.timeControl.secondsPlayedToday / 60);
  const remainingMinutes =
    effectiveLimitMinutes > 0
      ? Math.max(0, effectiveLimitMinutes - minutesPlayedToday)
      : null;

  const handleDigit = (d: string) => {
    playSfx('tap', save.parent.sfxEnabled);
    if (pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    setPinError('');

    if (next.length === 4) {
      if (next === save.parent.pin) {
        playSfx('success', save.parent.sfxEnabled);
        setUnlocked(true);
      } else {
        playSfx('tryAgain', save.parent.sfxEnabled);
        setPinError('PIN belum cocok. Silakan coba lagi.');
        setTimeout(() => setPinInput(''), 350);
      }
    }
  };

  const handleSaveSettings = () => {
    playSfx('success', save.parent.sfxEnabled);
    onUpdateParent(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleCreateCustomMission = (e: React.FormEvent) => {
    e.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    playSfx('success', save.parent.sfxEnabled);
    onAddRealWorldMission({
      title,
      description:
        customDesc.trim() ||
        `Dilakukan langsung bersama ${draft.fatherCall} atau ${draft.motherCall} di rumah.`,
      category: customCategory,
      rewardTree: customTree,
    });
    setCustomTitle('');
    setCustomDesc('');
  };

  const handleApplyNewPin = () => {
    if (!/^\d{4}$/.test(newPinDraft)) {
      setPinChangedNotice('PIN harus tepat 4 angka.');
      return;
    }
    const updated = { ...draft, pin: newPinDraft };
    setDraft(updated);
    onUpdateParent(updated);
    setNewPinDraft('');
    setPinChangedNotice('PIN berhasil diperbarui!');
    setTimeout(() => setPinChangedNotice(''), 2500);
  };

  if (!unlocked) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Gerbang PIN Orang Tua"
      >
        <div className="storybook-card w-full max-w-sm rounded-3xl p-6 text-center">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-2xl text-[#4A2C1D]">
              <Lock className="w-6 h-6 text-[#D97706]" />
              <span>Mode Orang Tua</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="storybook-btn min-h-[48px] min-w-[48px] rounded-xl bg-[#FEF3C7] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-3 text-base font-bold text-[#704934]">
            Masukkan 4 angka PIN Orang Tua Anda
          </p>

          <div className="mt-4 flex justify-center gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-12 h-12 rounded-2xl border-[3px] border-[#4A2C1D] flex items-center justify-center font-display text-2xl ${
                  pinInput.length > i ? 'bg-[#FBBF24] text-[#4A2C1D]' : 'bg-white'
                }`}
              >
                {pinInput.length > i ? '•' : ''}
              </div>
            ))}
          </div>

          {pinError && <p className="mt-2 text-sm font-extrabold text-[#DC2626]">{pinError}</p>}

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="storybook-btn min-h-[58px] rounded-2xl bg-[#FFFDF7] hover:bg-[#FEF3C7] font-display text-2xl text-[#4A2C1D]"
              >
                {d}
              </button>
            ))}
            <div />
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="storybook-btn min-h-[58px] rounded-2xl bg-[#FFFDF7] hover:bg-[#FEF3C7] font-display text-2xl text-[#4A2C1D]"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinInput((p) => p.slice(0, -1))}
              aria-label="Hapus angka"
              className="storybook-btn min-h-[58px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center text-[#4A2C1D]"
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Dasbor Mode Orang Tua"
    >
      <div className="storybook-card w-full max-w-3xl rounded-3xl p-4 sm:p-6 max-h-[92dvh] overflow-y-auto bg-[#FFFDF7]">
        {/* Header Dashboard Orang Tua */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-[#D97706]">
              Dasbor Pendampingan Orang Tua · {save.character.nickname} (Hari ke-{save.session.dayNumber})
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D] leading-tight">
              Mode Orang Tua
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mode Orang Tua"
            className="storybook-btn min-h-[52px] min-w-[52px] sm:min-h-[56px] sm:min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Status Kunci Cepat (Jika Game Sedang Terkunci) */}
        {isLocked && (
          <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D] bg-[#E0E7FF] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-extrabold text-[#312E81]">
              Desa Ceria sedang dalam mode tidur/terkunci. Anda bisa menambah waktu atau membukanya hari ini.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('success', save.parent.sfxEnabled);
                  onAddBonusMinutes(10);
                }}
                className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-[#22C55E] text-white text-sm font-extrabold"
              >
                +10 Menit
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('success', save.parent.sfxEnabled);
                  onUnlockToday();
                }}
                className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-[#FBBF24] text-[#4A2C1D] text-sm font-extrabold flex items-center gap-1.5"
              >
                <Unlock className="w-4 h-4" />
                <span>Buka Hari Ini</span>
              </button>
            </div>
          </div>
        )}

        {/* 5 Tab Navigasi Rapi (Dashboard 2D) */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('laporan');
            }}
            className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 ${
              tab === 'laporan' ? 'bg-[#FBBF24] text-[#4A2C1D]' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Laporan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('misi_nyata');
            }}
            className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 ${
              tab === 'misi_nyata' ? 'bg-[#22C55E] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>Misi ({activeRealMissions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('teman');
            }}
            className={`relative storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 ${
              tab === 'teman' ? 'bg-[#0F766E] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Teman</span>
            {unreadNotifs > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold leading-none">
                {unreadNotifs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('waktu');
            }}
            className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 ${
              tab === 'waktu' ? 'bg-[#2563EB] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>Waktu</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('pengaturan');
            }}
            className={`storybook-btn min-h-[50px] px-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 col-span-2 sm:col-span-1 ${
              tab === 'pengaturan' ? 'bg-[#F97316] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Settings2 className="w-4 h-4 shrink-0" />
            <span>Atur</span>
          </button>
        </div>

        {/* ============================================================
            TAB TEMAN & KEAMANAN (TAHAP 6: KODE UNDANGAN & PERSETUJUAN 2 ORANG TUA)
           ============================================================ */}
        {tab === 'teman' && (
          <ParentFriendsTab
            save={save}
            onAddFriendInvite={onAddFriendInvite}
            onApproveFriendMySide={onApproveFriendMySide}
            onApproveFriendOtherSide={onApproveFriendOtherSide}
            onUnblockFriend={onUnblockFriend}
            onRemoveFriend={onRemoveFriend}
            onMarkNotificationsRead={onMarkNotificationsRead}
          />
        )}

        {/* ============================================================
            TAB 1: LAPORAN MINGGUAN (RINGKAS < 5 MENIT)
           ============================================================ */}
        {tab === 'laporan' && (
          <div className="mt-5 space-y-4">
            {/* 4 Kartu Ringkasan Utama */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-2xl bg-[#DCFCE7] border-2 border-[#4A2C1D] p-3">
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#15803D]">
                  <Sprout className="w-4 h-4" /> Pohon Ilmu
                </div>
                <div className="font-display text-2xl text-[#4A2C1D] mt-0.5">
                  Lv.{Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel)}/{MAX_TREE_LEVEL}
                </div>
                <div className="text-xs font-bold text-[#166534]">
                  7 hari: {weeklyTotals.missions} misi
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFEDD5] border-2 border-[#4A2C1D] p-3">
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#C2410C]">
                  <Heart className="w-4 h-4" /> Pohon Kebaikan
                </div>
                <div className="font-display text-2xl text-[#4A2C1D] mt-0.5">
                  Lv.{Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel)}/{MAX_TREE_LEVEL}
                </div>
                <div className="text-xs font-bold text-[#9A3412]">
                  7 hari: {weeklyTotals.adab} adab
                </div>
              </div>

              <div className="rounded-2xl bg-[#DBEAFE] border-2 border-[#4A2C1D] p-3">
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#1D4ED8]">
                  <Clock className="w-4 h-4" /> Durasi 7 Hari
                </div>
                <div className="font-display text-2xl text-[#4A2C1D] mt-0.5">
                  {weeklyTotals.minutes} mnt
                </div>
                <div className="text-xs font-bold text-[#1E40AF]">
                  Hari ini: {minutesPlayedToday} mnt
                </div>
              </div>

              <div className="rounded-2xl bg-[#FEF3C7] border-2 border-[#4A2C1D] p-3">
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#B45309]">
                  <Sparkles className="w-4 h-4" /> Misi Nyata
                </div>
                <div className="font-display text-2xl text-[#4A2C1D] mt-0.5">
                  {completedRealMissions.length} selesai
                </div>
                <div className="text-xs font-bold text-[#92400E]">
                  Aktif: {activeRealMissions.length} misi
                </div>
              </div>
            </div>

            {/* Grafik 2D Laporan Mingguan (7 Hari Terakhir) */}
            <section className="rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FFF9EE] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl text-[#4A2C1D]">
                    Laporan Mingguan (7 Hari Terakhir)
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-[#704934]">
                    Perbandingan aktivitas belajar & kebaikan (hijau) serta durasi main dalam menit (biru).
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 text-[#15803D]">
                    <span className="w-3 h-3 rounded bg-[#22C55E] border border-[#4A2C1D]" />
                    Aksi Belajar & Adab
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                    <span className="w-3 h-3 rounded bg-[#38BDF8] border border-[#4A2C1D]" />
                    Menit Main
                  </span>
                </div>
              </div>

              {/* Batang 2D */}
              <div className="mt-4 grid grid-cols-7 gap-2 items-end h-36 pt-4 px-1 border-b-2 border-[#4A2C1D]/20">
                {weeklyDays.map((day) => {
                  const totalActs =
                    day.missionsCompleted + day.adabCompleted + day.realWorldCompleted;
                  const actPct = Math.max(8, Math.round((totalActs / maxWeeklyScore) * 100));
                  const minPct = Math.max(8, Math.round((day.minutesPlayed / maxWeeklyMinutes) * 100));
                  return (
                    <div key={day.dateKey} className="flex flex-col items-center h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1 flex-1">
                        <div
                          title={`${totalActs} aktivitas belajar & adab`}
                          className="w-3.5 sm:w-5 rounded-t-lg bg-[#22C55E] border-2 border-[#4A2C1D] transition-all"
                          style={{ height: `${totalActs === 0 ? 10 : actPct}%`, opacity: totalActs === 0 ? 0.3 : 1 }}
                        />
                        <div
                          title={`${day.minutesPlayed} menit bermain`}
                          className="w-3.5 sm:w-5 rounded-t-lg bg-[#38BDF8] border-2 border-[#4A2C1D] transition-all"
                          style={{ height: `${day.minutesPlayed === 0 ? 10 : minPct}%`, opacity: day.minutesPlayed === 0 ? 0.3 : 1 }}
                        />
                      </div>
                      <div
                        className={`mt-1.5 text-xs font-extrabold ${
                          day.isToday ? 'text-[#D97706]' : 'text-[#5C3A21]'
                        }`}
                      >
                        {day.shortDay}
                      </div>
                      <div className="text-[10px] font-bold text-[#704934]">
                        {day.minutesPlayed}m
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Status Tumbuh & Hadiah */}
              <div className="mt-3 rounded-2xl bg-[#FEF9C3] border-2 border-[#4A2C1D]/25 p-3 flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-[#4A2C1D]">
                <span>Tahap Tumbuh: {getGrowthStageMeta(save.progression.growthStage).title}</span>
                <span>
                  Hadiah Desa: {save.progression.unlockedRewards.length}/{REWARDS_LIST.length} terbuka
                </span>
                <span>
                  Adab hari ini: {save.session.completedAdabToday.length}/{getActiveAdabIds(save).length}
                </span>
              </div>
            </section>

            {/* 7 Kebiasaan & Topik Pengulangan Berjarak */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FFF9EE] border-2 border-[#4A2C1D]/25 p-3.5">
                <div className="text-sm font-extrabold text-[#15803D]">
                  7 Kebiasaan Anak Indonesia Hebat Hari Ini
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ALL_HABITS.filter(
                    (h) => h !== 'beribadah' || save.parent.religion !== 'nonaktif'
                  ).map((h) => {
                    const done = save.session.completedHabitsToday.includes(h);
                    return (
                      <span
                        key={h}
                        className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${
                          done
                            ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                            : 'bg-white text-[#704934] border-[#4A2C1D]/20'
                        }`}
                      >
                        {done ? '✓ ' : ''}
                        {HABIT_META[h].shortLabel}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#EFF6FF] border-2 border-[#2563EB]/35 p-3.5">
                <div className="text-sm font-extrabold text-[#1D4ED8]">
                  Topik Pengulangan Berjarak & Saran Orang Tua
                </div>
                {save.reviewQueue.length > 0 ? (
                  <p className="mt-1.5 text-xs sm:text-sm font-bold text-[#4A2C1D]">
                    Topik yang akan diulang besok:{' '}
                    {save.reviewQueue
                      .map((r) => `${r.topicTag} (Hari ${r.dueDay})`)
                      .join(', ')}
                    .
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs sm:text-sm font-bold text-[#4A2C1D]">
                    Semua latihan terakhir diselesaikan dengan baik! Belum ada antrean ulangan.
                  </p>
                )}
                <p className="mt-2 text-xs font-bold text-[#5C3A21]">
                  Saran 5 menit hari ini: Puji usaha {save.character.nickname} dan pilih 1 Misi Dunia
                  Nyata di tab sebelah untuk dilakukan bersama di rumah.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2: MISI DUNIA NYATA (20 TEMPLATE + BUAT SENDIRI + KONFIRMASI)
           ============================================================ */}
        {tab === 'misi_nyata' && (
          <div className="mt-5 space-y-5">
            {/* Misi Aktif yang Menunggu Konfirmasi Orang Tua */}
            <section className="rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FFF9EE] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl text-[#4A2C1D]">
                  Misi Aktif untuk {save.character.nickname} ({activeRealMissions.length})
                </h3>
                <span className="text-xs font-extrabold text-[#15803D]">
                  Total selesai: {completedRealMissions.length}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#704934] mt-0.5">
                Misi aktif akan disampaikan oleh NPC {draft.fatherCall}/{draft.motherCall} di game.
                Konfirmasi di sini setelah anak melakukannya di dunia nyata!
              </p>

              {activeRealMissions.length === 0 ? (
                <div className="mt-3 rounded-2xl border-2 border-dashed border-[#4A2C1D]/25 bg-white p-4 text-center text-sm font-bold text-[#704934]">
                  Belum ada Misi Dunia Nyata aktif. Pilih dari 20 template di bawah atau buat sendiri!
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {activeRealMissions.map((m) => {
                    const cat = REAL_WORLD_CATEGORY_LABELS[m.category];
                    return (
                      <div
                        key={m.id}
                        className="rounded-2xl border-2 border-[#4A2C1D] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${cat.bg} ${cat.text}`}
                            >
                              {cat.label}
                            </span>
                            <span className="text-xs font-extrabold text-[#704934]">
                              Hadiah: Pohon {m.rewardTree === 'ilmu' ? 'Ilmu' : 'Kebaikan'} +1
                            </span>
                          </div>
                          <div className="font-extrabold text-base text-[#4A2C1D] mt-1">
                            {m.title}
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-[#5C3A21]">
                            {m.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('success', save.parent.sfxEnabled);
                              onConfirmRealWorldMission(m.id);
                            }}
                            className="storybook-btn min-h-[48px] px-3.5 rounded-xl bg-[#22C55E] text-white font-extrabold text-sm flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Konfirmasi Selesai</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('tap', save.parent.sfxEnabled);
                              onRemoveRealWorldMission(m.id);
                            }}
                            aria-label="Hapus misi"
                            className="storybook-btn min-h-[48px] min-w-[48px] rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Buat Misi Sendiri */}
            <section className="rounded-3xl border-2 border-[#4A2C1D] bg-[#FEF9C3] p-4">
              <h3 className="font-display text-xl text-[#4A2C1D] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#D97706]" />
                <span>Buat Misi Dunia Nyata Sendiri</span>
              </h3>
              <form onSubmit={handleCreateCustomMission} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  maxLength={70}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Contoh: Membantu menyiram bunga melati di teras"
                  className="w-full rounded-xl border-2 border-[#4A2C1D] bg-white px-3.5 py-2.5 text-sm sm:text-base font-bold text-[#4A2C1D]"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Catatan singkat untuk anak (opsional)"
                  className="w-full rounded-xl border-2 border-[#4A2C1D] bg-white px-3.5 py-2 text-sm font-bold text-[#4A2C1D]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      ['adab', 'kemandirian', 'belajar', 'kesehatan'] as RealWorldMissionCategory[]
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCustomCategory(cat)}
                        className={`px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold ${
                          customCategory === cat
                            ? 'border-[#4A2C1D] bg-[#FBBF24] text-[#4A2C1D]'
                            : 'border-[#4A2C1D]/25 bg-white text-[#704934]'
                        }`}
                      >
                        {REAL_WORLD_CATEGORY_LABELS[cat].label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setCustomTree((t) => (t === 'kebaikan' ? 'ilmu' : 'kebaikan'))
                      }
                      className="px-2.5 py-1.5 rounded-xl border-2 border-[#4A2C1D]/40 bg-white text-xs font-extrabold text-[#15803D]"
                    >
                      Pohon: {customTree === 'kebaikan' ? 'Kebaikan' : 'Ilmu'}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={!customTitle.trim()}
                    className="storybook-btn min-h-[48px] px-4 rounded-xl bg-[#F97316] disabled:opacity-50 text-white font-extrabold text-sm flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Misi</span>
                  </button>
                </div>
              </form>
            </section>

            {/* 20 Template Misi Dunia Nyata */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h3 className="font-display text-xl text-[#4A2C1D]">
                  Pilih dari 20 Template Misi Dunia Nyata
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(['semua', 'adab', 'kemandirian', 'belajar', 'kesehatan'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTemplateCat(cat)}
                      className={`px-2.5 py-1 rounded-xl border-2 text-xs font-extrabold ${
                        templateCat === cat
                          ? 'border-[#4A2C1D] bg-[#4A2C1D] text-white'
                          : 'border-[#4A2C1D]/25 bg-[#FFF9EE] text-[#4A2C1D]'
                      }`}
                    >
                      {cat === 'semua' ? 'Semua (20)' : REAL_WORLD_CATEGORY_LABELS[cat].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REAL_WORLD_TEMPLATES.filter(
                  (t) => templateCat === 'semua' || t.category === templateCat
                ).map((tpl) => {
                  const alreadyActive = activeRealMissions.some((m) => m.templateId === tpl.id);
                  const cat = REAL_WORLD_CATEGORY_LABELS[tpl.category];
                  return (
                    <div
                      key={tpl.id}
                      className="rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-3 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${cat.bg} ${cat.text}`}
                        >
                          {cat.label}
                        </span>
                        <div className="font-extrabold text-sm text-[#4A2C1D] mt-1">
                          {tpl.title}
                        </div>
                        <p className="text-xs font-bold text-[#704934] mt-0.5">
                          {tpl.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyActive}
                        onClick={() => {
                          playSfx('tap', save.parent.sfxEnabled);
                          onAddRealWorldMission({
                            templateId: tpl.id,
                            title: tpl.title,
                            description: tpl.description,
                            category: tpl.category,
                            rewardTree: tpl.rewardTree,
                          });
                        }}
                        className={`storybook-btn min-h-[42px] px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                          alreadyActive
                            ? 'bg-[#DCFCE7] text-[#15803D] opacity-80'
                            : 'bg-[#FBBF24] text-[#4A2C1D]'
                        }`}
                      >
                        {alreadyActive ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Sudah Aktif</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>Pilih Misi Ini</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ============================================================
            TAB 3: BATAS WAKTU & JAM TIDUR
           ============================================================ */}
        {tab === 'waktu' && (
          <div className="mt-5 space-y-4">
            {/* Status Waktu Bermain Hari Ini */}
            <section className="rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#EFF6FF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase text-[#1D4ED8]">
                    Pemakaian Layar Hari Ini
                  </div>
                  <div className="font-display text-2xl text-[#4A2C1D] mt-0.5">
                    {minutesPlayedToday} menit{' '}
                    {effectiveLimitMinutes > 0
                      ? `dari batas ${effectiveLimitMinutes} menit`
                      : '(Tanpa batas harian)'}
                  </div>
                </div>
                {remainingMinutes !== null && (
                  <div className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#4A2C1D] text-sm font-extrabold text-[#15803D]">
                    Sisa: {remainingMinutes} mnt
                  </div>
                )}
              </div>

              {effectiveLimitMinutes > 0 && (
                <div className="mt-3 h-4 rounded-full bg-white border-2 border-[#4A2C1D] overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((minutesPlayedToday / effectiveLimitMinutes) * 100)
                      )}%`,
                    }}
                  />
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('success', save.parent.sfxEnabled);
                    onAddBonusMinutes(10);
                  }}
                  className="storybook-btn min-h-[46px] px-3.5 rounded-xl bg-[#22C55E] text-white text-sm font-extrabold"
                >
                  Tambah +10 Menit Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', save.parent.sfxEnabled);
                    onUnlockToday();
                  }}
                  className="storybook-btn min-h-[46px] px-3.5 rounded-xl bg-white text-[#4A2C1D] text-sm font-extrabold flex items-center gap-1.5"
                >
                  <Unlock className="w-4 h-4 text-[#D97706]" />
                  <span>Buka Kunci Hari Ini</span>
                </button>
              </div>
            </section>

            {/* Atur Batas Waktu Harian */}
            <section className="rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-4">
              <p className="font-extrabold text-base text-[#4A2C1D] mb-2">
                Batas Waktu Bermain Harian
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#704934] mb-3">
                Saat batas waktu tercapai, karakter akan pamit hangat kepada NPC {draft.fatherCall} &{' '}
                {draft.motherCall}, tidur nyenyak, lalu game terkunci sampai besok pukul{' '}
                {formatClockHour(draft.wakeHour)}.
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {DAILY_LIMIT_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, dailyLimitMinutes: mins }))}
                    className={`storybook-btn min-h-[48px] px-2 rounded-xl text-sm font-extrabold ${
                      draft.dailyLimitMinutes === mins
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white text-[#4A2C1D]'
                    }`}
                  >
                    {mins === 0 ? 'Bebas' : `${mins} mnt`}
                  </button>
                ))}
              </div>
            </section>

            {/* Jadwal Jam Tidur Otomatis */}
            <section className="rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-base text-[#4A2C1D] flex items-center gap-2">
                    <Moon className="w-5 h-5 text-[#4338CA]" />
                    <span>Jadwal Jam Tidur Malam</span>
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#704934]">
                    Otomatis mengajak anak pamit dan tidur saat memasuki jam tidur malam.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, bedtimeEnabled: !p.bedtimeEnabled }))
                  }
                  className={`storybook-btn min-h-[48px] px-4 rounded-xl text-sm font-extrabold shrink-0 ${
                    draft.bedtimeEnabled
                      ? 'bg-[#22C55E] text-white'
                      : 'bg-white text-[#704934]'
                  }`}
                >
                  {draft.bedtimeEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              {draft.bedtimeEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#4A2C1D]/15">
                  <div>
                    <p className="text-sm font-extrabold text-[#4A2C1D] mb-1.5">
                      Mulai Tidur (Kunci):
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {BEDTIME_HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, bedtimeHour: h }))}
                          className={`storybook-btn min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold ${
                            draft.bedtimeHour === h
                              ? 'bg-[#4338CA] text-white'
                              : 'bg-white text-[#4A2C1D]'
                          }`}
                        >
                          {formatClockHour(h)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-[#4A2C1D] mb-1.5">
                      Jam Bangun (Terbuka):
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {WAKE_HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, wakeHour: h }))}
                          className={`storybook-btn min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold ${
                            draft.wakeHour === h
                              ? 'bg-[#FBBF24] text-[#4A2C1D]'
                              : 'bg-white text-[#4A2C1D]'
                          }`}
                        >
                          {formatClockHour(h)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Simpan & Uji Coba Alur Waktu Habis */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="storybook-btn flex-1 min-h-[56px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" />
                <span>{savedNotice ? 'Tersimpan!' : 'Simpan Jadwal Waktu'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onTestTimeLimit('time_limit');
                }}
                className="storybook-btn min-h-[56px] px-4 rounded-2xl bg-[#FEF3C7] text-[#4A2C1D] font-extrabold text-sm flex items-center justify-center gap-1.5"
              >
                <Moon className="w-4 h-4 text-[#4338CA]" />
                <span>Uji Alur Pamit & Tidur</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 4: PENGATURAN, PESAN HARIAN, AGAMA & KURANGI ANIMASI
           ============================================================ */}
        {tab === 'pengaturan' && (
          <div className="mt-5 space-y-5">
            {/* Pesan Harian Orang Tua */}
            <section className="rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-4">
              <label
                htmlFor="daily-parent-msg"
                className="flex items-center gap-2 font-extrabold text-base sm:text-lg text-[#4A2C1D] mb-2"
              >
                <MessageSquareHeart className="w-5 h-5 text-[#F97316]" />
                <span>
                  Pesan Harian (diucapkan NPC {draft.fatherCall} & {draft.motherCall})
                </span>
              </label>
              <textarea
                id="daily-parent-msg"
                rows={2}
                maxLength={160}
                value={draft.dailyMessage}
                onChange={(e) => setDraft((p) => ({ ...p, dailyMessage: e.target.value }))}
                className="w-full rounded-2xl border-[2.5px] border-[#4A2C1D] bg-white p-3 text-base font-bold text-[#4A2C1D] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/30"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DAILY_MESSAGE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, dailyMessage: preset }))}
                    className="px-2.5 py-1 rounded-xl border border-[#4A2C1D]/25 bg-white hover:bg-[#FEF3C7] text-xs font-bold text-[#5C3A21] text-left"
                  >
                    Inspirasi {idx + 1}
                  </button>
                ))}
              </div>
            </section>

            {/* Jenjang & Panggilan */}
            <section className="space-y-4">
              <div>
                <p className="font-extrabold text-base text-[#4A2C1D] mb-2">Jenjang Belajar Anak</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, grade: g }))}
                      className={`storybook-btn min-h-[50px] px-2 rounded-2xl text-sm font-extrabold ${
                        draft.grade === g
                          ? 'bg-[#FBBF24] text-[#4A2C1D]'
                          : 'bg-[#FFFDF7] text-[#4A2C1D]'
                      }`}
                    >
                      {GRADE_LABELS[g].title.split(' (')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="font-extrabold text-base text-[#4A2C1D] mb-2">Panggilan Ayah</p>
                  <div className="grid grid-cols-2 gap-2">
                    {FATHER_CALLS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, fatherCall: c }))}
                        className={`storybook-btn min-h-[46px] rounded-xl font-extrabold text-base ${
                          draft.fatherCall === c ? 'bg-[#2563EB] text-white' : 'bg-[#FFFDF7]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-extrabold text-base text-[#4A2C1D] mb-2">Panggilan Ibu</p>
                  <div className="grid grid-cols-2 gap-2">
                    {MOTHER_CALLS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, motherCall: c }))}
                        className={`storybook-btn min-h-[46px] rounded-xl font-extrabold text-base ${
                          draft.motherCall === c ? 'bg-[#22C55E] text-white' : 'bg-[#FFFDF7]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pilihan Agama */}
              <div>
                <p className="font-extrabold text-base text-[#4A2C1D] mb-2">
                  Agama & Tempat Ibadah (Kebiasaan Beribadah)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {RELIGIONS.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, religion: rel }))}
                      className={`storybook-btn min-h-[46px] px-2 rounded-xl font-extrabold text-sm ${
                        draft.religion === rel ? 'bg-[#0D9488] text-white' : 'bg-[#FFFDF7]'
                      } ${rel === 'nonaktif' ? 'col-span-2' : ''}`}
                    >
                      {RELIGION_META[rel].label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Kontrol HP, Kurangi Animasi & Simulasi Waktu Desa */}
            <section className="rounded-2xl border-2 border-[#4A2C1D]/20 bg-[#FFF9EE] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-base text-[#4A2C1D]">Kontrol di Layar HP</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, controlMode: 'tap' }))}
                    className={`storybook-btn min-h-[46px] px-3.5 rounded-xl text-sm font-extrabold ${
                      draft.controlMode === 'tap' ? 'bg-[#FBBF24]' : 'bg-white'
                    }`}
                  >
                    Ketuk Tujuan
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, controlMode: 'joystick' }))}
                    className={`storybook-btn min-h-[46px] px-3.5 rounded-xl text-sm font-extrabold ${
                      draft.controlMode === 'joystick' ? 'bg-[#22C55E] text-white' : 'bg-white'
                    }`}
                  >
                    + Joystick Virtual
                  </button>
                </div>
              </div>

              {/* Pengaturan Grafis 3D (Rendah / Sedang / Tinggi) & Mode Hemat (2D) */}
              <div className="pt-3 border-t border-[#4A2C1D]/15 space-y-2.5">
                <div>
                  <span className="font-extrabold text-base text-[#4A2C1D] block">
                    Pengaturan Grafis 3D (Target 30+ fps)
                  </span>
                  <span className="text-xs font-bold text-[#704934]">
                    Atur bayangan, jumlah rumput/bunga, dan batas pixel ratio (1x / 1.5x / 2x).
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GRAPHICS_ORDER.map((q) => {
                    const cfg = GRAPHICS_PRESETS[q];
                    const active = (draft.graphicsQuality ?? 'sedang') === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          playSfx('tap', save.parent.sfxEnabled);
                          setDraft((p) => ({ ...p, graphicsQuality: q }));
                        }}
                        className={`storybook-btn min-h-[50px] px-2 py-1.5 rounded-xl text-center ${
                          active ? 'bg-[#2563EB] text-white' : 'bg-white text-[#4A2C1D]'
                        }`}
                      >
                        <div className="font-extrabold text-sm">{cfg.label}</div>
                        <div className={`text-[10px] font-bold ${active ? 'text-blue-100' : 'text-[#704934]'}`}>
                          Pixel {cfg.maxDpr}x · {cfg.shadows ? 'Bayangan' : 'Ringan'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Mode Hemat (2D) */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-sm sm:text-base text-[#4A2C1D] block">
                      Mode Hemat (Versi 2D Ringan)
                    </span>
                    <span className="text-xs font-bold text-[#704934]">
                      Dipakai otomatis jika WebGL gagal, atau aktifkan manual untuk HP sangat ringan / offline.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('tap', save.parent.sfxEnabled);
                      setDraft((p) => ({ ...p, lowPower2D: !p.lowPower2D }));
                    }}
                    className={`storybook-btn min-h-[46px] px-4 rounded-xl text-sm font-extrabold shrink-0 ${
                      draft.lowPower2D
                        ? 'bg-[#22C55E] text-white'
                        : 'bg-white text-[#4A2C1D]'
                    }`}
                  >
                    {draft.lowPower2D ? 'Aktif (2D)' : 'Mode 3D'}
                  </button>
                </div>

                {/* Suara & Efek */}
                <div className="pt-2 border-t border-[#4A2C1D]/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-[#4A2C1D]">
                    Suara Langkah, Sapaan & Pembaca
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, sfxEnabled: !p.sfxEnabled }))
                      }
                      className={`storybook-btn min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold ${
                        draft.sfxEnabled ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-white text-[#704934]'
                      }`}
                    >
                      Efek: {draft.sfxEnabled ? 'Aktif' : 'Bisu'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, ttsEnabled: !p.ttsEnabled }))
                      }
                      className={`storybook-btn min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold ${
                        draft.ttsEnabled ? 'bg-[#DBEAFE] text-[#1D4ED8]' : 'bg-white text-[#704934]'
                      }`}
                    >
                      Suara: {draft.ttsEnabled ? 'Aktif' : 'Bisu'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Kurangi Animasi (Aksesibilitas / Kenyamanan Mata Anak) */}
              <div className="pt-3 border-t border-[#4A2C1D]/15 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-base text-[#4A2C1D] block">
                    Kurangi Animasi (Reduced Motion)
                  </span>
                  <span className="text-xs font-bold text-[#704934]">
                    Menenangkan gerakan layar, efek pantul karakter, dan animasi perayaan.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, reducedMotion: !p.reducedMotion }))
                  }
                  className={`storybook-btn min-h-[46px] px-4 rounded-xl text-sm font-extrabold ${
                    draft.reducedMotion
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white text-[#4A2C1D]'
                  }`}
                >
                  {draft.reducedMotion ? 'Aktif (Tenang)' : 'Normal'}
                </button>
              </div>

              {/* Atur Waktu Desa */}
              <div className="pt-3 border-t border-[#4A2C1D]/15">
                <p className="font-extrabold text-base text-[#4A2C1D] mb-2 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-[#D97706]" />
                  <span>Atur Waktu Desa (uji siklus Pagi–Malam)</span>
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {TIMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        playSfx('tap', save.parent.sfxEnabled);
                        onSetTimeOfDay(t);
                      }}
                      className={`storybook-btn min-h-[46px] rounded-xl text-sm font-extrabold ${
                        save.session.timeOfDay === t
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white text-[#4A2C1D]'
                      }`}
                    >
                      {TIME_OF_DAY_META[t].label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Ubah PIN 4 Digit */}
            <section className="rounded-2xl border-2 border-[#4A2C1D]/20 bg-[#FFF9EE] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-base text-[#4A2C1D]">
                  <KeyRound className="w-4 h-4 text-[#D97706]" />
                  <span>Ubah PIN Orang Tua (4 angka)</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPinDraft}
                    onChange={(e) => setNewPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="PIN baru"
                    className="w-28 rounded-xl border-2 border-[#4A2C1D] bg-white px-3 py-2 text-center font-extrabold text-base"
                  />
                  <button
                    type="button"
                    onClick={handleApplyNewPin}
                    className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-[#FBBF24] text-[#4A2C1D] text-sm font-extrabold"
                  >
                    Simpan PIN
                  </button>
                </div>
              </div>
              {pinChangedNotice && (
                <p className="mt-1.5 text-xs font-extrabold text-[#15803D]">{pinChangedNotice}</p>
              )}
            </section>

            {/* Simpan, PWA & Reset */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="storybook-btn flex-1 min-h-[56px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" />
                <span>{savedNotice ? 'Tersimpan!' : 'Simpan Pengaturan'}</span>
              </button>
              <PWAInstallButton compact />
            </div>

            <div className="pt-3 border-t border-[#4A2C1D]/15 flex items-center justify-between gap-3">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-sm font-extrabold text-[#B91C1C] hover:underline inline-flex items-center gap-1.5 min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Mulai Ulang Profil & Progres</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-[#B91C1C]">
                    Yakin hapus data lokal?
                  </span>
                  <button
                    type="button"
                    onClick={onResetAll}
                    className="storybook-btn min-h-[44px] px-4 rounded-xl bg-[#DC2626] text-white text-sm font-extrabold"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="storybook-btn min-h-[44px] px-4 rounded-xl bg-[#FEF3C7] text-sm font-extrabold"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
