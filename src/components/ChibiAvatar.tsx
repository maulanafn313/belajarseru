import React from 'react';
import { CharacterConfig, FacialExpression } from '../types/game';

interface Props {
  config: Omit<CharacterConfig, 'nickname'>;
  expression?: FacialExpression;
  size?: number;
  className?: string;
}

export const ChibiAvatar: React.FC<Props> = ({
  config,
  expression = 'happy',
  size = 112,
  className = '',
}) => {
  const outfitTop =
    config.outfitStyle === 'seragam_sd'
      ? '#FFFDF7'
      : config.outfitStyle === 'batik_nusantara'
        ? '#D97706'
        : config.outfitStyle === 'pramuka_hebat'
          ? '#D6B88C'
          : config.outfitColor;
  const outfitBottom =
    config.outfitStyle === 'seragam_sd'
      ? '#DC2626'
      : config.outfitStyle === 'batik_nusantara'
        ? '#78350F'
        : config.outfitStyle === 'pramuka_hebat'
          ? '#5C3A21'
          : '#3B4D6B';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Bayangan */}
      <ellipse cx="60" cy="118" rx="30" ry="7" fill="#4A2C1D" fillOpacity="0.16" />

      {/* Sepatu */}
      <rect x="40" y="102" width="15" height="14" rx="6" fill="#4A2C1D" />
      <rect x="65" y="102" width="15" height="14" rx="6" fill="#4A2C1D" />

      {/* Celana / Rok */}
      <rect
        x="36"
        y="88"
        width="48"
        height="20"
        rx="8"
        fill={outfitBottom}
        stroke="#4A2C1D"
        strokeWidth="4.5"
      />

      {/* Baju */}
      <rect
        x="33"
        y="64"
        width="54"
        height="30"
        rx="12"
        fill={outfitTop}
        stroke="#4A2C1D"
        strokeWidth="4.5"
      />

      {/* Dasi merah jika seragam SD */}
      {config.outfitStyle === 'seragam_sd' && (
        <path
          d="M54 67 L66 67 L63 85 L60 89 L57 85 Z"
          fill="#DC2626"
          stroke="#4A2C1D"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {/* Motif Batik Nusantara Ceria (Terbuka Kelas 3-4) */}
      {config.outfitStyle === 'batik_nusantara' && (
        <g>
          <circle cx="46" cy="76" r="4" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="60" cy="73" r="4.5" fill="#FFFDF7" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="74" cy="76" r="4" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="53" cy="85" r="3.5" fill="#FDE68A" />
          <circle cx="67" cy="85" r="3.5" fill="#FDE68A" />
        </g>
      )}

      {/* Hasduk Merah-Putih Pramuka (Terbuka Kelas 5-6) */}
      {config.outfitStyle === 'pramuka_hebat' && (
        <g>
          <path
            d="M44 66 L76 66 L60 86 Z"
            fill="#DC2626"
            stroke="#4A2C1D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M51 66 L69 66 L60 77 Z" fill="#FFFDF7" />
          <circle cx="60" cy="74" r="3.5" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2" />
        </g>
      )}

      {/* Tangan */}
      <circle cx="28" cy="79" r="9" fill={config.skinTone} stroke="#4A2C1D" strokeWidth="4" />
      <circle cx="92" cy="79" r="9" fill={config.skinTone} stroke="#4A2C1D" strokeWidth="4" />

      {/* Rambut Kuncir Belakang */}
      {config.hairStyle === 'pigtails' && (
        <>
          <circle cx="20" cy="40" r="14" fill={config.hairColor} stroke="#4A2C1D" strokeWidth="4.5" />
          <circle cx="100" cy="40" r="14" fill={config.hairColor} stroke="#4A2C1D" strokeWidth="4.5" />
          <circle cx="28" cy="36" r="4" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2" />
          <circle cx="92" cy="36" r="4" fill="#FBBF24" stroke="#4A2C1D" strokeWidth="2" />
        </>
      )}

      {/* Jilbab */}
      {config.hairStyle === 'hijab' && (
        <>
          <circle cx="60" cy="42" r="34" fill={config.hairColor} stroke="#4A2C1D" strokeWidth="4.5" />
          <path
            d="M28 52 Q60 82 92 52 L90 73 Q60 86 30 73 Z"
            fill={config.hairColor}
            stroke="#4A2C1D"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Kepala / Wajah */}
      <circle
        cx="60"
        cy="42"
        r={config.hairStyle === 'hijab' ? 24 : 29}
        fill={config.skinTone}
        stroke="#4A2C1D"
        strokeWidth="4.5"
      />

      {/* Gaya Rambut Depan */}
      {config.hairStyle === 'short' && (
        <path
          d="M31 36 C31 15 89 15 89 36 C82 28 74 26 60 28 C48 26 38 28 31 36 Z"
          fill={config.hairColor}
          stroke="#4A2C1D"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      )}

      {config.hairStyle === 'bob' && (
        <>
          <path
            d="M28 50 C25 14 95 14 92 50 L85 50 C85 32 76 26 60 27 C44 26 35 32 35 50 Z"
            fill={config.hairColor}
            stroke="#4A2C1D"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </>
      )}

      {config.hairStyle === 'pigtails' && (
        <path
          d="M31 36 C32 14 88 14 89 36 C78 27 68 25 60 28 C52 25 42 27 31 36 Z"
          fill={config.hairColor}
          stroke="#4A2C1D"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      )}

      {config.hairStyle === 'curly' && (
        <g fill={config.hairColor} stroke="#4A2C1D" strokeWidth="4">
          <circle cx="38" cy="22" r="12" />
          <circle cx="54" cy="16" r="13" />
          <circle cx="72" cy="18" r="13" />
          <circle cx="84" cy="26" r="11" />
        </g>
      )}

      {/* Pipi merona */}
      <ellipse cx="42" cy="50" rx="5.5" ry="3.5" fill="#FB7185" fillOpacity="0.55" />
      <ellipse cx="78" cy="50" rx="5.5" ry="3.5" fill="#FB7185" fillOpacity="0.55" />

      {/* Mata sesuai ekspresi */}
      {expression === 'proud' ? (
        <>
          <path d="M44 43 Q49 37 54 43" stroke="#4A2C1D" strokeWidth="4" strokeLinecap="round" />
          <path d="M66 43 Q71 37 76 43" stroke="#4A2C1D" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="49" cy="43" r="4.5" fill="#4A2C1D" />
          <circle cx="71" cy="43" r="4.5" fill="#4A2C1D" />
          <circle cx="47.5" cy="41.5" r="1.6" fill="#FFFFFF" />
          <circle cx="69.5" cy="41.5" r="1.6" fill="#FFFFFF" />
        </>
      )}

      {/* Alis untuk sedih/kaget */}
      {expression === 'sad' && (
        <>
          <path d="M43 35 L53 33" stroke="#4A2C1D" strokeWidth="3" strokeLinecap="round" />
          <path d="M77 35 L67 33" stroke="#4A2C1D" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {expression === 'surprised' && (
        <>
          <path d="M44 33 Q49 30 54 33" stroke="#4A2C1D" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 33 Q71 30 76 33" stroke="#4A2C1D" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {/* Mulut sesuai ekspresi */}
      {(expression === 'happy' || expression === 'proud') && (
        <path
          d="M52 52 Q60 61 68 52"
          stroke="#4A2C1D"
          strokeWidth="3.8"
          strokeLinecap="round"
          fill={expression === 'proud' ? '#FB7185' : 'none'}
        />
      )}
      {expression === 'neutral' && (
        <path d="M54 54 Q60 56 66 54" stroke="#4A2C1D" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {expression === 'sad' && (
        <path d="M53 57 Q60 50 67 57" stroke="#4A2C1D" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {expression === 'surprised' && (
        <circle cx="60" cy="54" r="4.5" fill="#FB7185" stroke="#4A2C1D" strokeWidth="3" />
      )}
    </svg>
  );
};
