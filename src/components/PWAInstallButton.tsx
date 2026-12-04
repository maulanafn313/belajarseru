import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<Props> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2563EB] text-white font-bold whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] ${
          compact ? 'min-h-[48px] px-4 text-base' : 'min-h-[56px] px-5 text-lg'
        }`}
      >
        <Download className="w-5 h-5 shrink-0" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFFDF7] text-[#4A2C1D] font-bold whitespace-nowrap shrink-0 hover:bg-[#FEF3C7] ${
            compact ? 'min-h-[48px] px-4 text-base' : 'min-h-[56px] px-5 text-lg'
          }`}
        >
          <Share className="w-5 h-5 shrink-0" />
          <span>Pasang di iPhone/iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="storybook-card w-full max-w-md rounded-3xl p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-[#4A2C1D]">Pasang di Layar Utama</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="storybook-btn min-h-[48px] min-w-[48px] rounded-xl bg-[#FEF3C7] flex items-center justify-center"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-lg text-[#4A2C1D] list-decimal list-inside">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> agar BelajarSeru bisa dibuka seperti aplikasi.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="storybook-btn mt-5 w-full min-h-[56px] rounded-2xl bg-[#FBBF24] font-bold text-[#4A2C1D]"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
