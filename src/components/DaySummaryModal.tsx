import React, { useEffect } from 'react';
import { Heart, Sprout, Sun, Sunrise } from 'lucide-react';
import { getGrowthStageMeta, MAX_TREE_LEVEL } from '../data/progression';
import { SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  save: SaveData;
  onStartNewDay: () => void;
}

export const DaySummaryModal: React.FC<Props> = ({ save, onStartNewDay }) => {
  const isTK = save.parent.grade === 'TK';

  useEffect(() => {
    speakIndonesian(
      `Sesi hari ke ${save.session.dayNumber} selesai! Hebat sekali, ${save.character.nickname}, kamu sudah belajar, bersikap santun, dan tidur tepat waktu. Sekarang waktunya istirahat atau bermain bersama keluarga di dunia nyata!`,
      { enabled: save.parent.ttsEnabled, isTK }
    );
    return () => stopSpeaking();
  }, [save.character.nickname, save.parent.ttsEnabled, save.session.dayNumber, isTK]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sesi Hari Ini Selesai"
    >
      <div className="storybook-card w-full max-w-xl rounded-3xl p-6 sm:p-8 text-center bg-[#FFFDF7]">
        <div className="inline-flex items-center gap-2 text-base font-extrabold text-[#D97706]">
          <Sunrise className="w-5 h-5" />
          <span>Hari ke-{save.session.dayNumber} Selesai</span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-1">
          Hebat, {save.character.nickname}!
        </h2>

        <div className="mt-4 flex justify-center">
          <div className="w-28 h-28 rounded-3xl bg-[#FEF3C7] border-[3px] border-[#4A2C1D] flex items-center justify-center">
            <ChibiAvatar config={save.character} expression="proud" size={104} />
          </div>
        </div>

        <p className={`mt-4 font-bold text-[#5C3A21] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
          Kamu sudah gosok gigi, berdoa, dan tidur cepat. Progres pohonmu tersimpan aman dan tidak
          akan pernah berkurang!
        </p>

        {/* Ringkasan 2 Pohon (10 Tingkat) */}
        <div className="mt-5 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#DCFCE7] p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#15803D]">
              <Sprout className="w-5 h-5" />
              <span>Pohon Ilmu</span>
            </div>
            <div className="font-display text-3xl text-[#4A2C1D] mt-1">
              Lv.{Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel)}/{MAX_TREE_LEVEL}
            </div>
            <div className="text-sm font-bold text-[#166534]">
              {save.session.completedMissionsToday.length} misi belajar hari ini
            </div>
          </div>

          <div className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#FFEDD5] p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#C2410C]">
              <Heart className="w-5 h-5" />
              <span>Pohon Kebaikan</span>
            </div>
            <div className="font-display text-3xl text-[#4A2C1D] mt-1">
              Lv.{Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel)}/{MAX_TREE_LEVEL}
            </div>
            <div className="text-sm font-bold text-[#9A3412]">
              {save.session.completedAdabToday.length} sikap santun hari ini
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FEF9C3] px-4 py-2.5 text-sm font-extrabold text-[#4A2C1D]">
          Tahap Tumbuh: {getGrowthStageMeta(save.progression.growthStage).title} · 7 Kebiasaan:{' '}
          {save.session.completedHabitsToday.length}/
          {save.parent.religion === 'nonaktif' ? 6 : 7} hari ini!
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('success', save.parent.sfxEnabled);
            onStartNewDay();
          }}
          className="storybook-btn mt-6 w-full min-h-[64px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display text-2xl flex items-center justify-center gap-2.5"
        >
          <Sun className="w-6 h-6" />
          <span>Mulai Hari Baru (Hari ke-{save.session.dayNumber + 1})</span>
        </button>
      </div>
    </div>
  );
};
