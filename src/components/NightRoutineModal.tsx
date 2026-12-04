import React, { useEffect, useMemo, useState } from 'react';
import { BedDouble, Check, HeartHandshake, Moon, Sparkles, X } from 'lucide-react';
import { RELIGION_META, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';

interface Props {
  save: SaveData;
  onFinishSleep: () => void;
  onClose: () => void;
}

interface NightStep {
  id: 'brush' | 'pray' | 'sleep';
  title: string;
  desc: string;
  btnLabel: string;
}

export const NightRoutineModal: React.FC<Props> = ({ save, onFinishSleep, onClose }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const isTK = save.parent.grade === 'TK';
  const religionActive = save.parent.religion !== 'nonaktif';
  const relMeta = RELIGION_META[save.parent.religion];

  const steps: NightStep[] = useMemo(() => {
    const list: NightStep[] = [
      {
        id: 'brush',
        title: '1. Gosok Gigi Dulu',
        desc: 'Ayo bersihkan gigi sebelum tidur supaya gigi sehat dan bersih!',
        btnLabel: 'Sikat Gigi Sekarang',
      },
    ];

    if (religionActive) {
      list.push({
        id: 'pray',
        title: '2. Berdoa Sebelum Tidur',
        desc: `Mengucap syukur sesuai ajaran ${relMeta.label} atas hari yang menyenangkan dan berdoa agar tidur nyenyak.`,
        btnLabel: 'Berdoa dengan Tenang',
      });
    }

    list.push({
      id: 'sleep',
      title: `${list.length + 1}. Tidur Cepat`,
      desc: 'Tarik selimut hangatmu dan pejamkan mata. Besok kita berpetualang lagi!',
      btnLabel: 'Selamat Tidur',
    });

    return list;
  }, [religionActive, relMeta.label]);

  const current = steps[Math.min(stepIdx, steps.length - 1)];

  useEffect(() => {
    speakIndonesian(`${current.title}. ${current.desc}`, {
      enabled: save.parent.ttsEnabled,
      isTK,
    });
    return () => stopSpeaking();
  }, [current, save.parent.ttsEnabled, isTK]);

  const handleStepAction = () => {
    if (stepIdx < steps.length - 1) {
      playSfx('success', save.parent.sfxEnabled);
      setStepIdx(stepIdx + 1);
    } else {
      playSfx('night', save.parent.sfxEnabled);
      onFinishSleep();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-[#0F172A]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Rutinitas Tidur Malam"
    >
      <div className="storybook-card w-full max-w-lg rounded-3xl p-6 bg-[#1E293B] text-[#FFFDF7] border-[#FBBF24]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Moon className="w-7 h-7 text-[#FDE047]" />
            <h2 className="font-display text-2xl sm:text-3xl text-[#FEF9C3]">
              Waktunya Tidur Cepat
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Tutup"
            className="min-h-[52px] min-w-[52px] rounded-2xl bg-[#334155] border-2 border-[#FEF9C3]/40 text-white flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Indikator langkah */}
        <div
          className={`mt-5 grid gap-2 ${steps.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
        >
          {steps.map((st, idx) => (
            <div
              key={st.id}
              className={`rounded-xl py-2 px-2 text-center text-sm font-extrabold border-2 ${
                idx < stepIdx
                  ? 'bg-[#22C55E] text-white border-[#14532D]'
                  : idx === stepIdx
                    ? 'bg-[#FBBF24] text-[#4A2C1D] border-[#4A2C1D]'
                    : 'bg-[#334155] text-[#CBD5E1] border-[#475569]'
              }`}
            >
              {idx < stepIdx ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="w-4 h-4" /> Selesai
                </span>
              ) : (
                `Langkah ${idx + 1}`
              )}
            </div>
          ))}
        </div>

        {/* Kartu Langkah Aktif */}
        <div className="mt-5 rounded-3xl bg-[#0F172A]/60 border-2 border-[#FDE047]/40 p-6 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#FBBF24] border-[3px] border-[#4A2C1D] text-[#4A2C1D] flex items-center justify-center">
            {current.id === 'brush' && <Sparkles className="w-10 h-10" />}
            {current.id === 'pray' && <HeartHandshake className="w-10 h-10" />}
            {current.id === 'sleep' && <BedDouble className="w-10 h-10" />}
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-[#FDE047] mt-4">
            {current.title}
          </h3>
          <p className={`mt-2 font-bold text-[#F1F5F9] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
            {current.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={handleStepAction}
          className="storybook-btn mt-6 w-full min-h-[64px] rounded-2xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#4A2C1D] font-display text-2xl"
        >
          {current.btnLabel}
        </button>
      </div>
    </div>
  );
};
