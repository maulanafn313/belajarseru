import React, { useState } from 'react';
import {
  Award,
  Bike,
  BookHeart,
  Check,
  Gift,
  Heart,
  Lock,
  MapPin,
  Shirt,
  Sparkles,
  Sprout,
  Star,
  X,
} from 'lucide-react';
import {
  getGrowthStageMeta,
  GROWTH_STAGES,
  MAX_TREE_LEVEL,
  OUTFIT_META,
  REWARDS_LIST,
} from '../data/progression';
import { gameBus } from '../game/eventBus';
import { AlbumEntry, OutfitStyle, SaveData } from '../types/game';
import { playSfx, speakIndonesian } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  save: SaveData;
  onSelectOutfit: (style: OutfitStyle) => void;
  onToggleBike: () => void;
  onClose: () => void;
}

const OUTFIT_ORDER: OutfitStyle[] = [
  'kasual',
  'seragam_sd',
  'batik_nusantara',
  'pramuka_hebat',
];

const CATEGORY_STYLE: Record<
  AlbumEntry['category'],
  { label: string; bg: string; text: string; border: string }
> = {
  akademik: {
    label: 'Ilmu & Belajar',
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    border: 'border-[#16A34A]',
  },
  kebaikan: {
    label: 'Adab & Kebaikan',
    bg: 'bg-[#FFEDD5]',
    text: 'text-[#C2410C]',
    border: 'border-[#EA580C]',
  },
  tumbuh: {
    label: 'Tahap Tumbuh',
    bg: 'bg-[#FEF3C7]',
    text: 'text-[#B45309]',
    border: 'border-[#D97706]',
  },
  hadiah: {
    label: 'Hadiah Desa',
    bg: 'bg-[#DBEAFE]',
    text: 'text-[#1D4ED8]',
    border: 'border-[#2563EB]',
  },
};

