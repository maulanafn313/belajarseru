import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Loader2, Sprout, Volume2, X } from 'lucide-react';
import {
  generateTKColorShapeSession,
  TK_COLORS,
  TK_SHAPES,
  TKColorId,
  TKShapeId,
} from '../data/tkColorShapeData';
import { SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { requestTutorHint } from '../utils/tutorApi';

interface Props {
  save: SaveData;
  onComplete: (correctCount: number) => void;
  onTopicMistake?: (topicTag: string) => void;
  onClose: () => void;
}

const ShapeBlockSVG: React.FC<{ shape: TKShapeId; color: TKColorId; size?: number }> = ({
  shape,
  color,
  size = 72,
}) => {
  const fill = TK_COLORS[color].hex;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      {shape === 'lingkaran' && (
        <circle cx="40" cy="40" r="30" fill={fill} stroke="#4A2C1D" strokeWidth="5" />
      )}
      {shape === 'persegi' && (
        <rect x="12" y="12" width="56" height="56" rx="10" fill={fill} stroke="#4A2C1D" strokeWidth="5" />
      )}
      {shape === 'segitiga' && (
        <path
          d="M40 10 L70 66 L10 66 Z"
          fill={fill}
          stroke="#4A2C1D"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
      {shape === 'bintang' && (
        <path
          d="M40 8 L49 28 L71 30 L54 45 L59 67 L40 55 L21 67 L26 45 L9 30 L31 28 Z"
          fill={fill}
          stroke="#4A2C1D"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const TKMissionModal: React.FC<Props> = ({
  save,
  onComplete,
  onTopicMistake,
  onClose,
}) => {
  const rounds = useMemo(() => generateTKColorShapeSession(), []);
  const [roundIdx, setRoundIdx] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [gentleHint, setGentleHint] = useState('');
  const [done, setDone] = useState(false);

  const current = rounds[roundIdx];

  useEffect(() => {
    if (done) {
      speakIndonesian(
        'Hore! Semua mainan sudah rapi! Kamu hebat sekali berusaha mengenal warna dan bentuk. Pohon Ilmu tumbuh lebih besar!',
        { enabled: save.parent.ttsEnabled, isTK: true }
      );
    } else if (current) {
      speakIndonesian(current.spokenPrompt, { enabled: save.parent.ttsEnabled, isTK: true });
    }
    return () => stopSpeaking();
  }, [done, roundIdx, current, save.parent.ttsEnabled]);

  const handleChoose = async (opt: { color: TKColorId; shape: TKShapeId; isCorrect: boolean }) => {
    if (solved || loadingHint) return;
    if (opt.isCorrect) {
      playSfx('success', save.parent.sfxEnabled);
      setSolved(true);
      const praise = `Hore, tepat sekali! Itu ${TK_SHAPES[current.targetShape].label} warna ${TK_COLORS[current.targetColor].label}!`;
      setGentleHint(praise);
      speakIndonesian(praise, { enabled: save.parent.ttsEnabled, isTK: true });
    } else {
      playSfx('tryAgain', save.parent.sfxEnabled);
      const nextAttempt = attempts + 1;
      setAttempts(nextAttempt);
      onTopicMistake?.('Mengenal Warna & Bentuk di Rumah');

      setLoadingHint(true);
      const targetDesc = `${TK_SHAPES[current.targetShape].label} ${TK_COLORS[current.targetColor].label}`;
      const pickedDesc = `${TK_SHAPES[opt.shape].label} ${TK_COLORS[opt.color].label}`;

      const hint = await requestTutorHint({
        grade: 'TK',
        misi: 'Rapikan Mainan Warna & Bentuk di Rumah',
        soal: current.spokenPrompt,
        kunci: targetDesc,
        jawaban: pickedDesc,
        percobaan: nextAttempt,
        peranTutor: save.parent.motherCall,
        fallbackHints: {
          attempt1: current.hintPrompt,
          attempt2: `Lihat gambar mainan di kotak atas. Cari yang sama ya!`,
          attempt3: `Contoh mirip: bola merah dipasangkan dengan merah. Yuk coba lagi!`,
        },
      });

      setLoadingHint(false);
      setGentleHint(hint.pesan);
      speakIndonesian(hint.pesan, { enabled: save.parent.ttsEnabled, isTK: true });
    }
  };

  const handleNext = () => {
    playSfx('tap', save.parent.sfxEnabled);
    if (roundIdx + 1 < rounds.length) {
      setRoundIdx(roundIdx + 1);
      setAttempts(0);
      setSolved(false);
      setGentleHint('');
    } else {
      playSfx('treeGrow', save.parent.sfxEnabled);
      setDone(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Misi TK Mengenal Warna dan Bentuk"
    >
      <div className="storybook-card w-full max-w-xl rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#16A34A]">
              Misi Bermain TK · Fase Fondasi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">
              Rapikan Warna & Bentuk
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

        {!done && current ? (
          <div className="mt-4">
            {/* Progres titik bulat besar untuk TK */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {rounds.map((r, i) => (
                  <span
                    key={r.id}
                    className={`w-5 h-5 rounded-full border-2 border-[#4A2C1D] ${
                      i < roundIdx
                        ? 'bg-[#22C55E]'
                        : i === roundIdx
                          ? 'bg-[#FBBF24]'
                          : 'bg-[#FFF9EE]'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => speakIndonesian(current.spokenPrompt, { enabled: true, isTK: true })}
                className="storybook-btn min-h-[56px] px-4 rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] font-extrabold text-lg flex items-center gap-2"
              >
                <Volume2 className="w-6 h-6" />
                <span>Dengar</span>
              </button>
            </div>

            {/* Keranjang Contoh Besar (Visual-first, tanpa perlu membaca) */}
            <div className="mt-4 rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FEF3C7] p-5 flex flex-col items-center text-center">
              <div className="w-28 h-28 rounded-3xl bg-[#FFFDF7] border-[3px] border-[#4A2C1D] flex items-center justify-center">
                <ShapeBlockSVG shape={current.targetShape} color={current.targetColor} size={86} />
              </div>
              <p className="mt-3 mode-tk-text font-extrabold text-[#4A2C1D]">
                {current.mode === 'warna'
                  ? `Cari warna ${TK_COLORS[current.targetColor].label}`
                  : current.mode === 'bentuk'
                    ? `Cari bentuk ${TK_SHAPES[current.targetShape].label}`
                    : `${TK_SHAPES[current.targetShape].label} ${TK_COLORS[current.targetColor].label}`}
              </p>
            </div>

            {(loadingHint || gentleHint) && (
              <div
                className={`mt-4 rounded-2xl border-[2.5px] border-[#4A2C1D] p-4 font-extrabold text-center mode-tk-text flex items-center justify-center gap-2 ${
                  solved ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FFF9EE] text-[#4A2C1D]'
                }`}
              >
                {loadingHint ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin text-[#D97706]" />
                    <span>Sebentar ya, menyiapkan petunjuk...</span>
                  </>
                ) : (
                  <span>{gentleHint}</span>
                )}
              </div>
            )}

            {/* 3 Tombol Mainan Besar */}
            <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
              {current.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={loadingHint}
                  onClick={() => handleChoose(opt)}
                  aria-label={`${TK_SHAPES[opt.shape].label} ${TK_COLORS[opt.color].label}`}
                  className={`storybook-btn min-h-[118px] rounded-3xl flex flex-col items-center justify-center p-3 disabled:opacity-60 ${
                    solved && opt.isCorrect
                      ? 'bg-[#DCFCE7] ring-4 ring-[#22C55E]'
                      : 'bg-[#FFFDF7] hover:bg-[#FEF9C3]'
                  }`}
                >
                  <ShapeBlockSVG shape={opt.shape} color={opt.color} size={74} />
                </button>
              ))}
            </div>

            {solved && (
              <button
                type="button"
                onClick={handleNext}
                className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <span>{roundIdx + 1 < rounds.length ? 'Lanjut Main!' : 'Selesai!'}</span>
                <ArrowRight className="w-6 h-6" />
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 text-center">
            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#DCFCE7] p-6 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#22C55E] border-[3px] border-[#4A2C1D] flex items-center justify-center text-white">
                <Sprout className="w-11 h-11" />
              </div>
              <h3 className="font-display text-3xl text-[#15803D] mt-4">
                Pohon Ilmu Tumbuh +1!
              </h3>
              <p className="mt-2 mode-tk-text font-bold text-[#4A2C1D]">
                Hore, {save.character.nickname}! Mainan warna dan bentuk sudah rapi semua!
              </p>
            </div>
            <button
              type="button"
              onClick={() => onComplete(rounds.length)}
              className="storybook-btn mt-5 w-full min-h-[64px] rounded-2xl bg-[#F97316] text-white font-display text-2xl"
            >
              Kembali ke Desa Ceria
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
