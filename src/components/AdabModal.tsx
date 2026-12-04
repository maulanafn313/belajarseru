import React, { useEffect, useState } from 'react';
import { HandHeart, Heart, MessageCircleQuestion, RotateCcw, Smile, Volume2, X } from 'lucide-react';
import { AdabChoice, AdabIconKey, getAdabScenario } from '../data/adabScenarios';
import { NPC_PROFILES } from '../data/npcs';
import { AdabId, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  adabId: AdabId;
  save: SaveData;
  onComplete: (adabId: AdabId, attempts: number) => void;
  onClose: () => void;
}

const ChoiceIllustration: React.FC<{ icon: AdabIconKey }> = ({ icon }) => {
  switch (icon) {
    case 'greet':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="10" y="8" width="28" height="48" rx="6" fill="#FDE68A" stroke="#4A2C1D" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="3" fill="#4A2C1D" />
          <circle cx="48" cy="24" r="10" fill="#22C55E" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M44 24 L47 27 L53 21" stroke="#FFFDF7" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'rush':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <path d="M12 24 L40 24 M18 34 L46 34 M12 44 L36 44" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
          <circle cx="48" cy="26" r="10" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="3.5" />
        </svg>
      );
    case 'shout':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <path d="M12 28 L34 18 L34 46 L12 36 Z" fill="#FB923C" stroke="#4A2C1D" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M42 22 L52 16 M44 32 L54 32 M42 42 L52 48" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'ask_polite':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="24" cy="38" r="14" fill="#FFFDF7" stroke="#4A2C1D" strokeWidth="3.5" />
          <circle cx="24" cy="38" r="5" fill="#2563EB" />
          <path d="M36 14 H56 V30 H44 L36 36 Z" fill="#DCFCE7" stroke="#4A2C1D" strokeWidth="3" strokeLinejoin="round" />
          <path d="M43 22 Q46 25 49 22" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'grab':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="40" cy="36" r="14" fill="#FFFDF7" stroke="#4A2C1D" strokeWidth="3.5" />
          <path d="M10 30 Q22 24 30 34" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="20" r="5" fill="#FDE68A" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'queue_wait':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="16" cy="24" r="6" fill="#FDE68A" stroke="#4A2C1D" strokeWidth="2.8" />
          <rect x="11" y="32" width="10" height="18" rx="4" fill="#22C55E" stroke="#4A2C1D" strokeWidth="2.8" />
          <circle cx="32" cy="24" r="6" fill="#E8B88A" stroke="#4A2C1D" strokeWidth="2.8" />
          <rect x="27" y="32" width="10" height="18" rx="4" fill="#2563EB" stroke="#4A2C1D" strokeWidth="2.8" />
          <circle cx="48" cy="24" r="6" fill="#C68B59" stroke="#4A2C1D" strokeWidth="2.8" />
          <rect x="43" y="32" width="10" height="18" rx="4" fill="#F97316" stroke="#4A2C1D" strokeWidth="2.8" />
        </svg>
      );
    case 'queue_cut':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="24" cy="30" r="7" fill="#E8B88A" stroke="#4A2C1D" strokeWidth="2.8" />
          <circle cx="44" cy="30" r="7" fill="#FDE68A" stroke="#4A2C1D" strokeWidth="2.8" />
          <path d="M10 46 Q32 14 54 44" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M47 43 L55 45 L52 37" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'share_food':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="10" y="24" width="20" height="22" rx="6" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="3" />
          <rect x="34" y="24" width="20" height="22" rx="6" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M32 18 C27 10 20 14 24 20 L32 26 L40 20 C44 14 37 10 32 18 Z" fill="#EF4444" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'hide_food':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="14" y="20" width="36" height="28" rx="8" fill="#CBD5E1" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M22 34 H42" stroke="#4A2C1D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="14" r="5" fill="#94A3B8" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'wallet_return':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="10" y="22" width="34" height="26" rx="6" fill="#92400E" stroke="#4A2C1D" strokeWidth="3" />
          <rect x="32" y="30" width="14" height="10" rx="3" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2.5" />
          <circle cx="48" cy="18" r="10" fill="#22C55E" stroke="#4A2C1D" strokeWidth="2.8" />
          <path d="M44 18 L47 21 L53 15" stroke="#FFFDF7" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'wallet_keep':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="16" y="18" width="32" height="24" rx="6" fill="#92400E" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M32 42 V54 M25 48 L32 55 L39 48" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'trash_bin':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="18" y="22" width="28" height="32" rx="5" fill="#22C55E" stroke="#4A2C1D" strokeWidth="3" />
          <rect x="14" y="15" width="36" height="8" rx="3" fill="#16A34A" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M27 30 V46 M37 30 V46" stroke="#FFFDF7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'trash_drop':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="48" rx="22" ry="8" fill="#86DF6B" stroke="#4A2C1D" strokeWidth="2.5" />
          <rect x="20" y="34" width="14" height="12" rx="3" fill="#F97316" stroke="#4A2C1D" strokeWidth="2.5" transform="rotate(-18 27 40)" />
          <circle cx="42" cy="44" r="5" fill="#94A3B8" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'respect_elder':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="32" cy="22" r="11" fill="#FDE68A" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M22 18 Q32 10 42 18" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M18 48 Q32 34 46 48" fill="#22C55E" stroke="#4A2C1D" strokeWidth="3" />
          <circle cx="48" cy="18" r="8" fill="#FB7185" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'zebra_safe':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="8" y="34" width="48" height="22" rx="4" fill="#78716C" stroke="#4A2C1D" strokeWidth="3" />
          <rect x="14" y="38" width="8" height="14" rx="2" fill="#FFFDF7" />
          <rect x="28" y="38" width="8" height="14" rx="2" fill="#FFFDF7" />
          <rect x="42" y="38" width="8" height="14" rx="2" fill="#FFFDF7" />
          <path d="M18 20 L32 14 L46 20" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="22" r="6" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'zebra_run':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="8" y="36" width="48" height="18" rx="4" fill="#78716C" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M14 22 L48 22 M38 14 L48 22 L38 30" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'visit_sick':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="24" cy="36" r="14" fill="#FEF3C7" stroke="#4A2C1D" strokeWidth="3" />
          <path d="M24 28 V44 M16 36 H32" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="46" cy="24" r="10" fill="#FB7185" stroke="#4A2C1D" strokeWidth="3" />
          <circle cx="46" cy="24" r="4" fill="#FEF08A" />
        </svg>
      );
    case 'swing_turn':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <path d="M12 52 L20 12 H44 L52 52" stroke="#4A2C1D" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M26 12 V38 M38 12 V38" stroke="#92400E" strokeWidth="2.5" />
          <rect x="22" y="38" width="20" height="7" rx="3" fill="#F97316" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'help_parent':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="32" cy="36" r="17" fill="#FFFDF7" stroke="#4A2C1D" strokeWidth="3" />
          <circle cx="32" cy="36" r="10" fill="#FEF3C7" stroke="#4A2C1D" strokeWidth="2" />
          <path d="M10 22 V48 M54 22 V48" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'worship_calm':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <path d="M14 50 V28 L32 12 L50 28 V50 Z" fill="#DBEAFE" stroke="#4A2C1D" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="8" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2.5" />
        </svg>
      );
    case 'apologize_help':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <rect x="12" y="28" width="26" height="10" rx="3" fill="#2563EB" stroke="#4A2C1D" strokeWidth="2.8" />
          <rect x="16" y="38" width="26" height="10" rx="3" fill="#22C55E" stroke="#4A2C1D" strokeWidth="2.8" />
          <circle cx="48" cy="22" r="10" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2.8" />
          <path d="M44 23 Q48 27 52 23" stroke="#4A2C1D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#FFFDF7" stroke="#4A2C1D" strokeWidth="3.5" />
          <path d="M8 32 L18 32 M46 32 L56 32" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
};

