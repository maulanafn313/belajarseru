import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Loader2, Sprout, Volume2, X } from 'lucide-react';
import { generateMarbleMathSession } from '../data/mathGenerator';
import { NPC_PROFILES } from '../data/npcs';
import { FacialExpression, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { requestTutorHint } from '../utils/tutorApi';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  save: SaveData;
  onComplete: (correctCount: number) => void;
  onTopicMistake?: (topicTag: string) => void;
  onClose: () => void;
}

export const MathMissionModal: React.FC<Props> = ({
  save,
  onComplete,
  onTopicMistake,
  onClose,
}) => {
  const isTK = save.parent.grade === 'TK';
  const problems = useMemo(() => generateMarbleMathSession(3, isTK), [isTK]);

  const [stage, setStage] = useState<'example' | 'play' | 'done'>('example');
  const [index, setIndex] = useState(0);
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);
  const [tappedMarbles, setTappedMarbles] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string>('');
  const [loadingHint, setLoadingHint] = useState(false);
  const [tutorExpression, setTutorExpression] = useState<FacialExpression>('happy');
  const [solvedCurrent, setSolvedCurrent] = useState(false);

  const current = problems[index];

  useEffect(() => {
    if (stage === 'example') {
      speakIndonesian(
        'Ayo belajar menghitung kelereng bersama Raka! Lihat contoh dulu: 4 kelereng biru ditambah 3 kelereng oranye. Kalau digabung, jumlahnya ada 7 kelereng!',
        { enabled: save.parent.ttsEnabled, isTK }
      );
    } else if (stage === 'play' && current) {
      speakIndonesian(current.story, { enabled: save.parent.ttsEnabled, isTK });
    } else if (stage === 'done') {
      speakIndonesian(
        'Hebat sekali! Kamu berhasil membantu Raka menghitung semua kelereng! Pohon Ilmu di halaman rumah tumbuh lebih subur!',
        { enabled: save.parent.ttsEnabled, isTK }
      );
    }
    return () => stopSpeaking();
  }, [stage, index, current, save.parent.ttsEnabled, isTK]);

  const handleTapMarble = (marbleKey: number) => {
    playSfx('marble', save.parent.sfxEnabled);
    setTappedMarbles((prev) => {
      if (prev.includes(marbleKey)) return prev;
      const next = [...prev, marbleKey];
      speakIndonesian(String(next.length), { enabled: save.parent.ttsEnabled, isTK });
      return next;
    });
  };

  const handlePickChoice = async (choice: number) => {
    if (solvedCurrent || loadingHint || !current) return;

    if (choice === current.answer) {
      playSfx('success', save.parent.sfxEnabled);
      setSolvedCurrent(true);
      setTutorExpression('proud');
      const praise = `Benar sekali! Usahamu teliti, ${current.a} ditambah ${current.b} sama dengan ${current.answer} kelereng!`;
      setFeedback(praise);
      speakIndonesian(praise, { enabled: save.parent.ttsEnabled, isTK });
    } else {
      playSfx('tryAgain', save.parent.sfxEnabled);
      const nextAttempts = attemptsOnCurrent + 1;
      setAttemptsOnCurrent(nextAttempts);
      onTopicMistake?.('Penjumlahan Kelereng sampai 20');

      setLoadingHint(true);
      setFeedback('');
      const hint = await requestTutorHint({
        grade: save.parent.grade,
        misi: 'Hitung Kelereng di Taman',
        soal: current.story,
        kunci: String(current.answer),
        jawaban: String(choice),
        percobaan: nextAttempts,
        peranTutor: `${save.parent.fatherCall} / Bu Guru`,
        fallbackHints: {
          attempt1: current.hint1,
          attempt2: current.hint2Steps,
          attempt3: `Contoh mirip: ${current.similarExample.x} + ${current.similarExample.y} = ${current.similarExample.sum}. Yuk coba hitung lagi ya!`,
        },
      });

      setLoadingHint(false);
      setTutorExpression(hint.facialExpression);
      setFeedback(hint.pesan);
      speakIndonesian(hint.pesan, { enabled: save.parent.ttsEnabled, isTK });
    }
  };

  const handleNext = () => {
    playSfx('tap', save.parent.sfxEnabled);
    if (index + 1 < problems.length) {
      setIndex(index + 1);
      setAttemptsOnCurrent(0);
      setTappedMarbles([]);
      setFeedback('');
      setSolvedCurrent(false);
    } else {
      playSfx('treeGrow', save.parent.sfxEnabled);
      setStage('done');
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Misi Menghitung Kelereng"
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#2563EB]">
              Misi Belajar Matematika · Fase A (Penjumlahan ≤ 20)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">
              Hitung Kelereng di Taman
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Tutup misi"
            className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* TAHAP 0: CONTOH LANGKAH DEMI LANGKAH (Konkret -> Gambar -> Simbol) */}
        {stage === 'example' && (
          <div className="mt-5">
            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FEF9C3] p-5">
              <div className="flex items-center gap-3">
                <ChibiAvatar config={NPC_PROFILES.raka.appearance} expression="happy" size={72} />
                <p className={`font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                  Lihat contoh dulu ya! Raka punya <strong>4 kelereng biru</strong> dan{' '}
                  <strong>3 kelereng oranye</strong>.
                </p>
              </div>

              {/* Visual Konkret & Gambar */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 bg-[#FFFDF7] rounded-2xl border-2 border-[#4A2C1D]/25 p-4">
                <div className="flex flex-wrap gap-2 justify-center">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={`exA_${n}`}
                      className="w-11 h-11 rounded-full bg-[#2563EB] border-[3px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center shadow-inner"
                    >
                      {n}
                    </span>
                  ))}
                </div>
                <span className="font-display text-3xl text-[#4A2C1D]">+</span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[5, 6, 7].map((n) => (
                    <span
                      key={`exB_${n}`}
                      className="w-11 h-11 rounded-full bg-[#F97316] border-[3px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center shadow-inner"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* Simbol Matematika */}
              <div className="mt-4 text-center font-display text-3xl sm:text-4xl text-[#4A2C1D] tabular-nums">
                4 + 3 = <span className="text-[#16A34A]">7</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                setStage('play');
              }}
              className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-2xl flex items-center justify-center gap-2"
            >
              <span>Aku Mengerti, Ayo Coba!</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* TAHAP 1: SOAL INTERAKTIF */}
        {stage === 'play' && current && (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-base font-extrabold text-[#704934]">
              <span>
                Soal {index + 1} dari {problems.length}
              </span>
              <button
                type="button"
                onClick={() => speakIndonesian(current.story, { enabled: true, isTK })}
                className="storybook-btn min-h-[48px] px-4 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center gap-2"
              >
                <Volume2 className="w-5 h-5" />
                <span>Dengar Soal</span>
              </button>
            </div>

            <p className={`mt-3 font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg sm:text-xl'}`}>
              {current.story}
            </p>
            <p className="mt-1 text-sm font-bold text-[#704934]">
              Tip: Kamu boleh mengetuk kelereng di bawah untuk menghitung satu per satu! ({tappedMarbles.length} terhitung)
            </p>

            {/* Area Kelereng Konkret yang Bisa Diketuk */}
            <div className="mt-3 rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FFF9EE] p-4">
              <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3">
                {/* Kantong A */}
                <div className="sm:col-span-5 rounded-2xl bg-[#FFFDF7] border-2 border-[#4A2C1D]/20 p-3">
                  <div className="text-center text-sm font-extrabold text-[#704934] mb-2">
                    {current.a} kelereng {current.colorA.name}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: current.a }).map((_, idx) => {
                      const key = idx + 1;
                      const order = tappedMarbles.indexOf(key);
                      const counted = order !== -1;
                      return (
                        <button
                          key={`mA_${key}`}
                          type="button"
                          onClick={() => handleTapMarble(key)}
                          aria-label={`Kelereng ${current.colorA.name} ${idx + 1}`}
                          style={{ backgroundColor: current.colorA.hex }}
                          className={`w-11 h-11 rounded-full border-[3px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center transition-transform active:scale-95 ${
                            counted ? 'ring-4 ring-[#FBBF24] scale-105' : ''
                          }`}
                        >
                          {counted ? order + 1 : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-1 text-center font-display text-3xl text-[#4A2C1D]">+</div>

                {/* Kantong B */}
                <div className="sm:col-span-5 rounded-2xl bg-[#FFFDF7] border-2 border-[#4A2C1D]/20 p-3">
                  <div className="text-center text-sm font-extrabold text-[#704934] mb-2">
                    {current.b} kelereng {current.colorB.name}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: current.b }).map((_, idx) => {
                      const key = 100 + idx + 1;
                      const order = tappedMarbles.indexOf(key);
                      const counted = order !== -1;
                      return (
                        <button
                          key={`mB_${key}`}
                          type="button"
                          onClick={() => handleTapMarble(key)}
                          aria-label={`Kelereng ${current.colorB.name} ${idx + 1}`}
                          style={{ backgroundColor: current.colorB.hex }}
                          className={`w-11 h-11 rounded-full border-[3px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center transition-transform active:scale-95 ${
                            counted ? 'ring-4 ring-[#FBBF24] scale-105' : ''
                          }`}
                        >
                          {counted ? order + 1 : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Persamaan Simbol */}
              <div className="mt-4 text-center font-display text-3xl sm:text-4xl text-[#4A2C1D] tabular-nums">
                {current.a} + {current.b} ={' '}
                <span className={solvedCurrent ? 'text-[#16A34A]' : 'text-[#F97316]'}>
                  {solvedCurrent ? current.answer : '?'}
                </span>
              </div>
            </div>

            {/* Umpan Balik / Tutor AI & Bantuan Bertingkat */}
            {(loadingHint || feedback) && (
              <div
                className={`mt-4 rounded-2xl border-[2.5px] border-[#4A2C1D] p-3.5 sm:p-4 flex items-center gap-3.5 ${
                  solvedCurrent ? 'bg-[#DCFCE7]' : 'bg-[#FEF3C7]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#FFFDF7] border-2 border-[#4A2C1D] flex items-center justify-center shrink-0">
                  <ChibiAvatar
                    config={NPC_PROFILES.guru.appearance}
                    expression={loadingHint ? 'neutral' : tutorExpression}
                    size={58}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  {loadingHint ? (
                    <div className="flex items-center gap-2 font-extrabold text-[#704934]">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Menyiapkan petunjuk ramah...</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      {solvedCurrent ? (
                        <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-6 h-6 text-[#D97706] shrink-0 mt-0.5" />
                      )}
                      <div className="text-base sm:text-lg font-bold text-[#4A2C1D]">{feedback}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pilihan Jawaban Besar (min 60px) */}
            {!solvedCurrent ? (
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {current.choices.map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={loadingHint}
                    onClick={() => handlePickChoice(val)}
                    className="storybook-btn min-h-[64px] rounded-2xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#4A2C1D] font-display text-3xl tabular-nums disabled:opacity-60"
                  >
                    {val}
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <span>{index + 1 < problems.length ? 'Soal Berikutnya' : 'Lihat Hasilnya!'}</span>
                <ArrowRight className="w-6 h-6" />
              </button>
            )}
          </div>
        )}

        {/* TAHAP 2: SELESAI & POHON ILMU TUMBUH */}
        {stage === 'done' && (
          <div className="mt-5 text-center">
            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#DCFCE7] p-6 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#22C55E] border-[3px] border-[#4A2C1D] flex items-center justify-center text-white">
                <Sprout className="w-11 h-11" />
              </div>
              <h3 className="font-display text-3xl text-[#15803D] mt-4">
                Pohon Ilmu Tumbuh +1 Tingkat!
              </h3>
              <p className={`mt-2 font-bold text-[#4A2C1D] max-w-md ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                Keren sekali, {save.character.nickname}! Kamu sudah menghitung kelereng dengan teliti bersama Raka.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onComplete(problems.length)}
              className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#F97316] text-white font-display text-2xl"
            >
              Kembali ke Desa Ceria
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
