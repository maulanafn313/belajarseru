import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Loader2, Sprout, Volume2, X } from 'lucide-react';
import {
  generateLocationMissionQuestions,
  generateReviewQuestions,
  getMissionMeta,
} from '../data/learningMissions';
import { NPC_PROFILES } from '../data/npcs';
import {
  FacialExpression,
  LearningQuestion,
  MissionId,
  ReviewTopicItem,
  SaveData,
} from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { requestTutorHint } from '../utils/tutorApi';
import { ChibiAvatar } from './ChibiAvatar';

export interface WrongTopicRecord {
  missionId: Exclude<MissionId, 'ulangan_harian'>;
  topicTag: string;
}

interface Props {
  mode: 'pasar_rupiah' | 'kebun_panen' | 'perpustakaan_baca' | 'ulangan_harian';
  save: SaveData;
  dueReviews?: ReviewTopicItem[];
  onComplete: (
    missionId: MissionId,
    correctCount: number,
    wrongTopics: WrongTopicRecord[],
    masteredReviewIds: string[]
  ) => void;
  onClose: () => void;
}

export const LearningMissionModal: React.FC<Props> = ({
  mode,
  save,
  dueReviews = [],
  onComplete,
  onClose,
}) => {
  const isTK = save.parent.grade === 'TK';
  const meta = useMemo(() => getMissionMeta(mode, save.parent.grade), [mode, save.parent.grade]);

  const questions: LearningQuestion[] = useMemo(() => {
    if (mode === 'ulangan_harian') {
      return generateReviewQuestions(dueReviews, save.parent.grade);
    }
    return generateLocationMissionQuestions(mode, save.parent.grade, 3);
  }, [mode, dueReviews, save.parent.grade]);

  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [tutorMessage, setTutorMessage] = useState('');
  const [tutorExpression, setTutorExpression] = useState<FacialExpression>('happy');
  const [wrongTopics, setWrongTopics] = useState<WrongTopicRecord[]>([]);
  const [masteredReviewIds, setMasteredReviewIds] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const current = questions[index];
  const tutorAppearance = NPC_PROFILES[meta.tutorNpcId].appearance;

  useEffect(() => {
    if (done) {
      speakIndonesian(
        `Wah hebat sekali, ${save.character.nickname}! Kamu menyelesaikan ${meta.title}. Pohon Ilmu di halaman rumah tumbuh lebih subur!`,
        { enabled: save.parent.ttsEnabled, isTK }
      );
      return () => stopSpeaking();
    }
    if (current) {
      const toRead = current.passage
        ? `${current.passage} ${current.spokenPrompt}`
        : current.spokenPrompt;
      speakIndonesian(toRead, { enabled: save.parent.ttsEnabled, isTK });
    }
    return () => stopSpeaking();
  }, [done, index, current, meta.title, save.character.nickname, save.parent.ttsEnabled, isTK]);

  const handleChoice = async (choiceId: string, choiceLabel: string) => {
    if (solved || loadingHint || !current) return;

    if (choiceId === current.correctChoiceId) {
      playSfx('success', save.parent.sfxEnabled);
      setSolved(true);
      setTutorExpression('proud');
      const praise = `Tepat sekali! Usahamu hebat, jawabannya memang ${current.answerText}!`;
      setTutorMessage(praise);
      speakIndonesian(praise, { enabled: save.parent.ttsEnabled, isTK });

      if (mode === 'ulangan_harian' && attempts === 0 && dueReviews[index]) {
        setMasteredReviewIds((prev) => [...prev, dueReviews[index].id]);
      }
      return;
    }

    // Salah menjawab -> catat untuk pengulangan berjarak besok & panggil Tutor AI (dengan fallback statis)
    playSfx('tryAgain', save.parent.sfxEnabled);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    setWrongTopics((prev) => {
      if (prev.some((w) => w.topicTag === current.topicTag && w.missionId === current.missionId)) {
        return prev;
      }
      return [...prev, { missionId: current.missionId, topicTag: current.topicTag }];
    });

    setLoadingHint(true);
    setTutorExpression('neutral');
    const hint = await requestTutorHint({
      grade: save.parent.grade,
      misi: `${meta.title} (${current.topicTag})`,
      soal: current.passage ? `${current.passage} Pertanyaan: ${current.prompt}` : current.prompt,
      kunci: current.answerText,
      jawaban: choiceLabel,
      percobaan: nextAttempt,
      peranTutor:
        meta.tutorNpcId === 'guru'
          ? 'Bu Guru'
          : `${meta.tutorRole} (${save.parent.fatherCall}/${save.parent.motherCall})`,
      fallbackHints: current.fallbackHints,
    });

    setLoadingHint(false);
    setTutorExpression(hint.facialExpression);
    setTutorMessage(hint.pesan);
    speakIndonesian(hint.pesan, { enabled: save.parent.ttsEnabled, isTK });
  };

  const handleNext = () => {
    playSfx('tap', save.parent.sfxEnabled);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setAttempts(0);
      setSolved(false);
      setTutorMessage('');
      setTutorExpression('happy');
    } else {
      playSfx('treeGrow', save.parent.sfxEnabled);
      setDone(true);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
        <div className="storybook-card w-full max-w-md rounded-3xl p-6 text-center">
          <h2 className="font-display text-2xl text-[#4A2C1D]">Semua Topik Sudah Lancar!</h2>
          <p className="mt-2 text-lg font-bold text-[#704934]">
            Belum ada topik ulangan kecil untuk hari ini. Ayo jelajahi Pasar, Kebun, dan Perpustakaan!
          </p>
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn mt-5 w-full min-h-[56px] rounded-2xl bg-[#FBBF24] font-display text-xl"
          >
            Kembali ke Desa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#2563EB] truncate">{meta.subtitle}</p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D]">{meta.title}</h2>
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
            {/* Nomor Soal & Tombol Dengar */}
            <div className="flex items-center justify-between gap-2 text-base font-extrabold text-[#704934]">
              <span>
                Soal {index + 1} dari {questions.length} · {current.topicTag}
              </span>
              <button
                type="button"
                onClick={() =>
                  speakIndonesian(
                    current.passage ? `${current.passage} ${current.spokenPrompt}` : current.spokenPrompt,
                    { enabled: true, isTK }
                  )
                }
                className="storybook-btn min-h-[48px] px-4 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center gap-2 shrink-0"
              >
                <Volume2 className="w-5 h-5" />
                <span>Dengar</span>
              </button>
            </div>

            {/* Bacaan Cerita Pendek (Perpustakaan Fase B / C) */}
            {current.passage && (
              <div className="mt-3 rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#EFF6FF] p-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8] mb-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Cerita Pendek Desa Ceria</span>
                </div>
                <p className={`font-bold text-[#4A2C1D] leading-relaxed ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                  {current.passage}
                </p>
              </div>
            )}

            {/* Pertanyaan */}
            <p className={`mt-3 font-extrabold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg sm:text-xl'}`}>
              {current.prompt}
            </p>

            {/* Visual Konkret (Koin / Buah / Sayur / Suku Kata / Huruf) */}
            {(current.visualGroupA || current.visualGroupB) && (
              <div className="mt-3 rounded-3xl border-[3px] border-[#4A2C1D] bg-[#FFF9EE] p-4 flex flex-wrap items-center justify-center gap-3">
                {current.visualGroupA && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {current.visualGroupA.map((item, idx) => (
                      <div
                        key={`va_${idx}`}
                        style={{ backgroundColor: item.color }}
                        className="min-w-[54px] min-h-[54px] px-3 py-2 rounded-2xl border-[2.5px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        {item.emoji && <span className="text-xl">{item.emoji}</span>}
                        <span className="text-base sm:text-lg drop-shadow-[0_1px_1px_rgba(74,44,29,0.85)]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {current.visualOperator && current.visualOperator !== 'none' && (
                  <span className="font-display text-3xl text-[#4A2C1D] px-1">
                    {current.visualOperator === 'vs' ? ':' : current.visualOperator}
                  </span>
                )}

                {current.visualGroupB && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {current.visualGroupB.map((item, idx) => (
                      <div
                        key={`vb_${idx}`}
                        style={{ backgroundColor: item.color }}
                        className="min-w-[54px] min-h-[54px] px-3 py-2 rounded-2xl border-[2.5px] border-[#4A2C1D] text-white font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        {item.emoji && <span className="text-xl">{item.emoji}</span>}
                        <span className="text-base sm:text-lg drop-shadow-[0_1px_1px_rgba(74,44,29,0.85)]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Kotak Tutor Ramah (Muncul saat loading petunjuk AI, salah menjawab, atau benar) */}
            {(loadingHint || tutorMessage) && (
              <div
                className={`mt-4 rounded-2xl border-[2.5px] border-[#4A2C1D] p-3.5 sm:p-4 flex items-center gap-3.5 ${
                  solved ? 'bg-[#DCFCE7]' : 'bg-[#FEF3C7]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#FFFDF7] border-2 border-[#4A2C1D] flex items-center justify-center shrink-0">
                  <ChibiAvatar config={tutorAppearance} expression={tutorExpression} size={58} />
                </div>
                <div className="flex-1 min-w-0">
                  {loadingHint ? (
                    <div className="flex items-center gap-2 font-extrabold text-[#704934]">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Menyiapkan petunjuk ramah untukmu...</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      {solved && <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />}
                      <p className={`font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-base sm:text-lg'}`}>
                        {tutorMessage}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pilihan Jawaban Besar (min 60px) */}
            {!solved ? (
              <div
                className={`mt-5 grid gap-3 ${
                  current.choices.every((c) => c.label.length <= 12)
                    ? 'grid-cols-2 sm:grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {current.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={loadingHint}
                    onClick={() => handleChoice(ch.id, ch.label)}
                    style={ch.colorHex ? { backgroundColor: ch.colorHex } : undefined}
                    className={`storybook-btn min-h-[64px] px-4 py-3 rounded-2xl font-extrabold text-[#4A2C1D] ${
                      ch.colorHex ? '' : 'bg-[#FBBF24] hover:bg-[#F59E0B]'
                    } ${isTK ? 'text-2xl' : 'text-lg sm:text-xl'} disabled:opacity-60`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-2xl flex items-center justify-center gap-2"
              >
                <span>{index + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasilnya!'}</span>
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
                Pohon Ilmu Tumbuh +1 Tingkat!
              </h3>
              <p className={`mt-2 font-bold text-[#4A2C1D] max-w-md ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                Usahamu luar biasa, {save.character.nickname}! Kamu menyelesaikan {meta.title} dengan semangat.
              </p>
              {wrongTopics.length > 0 && (
                <p className="mt-2 text-sm font-extrabold text-[#166534]">
                  Topik yang sempat keliru akan muncul lagi besok sebagai misi ulangan kecil supaya makin lancar!
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onComplete(mode, questions.length, wrongTopics, masteredReviewIds)}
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
