import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Bike, BookHeart, Gift, Shirt, Sparkles, Star } from 'lucide-react';
import { GrowthStageMeta, RewardMeta } from '../data/progression';
import { OutfitStyle, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  save: SaveData;
  stage: GrowthStageMeta | null;
  rewards: RewardMeta[];
  onEquipOutfit: (style: OutfitStyle) => void;
  onStartRidingBike: () => void;
  onOpenAlbum: () => void;
  onClose: () => void;
}

const CONFETTI_SPOTS = [
  { left: '8%', top: '10%', color: '#FBBF24', delay: 0 },
  { left: '22%', top: '6%', color: '#22C55E', delay: 0.12 },
  { left: '78%', top: '8%', color: '#F97316', delay: 0.18 },
  { left: '90%', top: '14%', color: '#38BDF8', delay: 0.08 },
  { left: '14%', top: '26%', color: '#EC4899', delay: 0.22 },
  { left: '85%', top: '28%', color: '#A855F7', delay: 0.15 },
];

export const GrowthCelebrationModal: React.FC<Props> = ({
  save,
  stage,
  rewards,
  onEquipOutfit,
  onStartRidingBike,
  onOpenAlbum,
  onClose,
}) => {
  const isTK = save.parent.grade === 'TK';
  const reducedMotion = Boolean(save.parent.reducedMotion);
  const hasBikeReward = rewards.some((r) => r.id === 'sepeda');

  const previewCharacter = stage
    ? { ...save.character, outfitStyle: stage.unlocksOutfit }
    : save.character;

  useEffect(() => {
    playSfx('success', save.parent.sfxEnabled);

    const parts: string[] = [];
    if (stage) {
      parts.push(
        `Selamat, ${save.character.nickname}! ${stage.celebrationMessage} Baju barumu ${stage.outfitLabel} sudah terbuka!`
      );
    }
    if (rewards.length > 0) {
      const rewardNames = rewards.map((r) => r.title).join(' dan ');
      parts.push(`Hore! Kamu juga membuka hadiah baru: ${rewardNames}!`);
    }

    if (parts.length > 0) {
      speakIndonesian(parts.join(' '), { enabled: save.parent.ttsEnabled, isTK });
    }
    return () => stopSpeaking();
  }, [stage, rewards, save.character.nickname, save.parent.sfxEnabled, save.parent.ttsEnabled, isTK]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Perayaan Tumbuh Hebat"
    >
      <motion.div
        initial={reducedMotion ? false : { scale: 0.86, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 20 }}
        className="relative storybook-card w-full max-w-lg rounded-3xl p-6 sm:p-7 text-center bg-[#FFFDF7] max-h-[90dvh] overflow-y-auto overflow-x-hidden"
      >
        {/* Bintang & Konfeti Animasi */}
        {CONFETTI_SPOTS.map((spot, idx) => (
          <motion.div
            key={idx}
            initial={reducedMotion ? false : { y: -12, scale: 0.5, opacity: 0 }}
            animate={
              reducedMotion
                ? { y: 0, scale: 1, opacity: 0.85 }
                : { y: [0, -10, 0], scale: [0.9, 1.2, 0.95], opacity: 1 }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.2,
                    repeat: Infinity,
                    delay: spot.delay,
                    ease: 'easeInOut',
                  }
            }
            style={{ left: spot.left, top: spot.top, color: spot.color }}
            className="absolute pointer-events-none"
          >
            <Star className="w-6 h-6 fill-current" />
          </motion.div>
        ))}

        {/* Tajuk Perayaan */}
        <div className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#D97706]">
          <Sparkles className="w-5 h-5" />
          <span>{stage ? 'Naik Tahap Tumbuh!' : 'Hadiah Baru Terbuka!'}</span>
          <Sparkles className="w-5 h-5" />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-1">
          {stage ? `Selamat, ${stage.title}!` : `Hore, ${save.character.nickname}!`}
        </h2>

        {/* Avatar Chibi dengan Baju Baru & Animasi Gembira */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
          transition={
            reducedMotion ? { duration: 0 } : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="mt-4 flex justify-center"
        >
          <div className="w-32 h-32 rounded-3xl bg-[#FEF3C7] border-[3px] border-[#4A2C1D] flex items-center justify-center shadow-[0_4px_0_#4A2C1D]">
            <ChibiAvatar config={previewCharacter} expression="proud" size={116} />
          </div>
        </motion.div>

        {/* Detail Tahap Tumbuh & Baju Baru */}
        {stage && (
          <div className="mt-4 rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#DCFCE7] p-4 text-left">
            <div className="flex items-center gap-2 font-extrabold text-[#15803D] text-base">
              <Award className="w-5 h-5 shrink-0" />
              <span>Tahap Tumbuh: {stage.title}</span>
            </div>
            <p className={`mt-1 font-bold text-[#4A2C1D] ${isTK ? 'text-lg' : 'text-base'}`}>
              {stage.celebrationMessage}
            </p>
            <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-white/85 border-2 border-[#4A2C1D]/20 px-3 py-2 text-sm font-extrabold text-[#4A2C1D]">
              <Shirt className="w-5 h-5 text-[#F97316] shrink-0" />
              <span>Baju Baru Terbuka: {stage.outfitLabel}</span>
            </div>
          </div>
        )}

        {/* Daftar Hadiah Baru Terbuka */}
        {rewards.length > 0 && (
          <div className="mt-4 space-y-2.5 text-left">
            <div className="flex items-center gap-2 font-extrabold text-base text-[#C2410C]">
              <Gift className="w-5 h-5 shrink-0" />
              <span>Hadiah Baru di Desa Ceria:</span>
            </div>
            {rewards.map((rw) => (
              <div
                key={rw.id}
                className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#FEF3C7] p-3.5 flex items-start gap-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#4A2C1D] flex items-center justify-center text-2xl shrink-0">
                  {rw.emoji}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-xl text-[#4A2C1D] leading-tight">
                    {rw.title}
                  </div>
                  <p className="text-sm font-bold text-[#5C3A21] mt-0.5">{rw.shortBenefit}</p>
                  <p className="text-xs font-extrabold text-[#B45309] mt-1">
                    Lokasi: {rw.locationHint}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tombol Aksi Cepat (>= 56px) */}
        <div className="mt-5 flex flex-col gap-2.5">
          {stage && save.character.outfitStyle !== stage.unlocksOutfit && (
            <button
              type="button"
              onClick={() => {
                playSfx('success', save.parent.sfxEnabled);
                onEquipOutfit(stage.unlocksOutfit);
              }}
              className="storybook-btn w-full min-h-[60px] px-4 rounded-2xl bg-[#22C55E] text-white font-display text-xl sm:text-2xl flex items-center justify-center gap-2"
            >
              <Shirt className="w-6 h-6 shrink-0" />
              <span>Pakai {stage.outfitLabel}!</span>
            </button>
          )}

          {hasBikeReward && !save.progression.ridingBike && (
            <button
              type="button"
              onClick={() => {
                playSfx('success', save.parent.sfxEnabled);
                onStartRidingBike();
              }}
              className="storybook-btn w-full min-h-[60px] px-4 rounded-2xl bg-[#F97316] text-white font-display text-xl sm:text-2xl flex items-center justify-center gap-2"
            >
              <Bike className="w-6 h-6 shrink-0" />
              <span>Naik Sepeda Sekarang!</span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onOpenAlbum();
              }}
              className="storybook-btn min-h-[56px] px-4 rounded-2xl bg-[#FBBF24] text-[#4A2C1D] font-extrabold text-base flex items-center justify-center gap-2"
            >
              <BookHeart className="w-5 h-5 shrink-0" />
              <span>Album Tumbuhku</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onClose();
              }}
              className="storybook-btn min-h-[56px] px-4 rounded-2xl bg-[#FFF9EE] text-[#4A2C1D] font-extrabold text-base flex items-center justify-center"
            >
              Lanjut Bermain
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
