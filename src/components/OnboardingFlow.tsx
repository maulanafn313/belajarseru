import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock, ShieldCheck, Sparkles, Volume2 } from 'lucide-react';
import {
  ASSET_CONFIG,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  OUTFIT_COLOR_OPTIONS,
  SKIN_TONE_OPTIONS,
} from '../config/assets';
import {
  CharacterConfig,
  FatherCall,
  GRADE_LABELS,
  GradeLevel,
  MotherCall,
  ParentSettings,
  RELIGION_META,
  ReligionOption,
} from '../types/game';
import { playSfx, speakIndonesian } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';
import { PWAInstallButton } from './PWAInstallButton';

interface Props {
  initialParent: ParentSettings;
  initialCharacter: CharacterConfig;
  onComplete: (parent: ParentSettings, character: CharacterConfig) => void;
}

const FATHER_CALLS: FatherCall[] = ['Ayah', 'Bapak', 'Abi', 'Papa'];
const MOTHER_CALLS: MotherCall[] = ['Ibu', 'Bunda', 'Umi', 'Mama'];
const GRADES: GradeLevel[] = ['TK', 'SD_A', 'SD_B', 'SD_C'];
const RELIGIONS: ReligionOption[] = [
  'islam',
  'kristen',
  'katolik',
  'hindu',
  'buddha',
  'khonghucu',
  'nonaktif',
];