export const AdabModal: React.FC<Props> = ({ adabId, save, onComplete, onClose }) => {
  const isTK = save.parent.grade === 'TK';
  const scenario = getAdabScenario(adabId, save);
  const [selected, setSelected] = useState<AdabChoice | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!selected) {
      speakIndonesian(scenario.situationText, { enabled: save.parent.ttsEnabled, isTK });
    } else {
      speakIndonesian(
        `${selected.npcReaction} ${selected.empathyQuestion} ${selected.empathyExplanation}`,
        {
          enabled: save.parent.ttsEnabled,
          isTK,
        }
      );
    }
    return () => stopSpeaking();
  }, [selected, scenario.situationText, save.parent.ttsEnabled, isTK]);

  const handleSelect = (choice: AdabChoice) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSelected(choice);
    if (choice.isGood) {
      playSfx('treeGrow', save.parent.sfxEnabled);
    } else {
      playSfx('tryAgain', save.parent.sfxEnabled);
    }
  };

  const npcAppearance = NPC_PROFILES[scenario.npcId].appearance;
  const parentAppearance = NPC_PROFILES[scenario.parentGuideId].appearance;

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={scenario.title}
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#EA580C]">
              {scenario.location} · {scenario.adabPrinciple}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">{scenario.title}</h2>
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

        {/* PILIHAN SITUASI BERGAMBAR */}
        {!selected ? (
          <div className="mt-4">
            <div className="rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FEF3C7] p-4 sm:p-5 flex items-center gap-4">
              <div className="w-24 h-24 rounded-2xl bg-[#FFFDF7] border-[3px] border-[#4A2C1D] flex items-center justify-center shrink-0">
                <ChibiAvatar config={npcAppearance} expression="neutral" size={88} />
              </div>
              <div className="flex-1">
                <p className={`font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg sm:text-xl'}`}>
                  {scenario.situationText}
                </p>
                <button
                  type="button"
                  onClick={() => speakIndonesian(scenario.situationText, { enabled: true, isTK })}
                  className="storybook-btn mt-2.5 min-h-[48px] px-4 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] font-extrabold text-sm inline-flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Bacakan Cerita</span>
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {scenario.choices.map((choice) => (
                <div key={choice.id} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(choice)}
                    className="storybook-btn flex-1 min-h-[76px] p-3.5 rounded-2xl bg-[#FFFDF7] hover:bg-[#FEF9C3] text-left flex items-center gap-3.5"
                  >
                    <ChoiceIllustration icon={choice.icon} />
                    <span className={`font-extrabold text-[#4A2C1D] ${isTK ? 'text-xl' : 'text-lg'}`}>
                      {choice.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakIndonesian(choice.shortSpeech, { enabled: true, isTK })}
                    aria-label={`Dengar pilihan: ${choice.label}`}
                    className="storybook-btn min-w-[56px] rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0"
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* REAKSI NPC (EKSPRESI BERUBAH) + PENJELASAN & PERTANYAAN EMPATI AYAH/IBU */
          <div className="mt-5">
            <div
              className={`rounded-3xl border-[3px] border-[#4A2C1D] p-5 flex flex-col sm:flex-row items-center gap-5 ${
                selected.isGood ? 'bg-[#DCFCE7]' : 'bg-[#FFF9EE]'
              }`}
            >
              <div className="w-28 h-28 rounded-3xl bg-[#FFFDF7] border-[3px] border-[#4A2C1D] flex items-center justify-center shrink-0">
                <ChibiAvatar
                  config={npcAppearance}
                  expression={selected.npcExpression}
                  size={104}
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-2 font-extrabold text-base text-[#704934]">
                  {selected.isGood ? (
                    <Smile className="w-5 h-5 text-[#15803D]" />
                  ) : (
                    <HandHeart className="w-5 h-5 text-[#D97706]" />
                  )}
                  <span>Reaksi {scenario.npcName}</span>
                </div>
                <p className={`mt-1.5 font-extrabold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-xl'}`}>
                  “{selected.npcReaction}”
                </p>
              </div>
            </div>

            {/* Penjelasan Singkat Ayah/Ibu NPC + Pertanyaan Empati */}
            <div className="mt-4 rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FEF3C7] p-4 sm:p-5 flex items-start gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-[#FFFDF7] border-2 border-[#4A2C1D] flex items-center justify-center shrink-0">
                <ChibiAvatar
                  config={parentAppearance}
                  expression={selected.isGood ? 'proud' : 'happy'}
                  size={58}
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-extrabold text-[#D97706] flex items-center gap-1.5">
                  <MessageCircleQuestion className="w-4 h-4 shrink-0" />
                  <span>Pesan {scenario.parentGuideName}</span>
                </p>
                <p className={`mt-1 font-extrabold text-[#9A3412] ${isTK ? 'text-xl' : 'text-lg'}`}>
                  “{selected.empathyQuestion}”
                </p>
                <p className={`mt-1.5 font-bold text-[#4A2C1D] ${isTK ? 'text-lg' : 'text-base'}`}>
                  {selected.empathyExplanation}
                </p>
              </div>
            </div>

            {selected.isGood ? (
              <div className="mt-5">
                <div className="rounded-2xl bg-[#FFEDD5] border-2 border-[#4A2C1D] p-3.5 flex items-center justify-center gap-2.5 font-display text-xl text-[#C2410C]">
                  <Heart className="w-6 h-6 fill-[#F97316] text-[#4A2C1D]" />
                  <span>Pohon Kebaikan Tumbuh +1 Tingkat!</span>
                </div>
                <button
                  type="button"
                  onClick={() => onComplete(adabId, attempts)}
                  className="storybook-btn mt-4 w-full min-h-[60px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl"
                >
                  Kembali ke Desa Ceria
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  setSelected(null);
                }}
                className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#FBBF24] text-[#4A2C1D] font-display text-2xl flex items-center justify-center gap-2.5"
              >
                <RotateCcw className="w-6 h-6" />
                <span>Yuk Coba Pilih Lagi!</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
