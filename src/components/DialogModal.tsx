import React, { useEffect } from 'react';
import { Volume2, X } from 'lucide-react';
import { NPC_PROFILES } from '../data/npcs';
import { DialogActionType, DialogScript, SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  dialog: DialogScript;
  save: SaveData;
  onAction: (actionType: DialogActionType) => void;
}

export const DialogModal: React.FC<Props> = ({ dialog, save, onAction }) => {
  const isTK = save.parent.grade === 'TK';

  useEffect(() => {
    speakIndonesian(dialog.text, { enabled: save.parent.ttsEnabled, isTK });
    return () => stopSpeaking();
  }, [dialog.text, save.parent.ttsEnabled, isTK]);

  const speakerAppearance =
    dialog.speakerId !== 'system'
      ? NPC_PROFILES[dialog.speakerId]?.appearance ?? save.character
      : save.character;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-2.5 sm:p-5 [@media(max-height:480px)]:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Dialog dengan ${dialog.speakerName}`}
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-4 sm:p-6 bg-[#FFFDF7] max-h-[92dvh] overflow-y-auto [@media(max-height:480px)]:p-3.5">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="w-16 h-16 sm:w-24 sm:h-24 [@media(max-height:480px)]:w-16 [@media(max-height:480px)]:h-16 rounded-2xl border-[3px] border-[#4A2C1D] bg-[#FEF3C7] flex items-center justify-center shrink-0 overflow-hidden">
            <ChibiAvatar config={speakerAppearance} expression={dialog.expression} size={82} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl sm:text-3xl [@media(max-height:480px)]:text-xl text-[#4A2C1D] truncate">
                {dialog.speakerName}
              </h3>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', save.parent.sfxEnabled);
                    speakIndonesian(dialog.text, { enabled: true, isTK });
                  }}
                  aria-label="Bacakan ulang dialog"
                  className="storybook-btn min-h-[46px] min-w-[46px] sm:min-h-[54px] sm:min-w-[54px] rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center"
                >
                  <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', save.parent.sfxEnabled);
                    onAction('close');
                  }}
                  aria-label="Tutup dialog"
                  className="storybook-btn min-h-[46px] min-w-[46px] sm:min-h-[54px] sm:min-w-[54px] rounded-2xl bg-[#FEF3C7] text-[#4A2C1D] flex items-center justify-center"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>

            <p
              className={`mt-2 sm:mt-3 font-bold text-[#4A2C1D] leading-relaxed ${
                isTK
                  ? 'text-lg sm:mode-tk-text [@media(max-height:480px)]:text-base'
                  : 'text-base sm:text-xl [@media(max-height:480px)]:text-base'
              }`}
            >
              {dialog.text}
            </p>
          </div>
        </div>

        <div className="mt-4 sm:mt-5 [@media(max-height:480px)]:mt-3 flex flex-col sm:flex-row [@media(max-height:480px)]:flex-row gap-2.5 sm:gap-3 justify-end">
          {dialog.secondaryAction && (
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onAction(dialog.secondaryAction!.type);
              }}
              className="storybook-btn min-h-[50px] sm:min-h-[56px] [@media(max-height:480px)]:min-h-[46px] px-4 sm:px-5 rounded-2xl bg-[#FFF9EE] text-[#4A2C1D] font-extrabold text-base sm:text-lg"
            >
              {dialog.secondaryAction.label}
            </button>
          )}
          {dialog.primaryAction && (
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onAction(dialog.primaryAction!.type);
              }}
              className="storybook-btn min-h-[50px] sm:min-h-[56px] [@media(max-height:480px)]:min-h-[46px] px-5 sm:px-6 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-lg sm:text-2xl"
            >
              {dialog.primaryAction.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