export const OnboardingFlow: React.FC<Props> = ({
  initialParent,
  initialCharacter,
  onComplete,
}) => {
  const [step, setStep] = useState<'welcome' | 'parent' | 'character'>('welcome');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [pin, setPin] = useState(initialParent.pin === '1234' ? '' : initialParent.pin);
  const [pinError, setPinError] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(initialParent.grade);
  const [fatherCall, setFatherCall] = useState<FatherCall>(initialParent.fatherCall);
  const [motherCall, setMotherCall] = useState<MotherCall>(initialParent.motherCall);
  const [religion, setReligion] = useState<ReligionOption>(initialParent.religion || 'islam');

  const [character, setCharacter] = useState<CharacterConfig>({
    ...initialCharacter,
    outfitStyle: grade === 'TK' ? 'kasual' : 'seragam_sd',
  });

  const isTK = grade === 'TK';

  const handleGradeChange = (nextGrade: GradeLevel) => {
    playSfx('tap');
    setGrade(nextGrade);
    setCharacter((prev) => ({
      ...prev,
      outfitStyle: nextGrade === 'TK' ? 'kasual' : 'seragam_sd',
    }));
  };

  const handleParentNext = () => {
    if (!/^\d{4}$/.test(pin)) {
      setPinError('Masukkan 4 angka PIN untuk gerbang Orang Tua ya.');
      playSfx('tryAgain');
      return;
    }
    setPinError('');
    playSfx('success');
    setStep('character');
    speakIndonesian(
      'Halo! Sekarang yuk buat karaktermu sendiri. Pilih wajah, rambut, dan baju kesukaanmu!',
      { isTK: grade === 'TK' }
    );
  };

  const handleFinish = () => {
    const cleanNickname = character.nickname.trim().slice(0, 14) || 'Bintang';
    playSfx('treeGrow');
    const nextParent: ParentSettings = {
      ...initialParent,
      pin,
      grade,
      fatherCall,
      motherCall,
      religion,
    };
    const nextChar: CharacterConfig = {
      ...character,
      nickname: cleanNickname,
    };
    onComplete(nextParent, nextChar);
  };

  if (step === 'welcome') {
    return (
      <div className="min-h-[100dvh] w-full bg-[#FFF9EE] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Ilustrasi Desa Ceria */}
          <div className="lg:col-span-7 storybook-card rounded-3xl overflow-hidden bg-[#FEF3C7] flex flex-col">
            <div className="relative flex-1 min-h-[240px] sm:min-h-[320px] bg-gradient-to-br from-[#FDE68A] via-[#FFF9EE] to-[#BBF7D0]">
              {!heroImgFailed ? (
                <img
                  src={ASSET_CONFIG.heroIllustration}
                  alt="Ilustrasi Desa Ceria dengan rumah tradisional, sekolah SD Merah-Putih, dan anak-anak Indonesia"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <ChibiAvatar config={character} expression="proud" size={140} />
                  <p className="font-display text-2xl mt-2 text-[#4A2C1D]">Desa Ceria</p>
                </div>
              )}
            </div>
            <div className="px-5 py-3.5 bg-[#FFFDF7] border-t-[3px] border-[#4A2C1D] flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[#704934]">
              <span>TK – SD (Usia 4–12 Tahun)</span>
              <span>·</span>
              <span>Belajar Dasar & Adab Nusantara</span>
              <span>·</span>
              <span>Tanpa Iklan</span>
            </div>
          </div>

          {/* Kartu Sambutan */}
          <div className="lg:col-span-5 storybook-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-sm font-extrabold text-[#D97706] tracking-wide">
                Petualangan Harian Anak Indonesia
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-[#4A2C1D] mt-1 leading-tight">
                BelajarSeru
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-[#5C3A21]">
                Ajak si kecil menjelajahi <strong>Desa Ceria</strong>, berhitung sambil bermain,
                mengenal warna dan bentuk, serta berlatih adab sopan santun setiap hari.
              </p>

              <div className="mt-5 space-y-2.5 text-base font-bold text-[#4A2C1D]">
                <div className="flex items-start gap-3">
                  <span className="mt-1 w-6 h-6 rounded-full bg-[#22C55E] border-2 border-[#4A2C1D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Tumbuhkan Pohon Ilmu & Pohon Kebaikan di halaman rumah</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 w-6 h-6 rounded-full bg-[#FBBF24] border-2 border-[#4A2C1D] text-[#4A2C1D] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Semua dialog dibacakan dengan suara bahasa Indonesia</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 w-6 h-6 rounded-full bg-[#2563EB] border-2 border-[#4A2C1D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Mendukung orang tua mendidik anak, aman tanpa tracker</span>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap');
                  setStep('parent');
                }}
                className="storybook-btn w-full min-h-[60px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display text-2xl flex items-center justify-center gap-3"
              >
                <span>Mulai Petualangan</span>
                <ArrowRight className="w-6 h-6" />
              </button>
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'parent') {
    return (
      <div className="min-h-[100dvh] w-full bg-[#FFF9EE] py-6 px-4 flex items-center justify-center">
        <div className="w-full max-w-2xl storybook-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('welcome')}
              className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="text-right text-sm font-extrabold text-[#704934]">
              Langkah 1 dari 2 · Khusus Orang Tua
            </div>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-4">
            Pengaturan Orang Tua
          </h2>
          <p className="mt-1 text-base sm:text-lg text-[#704934]">
            Bantu kami menyesuaikan pengalaman belajar sesuai usia dan panggilan keluarga di rumah.
          </p>

          {/* 1. Jenjang Anak */}
          <div className="mt-6">
            <label className="block font-extrabold text-lg text-[#4A2C1D] mb-2.5">
              1. Pilih Jenjang Anak
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GRADES.map((g) => {
                const active = grade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeChange(g)}
                    className={`storybook-btn text-left p-4 rounded-2xl min-h-[72px] ${
                      active ? 'bg-[#FBBF24] text-[#4A2C1D]' : 'bg-[#FFFDF7] text-[#4A2C1D] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <div className="font-display text-xl">{GRADE_LABELS[g].title}</div>
                    <div className="text-sm font-semibold text-[#5C3A21] mt-0.5">
                      {GRADE_LABELS[g].subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Panggilan Orang Tua */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-extrabold text-lg text-[#4A2C1D] mb-2">
                2. Panggilan untuk Ayah
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {FATHER_CALLS.map((call) => (
                  <button
                    key={call}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setFatherCall(call);
                    }}
                    className={`storybook-btn min-h-[56px] rounded-2xl font-extrabold text-lg ${
                      fatherCall === call ? 'bg-[#2563EB] text-white' : 'bg-[#FFFDF7] text-[#4A2C1D]'
                    }`}
                  >
                    {call}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-extrabold text-lg text-[#4A2C1D] mb-2">
                3. Panggilan untuk Ibu
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {MOTHER_CALLS.map((call) => (
                  <button
                    key={call}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setMotherCall(call);
                    }}
                    className={`storybook-btn min-h-[56px] rounded-2xl font-extrabold text-lg ${
                      motherCall === call ? 'bg-[#22C55E] text-white' : 'bg-[#FFFDF7] text-[#4A2C1D]'
                    }`}
                  >
                    {call}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Agama / Tempat Ibadah */}
          <div className="mt-6">
            <label className="block font-extrabold text-lg text-[#4A2C1D] mb-2">
              4. Pilihan Agama / Tempat Ibadah (Opsional)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RELIGIONS.map((rel) => (
                <button
                  key={rel}
                  type="button"
                  onClick={() => {
                    playSfx('tap');
                    setReligion(rel);
                  }}
                  className={`storybook-btn min-h-[50px] px-2.5 rounded-2xl font-extrabold text-sm ${
                    religion === rel
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-[#FFFDF7] text-[#4A2C1D]'
                  } ${rel === 'nonaktif' ? 'col-span-2' : ''}`}
                >
                  {RELIGION_META[rel].label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. PIN 4 Digit */}
          <div className="mt-6">
            <label htmlFor="parent-pin" className="flex items-center gap-2 font-extrabold text-lg text-[#4A2C1D] mb-2">
              <Lock className="w-5 h-5 text-[#D97706]" />
              <span>5. Buat PIN Orang Tua (4 Angka)</span>
            </label>
            <input
              id="parent-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="Contoh: 1234"
              value={pin}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPin(digits);
                if (pinError) setPinError('');
              }}
              className="w-full min-h-[56px] rounded-2xl border-[3px] border-[#4A2C1D] bg-white px-4 text-2xl font-extrabold tracking-[0.4em] text-center focus:outline-none focus:ring-4 focus:ring-[#2563EB]/30"
            />
            {pinError && <p className="mt-2 text-base font-bold text-[#DC2626]">{pinError}</p>}
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#704934]">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>Data disimpan lokal di perangkat. Tanpa nama lengkap, foto asli, atau lokasi anak.</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleParentNext}
            className="storybook-btn mt-7 w-full min-h-[60px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display text-2xl flex items-center justify-center gap-2"
          >
            <span>Lanjut Buat Karakter Anak</span>
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Pembuatan Karakter Anak
  return (
    <div className="min-h-[100dvh] w-full bg-[#FFF9EE] py-6 px-4 flex items-center justify-center">
      <div className="w-full max-w-4xl storybook-card rounded-3xl p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep('parent')}
            className="storybook-btn min-h-[56px] min-w-[56px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() =>
              speakIndonesian(
                'Yuk pilih warna kulit, gaya rambut, dan baju kesukaanmu! Lalu ketuk tombol Ayo Main ke Desa Ceria!',
                { isTK }
              )
            }
            className="storybook-btn min-h-[56px] px-4 rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] font-extrabold flex items-center gap-2"
          >
            <Volume2 className="w-5 h-5" />
            <span>Dengar Panduan</span>
          </button>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-4">
          Buat Karaktermu!
        </h2>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Preview Chibi */}
          <div className="md:col-span-5 bg-[#FEF3C7] border-[3px] border-[#4A2C1D] rounded-3xl p-6 flex flex-col items-center">
            <ChibiAvatar config={character} expression="proud" size={184} />

            <div className="w-full mt-4">
              <label htmlFor="char-nickname" className="block font-extrabold text-base text-[#4A2C1D] mb-1.5">
                Nama Panggilan di Game
              </label>
              <input
                id="char-nickname"
                type="text"
                maxLength={14}
                value={character.nickname}
                onChange={(e) => setCharacter((prev) => ({ ...prev, nickname: e.target.value }))}
                placeholder="Bintang"
                className="w-full min-h-[56px] rounded-2xl border-[3px] border-[#4A2C1D] bg-white px-4 text-xl font-extrabold text-center text-[#4A2C1D] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/30"
              />
            </div>
          </div>

          {/* Pilihan Kustomisasi */}
          <div className="md:col-span-7 space-y-5">
            {/* Warna Kulit */}
            <div>
              <p className={`font-extrabold text-[#4A2C1D] mb-2 ${isTK ? 'text-xl' : 'text-lg'}`}>
                Warna Kulit
              </p>
              <div className="flex flex-wrap gap-3">
                {SKIN_TONE_OPTIONS.map((skin) => (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setCharacter((p) => ({ ...p, skinTone: skin.hex }));
                    }}
                    aria-label={skin.label}
                    className={`storybook-btn min-h-[56px] min-w-[56px] rounded-2xl flex items-center justify-center ${
                      character.skinTone === skin.hex ? 'ring-4 ring-[#2563EB]' : ''
                    }`}
                    style={{ backgroundColor: skin.hex }}
                  >
                    {character.skinTone === skin.hex && <Check className="w-6 h-6 text-[#4A2C1D]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Gaya Rambut */}
            <div>
              <p className={`font-extrabold text-[#4A2C1D] mb-2 ${isTK ? 'text-xl' : 'text-lg'}`}>
                Rambut / Jilbab
              </p>
              <div className="flex flex-wrap gap-2.5">
                {HAIR_STYLE_OPTIONS.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setCharacter((p) => ({ ...p, hairStyle: hs.id }));
                    }}
                    className={`storybook-btn min-h-[56px] px-4 rounded-2xl font-extrabold text-base ${
                      character.hairStyle === hs.id
                        ? 'bg-[#FBBF24] text-[#4A2C1D]'
                        : 'bg-[#FFFDF7] text-[#4A2C1D]'
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Warna Rambut / Jilbab */}
            <div>
              <p className={`font-extrabold text-[#4A2C1D] mb-2 ${isTK ? 'text-xl' : 'text-lg'}`}>
                Warna Rambut / Jilbab
              </p>
              <div className="flex flex-wrap gap-3">
                {HAIR_COLOR_OPTIONS.map((hc) => (
                  <button
                    key={hc.id}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setCharacter((p) => ({ ...p, hairColor: hc.hex }));
                    }}
                    aria-label={hc.label}
                    className={`storybook-btn min-h-[56px] min-w-[56px] rounded-2xl flex items-center justify-center ${
                      character.hairColor === hc.hex ? 'ring-4 ring-[#2563EB]' : ''
                    }`}
                    style={{ backgroundColor: hc.hex }}
                  >
                    {character.hairColor === hc.hex && <Check className="w-6 h-6 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Gaya & Warna Baju */}
            <div>
              <p className={`font-extrabold text-[#4A2C1D] mb-2 ${isTK ? 'text-xl' : 'text-lg'}`}>
                Pakaian
              </p>
              <div className="flex flex-wrap gap-2.5 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap');
                    setCharacter((p) => ({ ...p, outfitStyle: 'kasual' }));
                  }}
                  className={`storybook-btn min-h-[56px] px-4 rounded-2xl font-extrabold ${
                    character.outfitStyle === 'kasual'
                      ? 'bg-[#22C55E] text-white'
                      : 'bg-[#FFFDF7] text-[#4A2C1D]'
                  }`}
                >
                  Baju Ceria
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap');
                    setCharacter((p) => ({ ...p, outfitStyle: 'seragam_sd' }));
                  }}
                  className={`storybook-btn min-h-[56px] px-4 rounded-2xl font-extrabold ${
                    character.outfitStyle === 'seragam_sd'
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-[#FFFDF7] text-[#4A2C1D]'
                  }`}
                >
                  Seragam Merah-Putih
                </button>
              </div>

              {character.outfitStyle === 'kasual' && (
                <div className="flex flex-wrap gap-3">
                  {OUTFIT_COLOR_OPTIONS.map((oc) => (
                    <button
                      key={oc.id}
                      type="button"
                      onClick={() => {
                        playSfx('tap');
                        setCharacter((p) => ({ ...p, outfitColor: oc.hex }));
                      }}
                      aria-label={oc.label}
                      className={`storybook-btn min-h-[56px] min-w-[56px] rounded-2xl flex items-center justify-center ${
                        character.outfitColor === oc.hex ? 'ring-4 ring-[#4A2C1D]' : ''
                      }`}
                      style={{ backgroundColor: oc.hex }}
                    >
                      {character.outfitColor === oc.hex && <Check className="w-6 h-6 text-white" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinish}
          className="storybook-btn mt-7 w-full min-h-[64px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-2xl sm:text-3xl flex items-center justify-center gap-3"
        >
          <Sparkles className="w-7 h-7" />
          <span>Ayo Main ke Desa Ceria!</span>
        </button>
      </div>
    </div>
  );
};
