import React, { useEffect, useState } from 'react';
import {
  BedDouble,
  Check,
  Dumbbell,
  HeartHandshake,
  Sparkles,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import { HabitId, RELIGION_META, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

export type ActiveHabitGame = 'bangun_pagi' | 'makan_sehat' | 'berolahraga' | 'beribadah';

interface Props {
  habit: ActiveHabitGame;
  save: SaveData;
  onComplete: (habitId: HabitId) => void;
  onClose: () => void;
}

interface FoodOption {
  id: string;
  label: string;
  emoji: string;
  slot: 'pokok' | 'lauk' | 'sayur' | 'buah' | 'jajan';
  hint: string;
}

const FOOD_OPTIONS: FoodOption[] = [
  { id: 'nasi', label: 'Nasi Hangat', emoji: '🍚', slot: 'pokok', hint: 'Makanan pokok sumber tenaga!' },
  { id: 'jagung', label: 'Jagung Rebus', emoji: '🌽', slot: 'pokok', hint: 'Makanan pokok bergizi Nusantara!' },
  { id: 'ikan', label: 'Ikan Goreng', emoji: '🐟', slot: 'lauk', hint: 'Lauk pauk kaya protein untuk otak!' },
  { id: 'tempe', label: 'Tempe & Telur', emoji: '🍳', slot: 'lauk', hint: 'Lauk sehat bikin badan kuat!' },
  { id: 'bayam', label: 'Sayur Bayam', emoji: '🥬', slot: 'sayur', hint: 'Sayur hijau kaya vitamin!' },
  { id: 'wortel', label: 'Sup Wortel', emoji: '🥕', slot: 'sayur', hint: 'Bagus untuk kesehatan mata!' },
  { id: 'pisang', label: 'Buah Pisang', emoji: '🍌', slot: 'buah', hint: 'Buah segar penuh vitamin!' },
  { id: 'pepaya', label: 'Buah Pepaya', emoji: '🍊', slot: 'buah', hint: 'Buah manis yang menyegarkan!' },
  {
    id: 'permen',
    label: 'Permen & Soda',
    emoji: '🍭',
    slot: 'jajan',
    hint: 'Boleh sesekali saja ya, untuk sarapan yuk pilih makanan pokok, lauk, sayur, dan buah supaya badan kuat!',
  },
];

const EXERCISE_MOVES = [
  {
    id: 'angkat',
    title: '1. Angkat Tangan ke Langit!',
    instruction: 'Ketuk tombol 4 kali sambil mengangkat tangan tinggi-tinggi!',
    btnLabel: 'Angkat Tangan!',
    emoji: '🙆',
  },
  {
    id: 'lompat',
    title: '2. Lompat Ceria di Tempat!',
    instruction: 'Ketuk tombol 4 kali untuk melompat ceria di lapangan!',
    btnLabel: 'Lompat Ceria!',
    emoji: '🦘',
  },
  {
    id: 'lari',
    title: '3. Jalan & Lari Kecil Sehat!',
    instruction: 'Ketuk tombol 4 kali supaya jantung sehat dan badan segar!',
    btnLabel: 'Lari Kecil!',
    emoji: '🏃',
  },
];

export const HabitMiniGameModal: React.FC<Props> = ({ habit, save, onComplete, onClose }) => {
  const isTK = save.parent.grade === 'TK';
  const child = save.character.nickname || 'Nak';
  const ibu = save.parent.motherCall;
  const religionMeta = RELIGION_META[save.parent.religion];

  // State 1: Bangun Pagi — Rapikan Kasur (3 benda)
  const [bedItems, setBedItems] = useState({ bantal: false, guling: false, selimut: false });
  const bedDone = bedItems.bantal && bedItems.guling && bedItems.selimut;

  // State 2: Sarapan — Isi Piringku (4 bagian gizi seimbang + air putih)
  const [plate, setPlate] = useState<{
    pokok?: FoodOption;
    lauk?: FoodOption;
    sayur?: FoodOption;
    buah?: FoodOption;
    air: boolean;
  }>({ air: false });
  const [foodFeedback, setFoodFeedback] = useState<string>(
    `Ayo susun piring Isi Piringku bersama ${ibu}: pilih 1 makanan pokok, 1 lauk, 1 sayur, 1 buah, dan segelas air putih!`
  );
  const plateDone = Boolean(plate.pokok && plate.lauk && plate.sayur && plate.buah && plate.air);

  // State 3: Olahraga di Lapangan (3 gerakan x 4 ketukan)
  const [moveIdx, setMoveIdx] = useState(0);
  const [moveTaps, setMoveTaps] = useState(0);
  const [bounce, setBounce] = useState(false);
  const exerciseDone = moveIdx >= EXERCISE_MOVES.length;

  // State 4: Beribadah / Berdoa sesuai agama
  const [worshipStep, setWorshipStep] = useState(0);
  const worshipSteps = [
    {
      title: `1. Datang Rapi ke ${religionMeta.placeName}`,
      desc: 'Merapikan pakaian dan alas kaki sebelum masuk dengan tenang.',
      btn: 'Rapikan Diri',
    },
    {
      title: '2. Duduk Tenang & Fokus',
      desc: 'Menjaga suara tetap pelan dan menenangkan hati.',
      btn: 'Duduk dengan Tenang',
    },
    {
      title: '3. Mengucap Doa Syukur',
      desc: religionMeta.prayerPrompt,
      btn: 'Berdoa dengan Khusyuk',
    },
  ];
  const worshipDone = worshipStep >= worshipSteps.length;

  useEffect(() => {
    let intro = '';
    if (habit === 'bangun_pagi') {
      intro = `Selamat pagi ${child}! Yuk rapikan kasurmu dengan mengetuk bantal, guling, dan selimut yang masih berantakan!`;
    } else if (habit === 'makan_sehat') {
      intro = `Waktunya sarapan sehat Isi Piringku! Pilih makanan pokok, lauk pauk, sayur, buah, dan air putih ya!`;
    } else if (habit === 'berolahraga') {
      intro = `Ayo berolahraga di Lapangan Desa bersama teman-teman! Ikuti tiga gerakan senam ceria supaya badan sehat dan kuat!`;
    } else {
      intro = `${religionMeta.prayerTitle}. ${religionMeta.prayerPrompt}`;
    }
    speakIndonesian(intro, { enabled: save.parent.ttsEnabled, isTK });
    return () => stopSpeaking();
  }, [habit, child, isTK, save.parent.ttsEnabled, religionMeta.prayerPrompt, religionMeta.prayerTitle]);

  const handleTapBed = (part: keyof typeof bedItems, label: string) => {
    if (bedItems[part]) return;
    playSfx('success', save.parent.sfxEnabled);
    const next = { ...bedItems, [part]: true };
    setBedItems(next);
    if (next.bantal && next.guling && next.selimut) {
      playSfx('treeGrow', save.parent.sfxEnabled);
      speakIndonesian(`Wah, kasur ${child} sekarang rapi sekali! Kebiasaan bangun pagi selesai!`, {
        enabled: save.parent.ttsEnabled,
        isTK,
      });
    } else {
      speakIndonesian(`${label} sudah rapi!`, { enabled: save.parent.ttsEnabled, isTK });
    }
  };

  const handleSelectFood = (item: FoodOption) => {
    if (item.slot === 'jajan') {
      playSfx('tryAgain', save.parent.sfxEnabled);
      setFoodFeedback(item.hint);
      speakIndonesian(item.hint, { enabled: save.parent.ttsEnabled, isTK });
      return;
    }
    playSfx('success', save.parent.sfxEnabled);
    const next = { ...plate, [item.slot]: item };
    setPlate(next);
    setFoodFeedback(`${item.label} masuk ke piring! ${item.hint}`);
    if (next.pokok && next.lauk && next.sayur && next.buah && next.air) {
      playSfx('treeGrow', save.parent.sfxEnabled);
      speakIndonesian(`Hore! Piring Isi Piringku sudah lengkap dan bergizi seimbang!`, {
        enabled: save.parent.ttsEnabled,
        isTK,
      });
    }
  };

  const handleTapExercise = () => {
    if (exerciseDone) return;
    playSfx('tap', save.parent.sfxEnabled);
    setBounce(true);
    setTimeout(() => setBounce(false), 180);

    const nextTaps = moveTaps + 1;
    if (nextTaps >= 4) {
      playSfx('success', save.parent.sfxEnabled);
      const nextIdx = moveIdx + 1;
      setMoveIdx(nextIdx);
      setMoveTaps(0);
      if (nextIdx >= EXERCISE_MOVES.length) {
        playSfx('treeGrow', save.parent.sfxEnabled);
        speakIndonesian(`Hebat sekali ${child}! Olahraga ceria selesai, badan jadi sehat dan bugar!`, {
          enabled: save.parent.ttsEnabled,
          isTK,
        });
      } else {
        speakIndonesian(EXERCISE_MOVES[nextIdx].title, {
          enabled: save.parent.ttsEnabled,
          isTK,
        });
      }
    } else {
      setMoveTaps(nextTaps);
    }
  };

  const handleWorshipNext = () => {
    const next = worshipStep + 1;
    setWorshipStep(next);
    if (next >= worshipSteps.length) {
      playSfx('treeGrow', save.parent.sfxEnabled);
      speakIndonesian(`Alangkah tenangnya hati setelah berdoa dengan rapi di ${religionMeta.placeName}!`, {
        enabled: save.parent.ttsEnabled,
        isTK,
      });
    } else {
      playSfx('success', save.parent.sfxEnabled);
      speakIndonesian(`${worshipSteps[next].title}. ${worshipSteps[next].desc}`, {
        enabled: save.parent.ttsEnabled,
        isTK,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/55 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Aktivitas 7 Kebiasaan Anak Indonesia Hebat"
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border-[2.5px] border-[#4A2C1D] flex items-center justify-center text-[#D97706] shrink-0">
              {habit === 'bangun_pagi' && <BedDouble className="w-6 h-6" />}
              {habit === 'makan_sehat' && <Utensils className="w-6 h-6" />}
              {habit === 'berolahraga' && <Dumbbell className="w-6 h-6" />}
              {habit === 'beribadah' && <HeartHandshake className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#15803D]">
                7 Kebiasaan Anak Indonesia Hebat
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">
                {habit === 'bangun_pagi' && 'Bangun Pagi: Rapikan Kasur'}
                {habit === 'makan_sehat' && 'Sarapan: Isi Piringku'}
                {habit === 'berolahraga' && 'Olahraga Ceria di Lapangan'}
                {habit === 'beribadah' && religionMeta.prayerTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Tutup"
            className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* === 1. BANGUN PAGI: RAPIKAN KASUR === */}
        {habit === 'bangun_pagi' && (
          <div className="mt-5">
            <p className={`font-bold text-[#5C3A21] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
              Ketuk ketiga bagian kasur di bawah ini agar kamar {child} rapi sebelum berpetualang!
            </p>

            {/* Visual Kasur Interaktif */}
            <div className="mt-4 rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FEF3C7] p-5">
              <div className="rounded-2xl border-[3px] border-[#4A2C1D] bg-[#9A5B32] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleTapBed('bantal', 'Bantal')}
                  className={`storybook-btn min-h-[96px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-transform ${
                    bedItems.bantal
                      ? 'bg-[#DCFCE7] text-[#15803D] rotate-0'
                      : 'bg-[#FFFDF7] text-[#4A2C1D] -rotate-3'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">🛏️</span>
                  <span className="font-extrabold text-base">
                    {bedItems.bantal ? 'Bantal Rapi!' : 'Rapikan Bantal'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTapBed('guling', 'Guling')}
                  className={`storybook-btn min-h-[96px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-transform ${
                    bedItems.guling
                      ? 'bg-[#DCFCE7] text-[#15803D] rotate-0'
                      : 'bg-[#FEF9C3] text-[#4A2C1D] rotate-3'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">☁️</span>
                  <span className="font-extrabold text-base">
                    {bedItems.guling ? 'Guling Rapi!' : 'Susun Guling'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTapBed('selimut', 'Selimut')}
                  className={`storybook-btn min-h-[96px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-transform ${
                    bedItems.selimut
                      ? 'bg-[#DCFCE7] text-[#15803D] rotate-0'
                      : 'bg-[#DBEAFE] text-[#1D4ED8] -rotate-2'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">🟦</span>
                  <span className="font-extrabold text-base">
                    {bedItems.selimut ? 'Selimut Terlipat!' : 'Lipat Selimut'}
                  </span>
                </button>
              </div>
            </div>

            {bedDone && (
              <button
                type="button"
                onClick={() => onComplete('bangun_pagi')}
                className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <Sparkles className="w-6 h-6" />
                <span>Selesai! Pohon Kebaikan Tumbuh</span>
              </button>
            )}
          </div>
        )}

        {/* === 2. SARAPAN: ISI PIRINGKU === */}
        {habit === 'makan_sehat' && (
          <div className="mt-4">
            <div className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#FEF3C7] p-3.5 flex items-center justify-between gap-2">
              <p className={`font-bold text-[#4A2C1D] ${isTK ? 'text-lg' : 'text-base'}`}>
                {foodFeedback}
              </p>
              <button
                type="button"
                onClick={() => speakIndonesian(foodFeedback, { enabled: true, isTK })}
                aria-label="Bacakan panduan sarapan"
                className="storybook-btn min-h-[48px] min-w-[48px] rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Visual Piring 4 Bagian + Gelas Air */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="w-60 h-60 rounded-full border-[4px] border-[#4A2C1D] bg-[#FFFDF7] p-3 grid grid-cols-2 grid-rows-2 gap-2 shadow-[0_6px_0_#4A2C1D]">
                <div
                  className={`rounded-tl-full border-2 border-[#4A2C1D]/40 flex flex-col items-center justify-center p-2 text-center ${
                    plate.pokok ? 'bg-[#FEF08A]' : 'bg-[#FFF9EE]'
                  }`}
                >
                  <span className="text-2xl">{plate.pokok ? plate.pokok.emoji : '🍚'}</span>
                  <span className="text-xs font-extrabold text-[#4A2C1D]">
                    {plate.pokok ? plate.pokok.label : 'Makanan Pokok'}
                  </span>
                </div>
                <div
                  className={`rounded-tr-full border-2 border-[#4A2C1D]/40 flex flex-col items-center justify-center p-2 text-center ${
                    plate.sayur ? 'bg-[#BBF7D0]' : 'bg-[#FFF9EE]'
                  }`}
                >
                  <span className="text-2xl">{plate.sayur ? plate.sayur.emoji : '🥬'}</span>
                  <span className="text-xs font-extrabold text-[#4A2C1D]">
                    {plate.sayur ? plate.sayur.label : 'Sayuran'}
                  </span>
                </div>
                <div
                  className={`rounded-bl-full border-2 border-[#4A2C1D]/40 flex flex-col items-center justify-center p-2 text-center ${
                    plate.lauk ? 'bg-[#FED7AA]' : 'bg-[#FFF9EE]'
                  }`}
                >
                  <span className="text-2xl">{plate.lauk ? plate.lauk.emoji : '🐟'}</span>
                  <span className="text-xs font-extrabold text-[#4A2C1D]">
                    {plate.lauk ? plate.lauk.label : 'Lauk Pauk'}
                  </span>
                </div>
                <div
                  className={`rounded-br-full border-2 border-[#4A2C1D]/40 flex flex-col items-center justify-center p-2 text-center ${
                    plate.buah ? 'bg-[#FBCFE8]' : 'bg-[#FFF9EE]'
                  }`}
                >
                  <span className="text-2xl">{plate.buah ? plate.buah.emoji : '🍌'}</span>
                  <span className="text-xs font-extrabold text-[#4A2C1D]">
                    {plate.buah ? plate.buah.label : 'Buah Segar'}
                  </span>
                </div>
              </div>

              {/* Tombol Air Putih */}
              <button
                type="button"
                onClick={() => {
                  playSfx('success', save.parent.sfxEnabled);
                  setPlate((p) => ({ ...p, air: true }));
                  setFoodFeedback('Segelas air putih segar siap menemani sarapanmu!');
                }}
                className={`storybook-btn min-h-[84px] px-4 rounded-2xl flex flex-col items-center justify-center gap-1 ${
                  plate.air ? 'bg-[#DBEAFE] text-[#1D4ED8]' : 'bg-[#FFFDF7] text-[#4A2C1D]'
                }`}
              >
                <span className="text-3xl" aria-hidden="true">🥛</span>
                <span className="font-extrabold text-sm">
                  {plate.air ? 'Air Putih ✓' : '+ Air Putih'}
                </span>
              </button>
            </div>

            {/* Pilihan Makanan */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {FOOD_OPTIONS.map((item) => {
                const selected =
                  (item.slot === 'pokok' && plate.pokok?.id === item.id) ||
                  (item.slot === 'lauk' && plate.lauk?.id === item.id) ||
                  (item.slot === 'sayur' && plate.sayur?.id === item.id) ||
                  (item.slot === 'buah' && plate.buah?.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFood(item)}
                    className={`storybook-btn min-h-[68px] p-2.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center ${
                      selected ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FFFDF7] text-[#4A2C1D]'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                    <span className="text-xs sm:text-sm font-extrabold leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {plateDone && (
              <button
                type="button"
                onClick={() => onComplete('makan_sehat')}
                className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" />
                <span>Sarapan Bergizi Selesai!</span>
              </button>
            )}
          </div>
        )}

        {/* === 3. OLAHRAGA MINI-GAME DI LAPANGAN === */}
        {habit === 'berolahraga' && (
          <div className="mt-5 text-center">
            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#D1FAE5] p-6">
              <div
                className={`inline-flex transition-transform duration-150 ${
                  bounce ? '-translate-y-5 scale-110' : 'translate-y-0 scale-100'
                }`}
              >
                <ChibiAvatar
                  config={save.character}
                  expression={exerciseDone ? 'proud' : bounce ? 'happy' : 'neutral'}
                  size={126}
                />
              </div>

              {!exerciseDone ? (
                <>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#15803D] mt-2">
                    {EXERCISE_MOVES[moveIdx].title}
                  </h3>
                  <p className={`mt-1 font-bold text-[#4A2C1D] ${isTK ? 'text-xl' : 'text-lg'}`}>
                    {EXERCISE_MOVES[moveIdx].instruction}
                  </p>

                  {/* Hitungan 1-2-3-4 */}
                  <div className="mt-4 flex justify-center gap-3">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className={`w-12 h-12 rounded-2xl border-[3px] border-[#4A2C1D] flex items-center justify-center font-display text-2xl ${
                          moveTaps >= n ? 'bg-[#22C55E] text-white' : 'bg-[#FFFDF7] text-[#4A2C1D]'
                        }`}
                      >
                        {n}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleTapExercise}
                    className="storybook-btn mt-5 w-full min-h-[68px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display text-2xl sm:text-3xl"
                  >
                    {EXERCISE_MOVES[moveIdx].emoji} {EXERCISE_MOVES[moveIdx].btnLabel} ({moveTaps}/4)
                  </button>
                </>
              ) : (
                <>
                  <h3 className="font-display text-3xl text-[#15803D] mt-2">
                    Segar & Bugar, {child}!
                  </h3>
                  <p className="mt-1 font-bold text-lg text-[#4A2C1D]">
                    Kamu sudah menyelesaikan 3 gerakan olahraga di Lapangan Desa!
                  </p>
                  <button
                    type="button"
                    onClick={() => onComplete('berolahraga')}
                    className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl"
                  >
                    Kembali ke Desa Ceria
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* === 4. BERIBADAH / BERDOA SESUAI AGAMA === */}
        {habit === 'beribadah' && (
          <div className="mt-5 text-center">
            <div className="grid grid-cols-3 gap-2 mb-4">
              {worshipSteps.map((st, idx) => (
                <div
                  key={st.title}
                  className={`rounded-xl py-2 px-2 text-sm font-extrabold border-2 border-[#4A2C1D] ${
                    idx < worshipStep
                      ? 'bg-[#22C55E] text-white'
                      : idx === worshipStep
                        ? 'bg-[#FBBF24] text-[#4A2C1D]'
                        : 'bg-[#FFF9EE] text-[#704934]'
                  }`}
                >
                  {idx < worshipStep ? '✓ Selesai' : `Tahap ${idx + 1}`}
                </div>
              ))}
            </div>

            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#EFF6FF] p-6">
              <div className="inline-flex">
                <ChibiAvatar
                  config={save.character}
                  expression={worshipDone ? 'proud' : 'happy'}
                  size={112}
                />
              </div>

              {!worshipDone ? (
                <>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#1D4ED8] mt-3">
                    {worshipSteps[worshipStep].title}
                  </h3>
                  <p className={`mt-2 font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                    {worshipSteps[worshipStep].desc}
                  </p>
                  <button
                    type="button"
                    onClick={handleWorshipNext}
                    className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#2563EB] text-white font-display text-2xl"
                  >
                    {worshipSteps[worshipStep].btn}
                  </button>
                </>
              ) : (
                <>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#15803D] mt-3">
                    Hati Tenang & Penuh Syukur
                  </h3>
                  <p className="mt-2 font-bold text-lg text-[#4A2C1D]">
                    Hebat, {child}! Kamu sudah beribadah dan berdoa dengan tenang di{' '}
                    {religionMeta.placeName}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onComplete('beribadah')}
                    className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl"
                  >
                    Selesai & Kembali ke Desa
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