export const AlbumTumbuhkuModal: React.FC<Props> = ({
  save,
  onSelectOutfit,
  onToggleBike,
  onClose,
}) => {
  const [tab, setTab] = useState<'tumbuh' | 'hadiah' | 'linimasa'>('tumbuh');
  const [timelineFilter, setTimelineFilter] = useState<'semua' | 'akademik' | 'kebaikan'>('semua');

  const isTK = save.parent.grade === 'TK';
  const currentStage = getGrowthStageMeta(save.progression.growthStage);
  const nextStage = GROWTH_STAGES.find((s) => s.order === currentStage.order + 1) || null;

  const ilmuClamped = Math.min(MAX_TREE_LEVEL, save.trees.ilmuLevel);
  const kebaikanClamped = Math.min(MAX_TREE_LEVEL, save.trees.kebaikanLevel);

  const filteredEntries = save.progression.albumEntries.filter((e) => {
    if (timelineFilter === 'semua') return true;
    return e.category === timelineFilter;
  });

  const walkToRewardPlace = (place: 'rumah' | 'halaman', spoken: string) => {
    playSfx('tap', save.parent.sfxEnabled);
    gameBus.emit('walk-to-location', place);
    onClose();
    speakIndonesian(spoken, { enabled: save.parent.ttsEnabled, isTK });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Album Tumbuhku"
    >
      <div className="storybook-card w-full max-w-2xl rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto bg-[#FFFDF7]">
        {/* Header Album */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#F97316] text-white border-2 border-[#4A2C1D] flex items-center justify-center shrink-0">
              <BookHeart className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#D97706] truncate">
                Catatan Pertumbuhan {save.character.nickname}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D] leading-tight">
                Album Tumbuhku
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              onClose();
            }}
            aria-label="Tutup Album Tumbuhku"
            className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 3 Tab Navigasi Besar */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('tumbuh');
            }}
            className={`storybook-btn min-h-[52px] px-2 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 ${
              tab === 'tumbuh' ? 'bg-[#FBBF24] text-[#4A2C1D]' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Tumbuh & Baju</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('hadiah');
            }}
            className={`storybook-btn min-h-[52px] px-2 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 ${
              tab === 'hadiah' ? 'bg-[#22C55E] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>Pohon & Hadiah</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              setTab('linimasa');
            }}
            className={`storybook-btn min-h-[52px] px-2 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 ${
              tab === 'linimasa' ? 'bg-[#2563EB] text-white' : 'bg-[#FFF9EE] text-[#704934]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Linimasa ({save.progression.albumEntries.length})</span>
          </button>
        </div>

        {/* === TAB 1: TAHAP TUMBUH KARAKTER & LEMARI BAJU === */}
        {tab === 'tumbuh' && (
          <div className="mt-4 space-y-5">
            {/* Kartu Profil Karakter Saat Ini */}
            <div className="rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FEF9C3] p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-28 h-28 rounded-3xl bg-[#FFFDF7] border-[3px] border-[#4A2C1D] flex items-center justify-center shrink-0">
                <ChibiAvatar config={save.character} expression="proud" size={102} />
              </div>
              <div className="flex-1 text-center sm:text-left min-w-0">
                <div className="text-xs font-extrabold uppercase tracking-wide text-[#B45309]">
                  Tahap Tumbuh Sekarang
                </div>
                <div className="font-display text-2xl sm:text-3xl text-[#4A2C1D] mt-0.5">
                  {currentStage.title}
                </div>
                <p className="text-sm font-bold text-[#5C3A21] mt-0.5">{currentStage.subtitle}</p>
                {nextStage ? (
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#4A2C1D] mb-1">
                      <span>Menuju {nextStage.title}</span>
                      <span>
                        Pohon Ilmu Lv.{save.trees.ilmuLevel} / Lv.{nextStage.requiredIlmuLevel}
                      </span>
                    </div>
                    <div className="h-3.5 rounded-full bg-white border-2 border-[#4A2C1D] overflow-hidden">
                      <div
                        className="h-full bg-[#22C55E] transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((save.trees.ilmuLevel / nextStage.requiredIlmuLevel) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#15803D]">
                    <Star className="w-4 h-4 fill-[#FBBF24] text-[#D97706]" />
                    <span>Tahap Tumbuh Tertinggi Tercapai! Terus berkarya!</span>
                  </div>
                )}
              </div>
            </div>

            {/* 4 Tahap Tumbuh Karakter */}
            <div>
              <h3 className="font-display text-xl text-[#4A2C1D] mb-2.5">
                Perjalanan Tumbuh Karakter
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {GROWTH_STAGES.map((st) => {
                  const unlocked = save.progression.unlockedStages.includes(st.id);
                  const isCurrent = save.progression.growthStage === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border-2 p-3 text-center ${
                        isCurrent
                          ? 'border-[#4A2C1D] bg-[#DCFCE7]'
                          : unlocked
                            ? 'border-[#4A2C1D] bg-[#FFF9EE]'
                            : 'border-[#4A2C1D]/25 bg-[#F5F0E6] opacity-80'
                      }`}
                    >
                      <div className="flex justify-center mb-1.5">
                        {unlocked ? (
                          <div className="w-8 h-8 rounded-full bg-[#22C55E] text-white border-2 border-[#4A2C1D] flex items-center justify-center">
                            <Check className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#E5DEC9] text-[#704934] border-2 border-[#4A2C1D]/40 flex items-center justify-center">
                            <Lock className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="font-display text-base text-[#4A2C1D] leading-tight">
                        {st.title}
                      </div>
                      <div className="text-[11px] font-bold text-[#704934] mt-1">
                        {st.requiredIlmuLevel === 0
                          ? 'Awal Bermain'
                          : `Pohon Ilmu Lv.${st.requiredIlmuLevel}`}
                      </div>
                      <div className="text-[11px] font-extrabold text-[#B45309] mt-1">
                        {st.outfitLabel}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lemari Baju (Ganti Baju Terbuka) */}
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Shirt className="w-5 h-5 text-[#F97316]" />
                <h3 className="font-display text-xl text-[#4A2C1D]">Lemari Baju Karakter</h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {OUTFIT_ORDER.map((style) => {
                  const unlocked = save.progression.unlockedOutfits.includes(style);
                  const active = save.character.outfitStyle === style;
                  const meta = OUTFIT_META[style];
                  return (
                    <button
                      key={style}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        playSfx('success', save.parent.sfxEnabled);
                        onSelectOutfit(style);
                      }}
                      className={`storybook-btn min-h-[76px] p-3 rounded-2xl text-left flex items-center gap-3 ${
                        active
                          ? 'bg-[#DCFCE7] text-[#4A2C1D]'
                          : unlocked
                            ? 'bg-[#FFF9EE] text-[#4A2C1D]'
                            : 'bg-[#F3EEE4] text-[#8C735B] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#4A2C1D]/60 flex items-center justify-center shrink-0 overflow-hidden">
                        {unlocked ? (
                          <ChibiAvatar
                            config={{ ...save.character, outfitStyle: style }}
                            expression="happy"
                            size={46}
                          />
                        ) : (
                          <Lock className="w-5 h-5 text-[#8C735B]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-[#4A2C1D] flex items-center gap-1">
                          <span className="truncate">{meta.label}</span>
                          {active && <Check className="w-4 h-4 text-[#15803D] shrink-0" />}
                        </div>
                        <div className="text-xs font-bold text-[#704934] line-clamp-2 mt-0.5">
                          {active ? 'Sedang dipakai' : meta.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 2: POHON 10 TINGKAT & 5 HADIAH TERBUKA === */}
        {tab === 'hadiah' && (
          <div className="mt-4 space-y-5">
            {/* Pohon Ilmu & Pohon Kebaikan (10 Tingkat) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#DCFCE7] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-extrabold text-[#15803D]">
                    <Sprout className="w-5 h-5" />
                    <span>Pohon Ilmu</span>
                  </div>
                  <span className="font-display text-xl text-[#4A2C1D]">
                    Lv.{ilmuClamped}/{MAX_TREE_LEVEL}
                  </span>
                </div>
                <div className="mt-2 h-4 rounded-full bg-white border-2 border-[#4A2C1D] overflow-hidden">
                  <div
                    className="h-full bg-[#16A34A] transition-all duration-500"
                    style={{ width: `${(ilmuClamped / MAX_TREE_LEVEL) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-bold text-[#166534]">
                  Setiap tingkat menambah daun hijau, bunga mekar, dan buah emas hingga Tingkat 10!
                </p>
              </div>

              <div className="rounded-2xl border-[2.5px] border-[#4A2C1D] bg-[#FFEDD5] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-extrabold text-[#C2410C]">
                    <Heart className="w-5 h-5" />
                    <span>Pohon Kebaikan</span>
                  </div>
                  <span className="font-display text-xl text-[#4A2C1D]">
                    Lv.{kebaikanClamped}/{MAX_TREE_LEVEL}
                  </span>
                </div>
                <div className="mt-2 h-4 rounded-full bg-white border-2 border-[#4A2C1D] overflow-hidden">
                  <div
                    className="h-full bg-[#F97316] transition-all duration-500"
                    style={{ width: `${(kebaikanClamped / MAX_TREE_LEVEL) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-bold text-[#9A3412]">
                  Tumbuh dari sikap santun & 7 Kebiasaan Hebat. Progres tidak pernah berkurang!
                </p>
              </div>
            </div>

            {/* 5 Hadiah Terbuka di Desa Ceria */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-xl text-[#4A2C1D]">
                  Hadiah Terbuka ({save.progression.unlockedRewards.length}/{REWARDS_LIST.length})
                </h3>
              </div>

              <div className="space-y-2.5">
                {REWARDS_LIST.map((rw) => {
                  const unlocked = save.progression.unlockedRewards.includes(rw.id);
                  return (
                    <div
                      key={rw.id}
                      className={`rounded-2xl border-2 p-3.5 flex items-center justify-between gap-3 ${
                        unlocked
                          ? 'border-[#4A2C1D] bg-[#FFF9EE]'
                          : 'border-[#4A2C1D]/25 bg-[#F5F0E6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-2xl shrink-0 ${
                            unlocked
                              ? 'bg-[#FEF3C7] border-[#4A2C1D]'
                              : 'bg-[#E5DEC9] border-[#4A2C1D]/30 grayscale opacity-70'
                          }`}
                        >
                          {rw.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-base text-[#4A2C1D] flex items-center gap-1.5">
                            <span className="truncate">{rw.title}</span>
                            {unlocked && <Check className="w-4 h-4 text-[#15803D] shrink-0" />}
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-[#5C3A21] mt-0.5">
                            {unlocked ? rw.shortBenefit : rw.unlockConditionText}
                          </p>
                        </div>
                      </div>

                      {/* Tombol Aksi Hadiah */}
                      {unlocked ? (
                        rw.id === 'sepeda' ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('tap', save.parent.sfxEnabled);
                              onToggleBike();
                            }}
                            className={`storybook-btn min-h-[48px] px-3.5 rounded-xl font-extrabold text-sm flex items-center gap-1.5 shrink-0 ${
                              save.progression.ridingBike
                                ? 'bg-[#DCFCE7] text-[#15803D]'
                                : 'bg-[#F97316] text-white'
                            }`}
                          >
                            <Bike className="w-4 h-4 shrink-0" />
                            <span>{save.progression.ridingBike ? 'Turun' : 'Naik!'}</span>
                          </button>
                        ) : rw.id === 'dekorasi_kamar' || rw.id === 'rak_buku_kamar' ? (
                          <button
                            type="button"
                            onClick={() =>
                              walkToRewardPlace(
                                'rumah',
                                `Yuk lihat ${rw.title} di dalam rumah!`
                              )
                            }
                            className="storybook-btn min-h-[48px] px-3 rounded-xl bg-[#FEF3C7] text-[#4A2C1D] font-extrabold text-xs sm:text-sm flex items-center gap-1 shrink-0"
                          >
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span>Lihat</span>
                          </button>
                        ) : rw.id === 'kebun_sendiri' || rw.id === 'hewan_peliharaan' ? (
                          <button
                            type="button"
                            onClick={() =>
                              walkToRewardPlace(
                                'halaman',
                                `Yuk lihat ${rw.title} di halaman rumah!`
                              )
                            }
                            className="storybook-btn min-h-[48px] px-3 rounded-xl bg-[#DCFCE7] text-[#15803D] font-extrabold text-xs sm:text-sm flex items-center gap-1 shrink-0"
                          >
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span>Lihat</span>
                          </button>
                        ) : null
                      ) : (
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#E5DEC9] text-[#704934] text-xs font-extrabold flex items-center gap-1 shrink-0">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Belum</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 3: LINIMASA PENCAPAIAN AKADEMIK & KEBAIKAN === */}
        {tab === 'linimasa' && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#5C3A21]">
                Semua pencapaian belajarmu & kebaikanmu tercatat rapi dan tidak pernah berkurang!
              </p>
              <div className="flex items-center gap-1.5">
                {(['semua', 'akademik', 'kebaikan'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTimelineFilter(f)}
                    className={`storybook-btn min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold ${
                      timelineFilter === f
                        ? 'bg-[#4A2C1D] text-white'
                        : 'bg-[#FFF9EE] text-[#4A2C1D]'
                    }`}
                  >
                    {f === 'semua' ? 'Semua' : f === 'akademik' ? 'Ilmu' : 'Kebaikan'}
                  </button>
                ))}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#4A2C1D]/30 bg-[#FFF9EE] p-6 text-center">
                <p className="font-display text-xl text-[#4A2C1D]">
                  Album Pencapaianmu Siap Diisi!
                </p>
                <p className="mt-1 text-sm font-bold text-[#704934]">
                  Selesaikan misi belajar di Sekolah, Pasar, Kebun, atau Perpustakaan, dan lakukan
                  sikap santun di desa agar muncul di linimasa ini.
                </p>
              </div>
            ) : (
              <div className="relative pl-5 border-l-[3px] border-[#D97706]/40 space-y-3">
                {filteredEntries.map((entry) => {
                  const style = CATEGORY_STYLE[entry.category];
                  return (
                    <div
                      key={entry.id}
                      className="relative rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#FFF9EE] p-3.5"
                    >
                      <span className="absolute -left-[29px] top-4 w-4 h-4 rounded-full bg-[#FBBF24] border-2 border-[#4A2C1D]" />
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold border ${style.bg} ${style.text} ${style.border}`}
                        >
                          {style.label}
                        </span>
                        <span className="text-xs font-extrabold text-[#704934]">
                          Hari ke-{entry.dayNumber}
                        </span>
                      </div>
                      <div className="mt-1.5 font-extrabold text-base text-[#4A2C1D]">
                        {entry.title}
                      </div>
                      <p className="text-sm font-bold text-[#5C3A21] mt-0.5">{entry.detail}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
