let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SfxKind =
  | 'tap'
  | 'marble'
  | 'success'
  | 'tryAgain'
  | 'treeGrow'
  | 'night'
  | 'footstep'
  | 'footstepRun'
  | 'greet';

let footstepToggle = 0;

/**
 * Efek suara lembut berbasis Web Audio API (tanpa suara keras/mengagetkan).
 */
export function playSfx(kind: SfxKind, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (
    freq: number,
    startOffset: number,
    duration: number,
    vol = 0.08,
    type: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (kind) {
    case 'tap':
      playNote(520, 0, 0.08, 0.05, 'triangle');
      break;
    case 'footstep':
    case 'footstepRun': {
      // Langkah lembut bergantian kiri/kanan agar terasa natural di tanah & rumput
      footstepToggle = 1 - footstepToggle;
      const baseFreq = kind === 'footstepRun' ? (footstepToggle ? 175 : 155) : footstepToggle ? 148 : 132;
      const dur = kind === 'footstepRun' ? 0.055 : 0.068;
      const vol = kind === 'footstepRun' ? 0.036 : 0.028;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + dur);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.015);
      break;
    }
    case 'greet':
      // Sapaan ceria dua nada lembut saat menyapa NPC
      playNote(587.33, 0, 0.11, 0.065, 'sine'); // D5
      playNote(880, 0.08, 0.16, 0.065, 'triangle'); // A5
      break;
    case 'marble':
      playNote(680, 0, 0.1, 0.07, 'sine');
      playNote(920, 0.03, 0.08, 0.04, 'sine');
      break;
    case 'tryAgain':
      playNote(340, 0, 0.16, 0.06, 'triangle');
      playNote(300, 0.14, 0.2, 0.05, 'triangle');
      break;
    case 'success':
      playNote(523.25, 0, 0.14, 0.08, 'triangle');
      playNote(659.25, 0.11, 0.14, 0.08, 'triangle');
      playNote(783.99, 0.22, 0.26, 0.09, 'triangle');
      break;
    case 'treeGrow':
      playNote(440, 0, 0.14, 0.07, 'sine');
      playNote(554.37, 0.12, 0.14, 0.07, 'sine');
      playNote(659.25, 0.24, 0.16, 0.08, 'sine');
      playNote(880, 0.36, 0.35, 0.09, 'sine');
      break;
    case 'night':
      playNote(440, 0, 0.28, 0.05, 'sine');
      playNote(392, 0.24, 0.28, 0.05, 'sine');
      playNote(329.63, 0.48, 0.45, 0.05, 'sine');
      break;
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan
    }
  }
}

/**
 * Membacakan teks bahasa Indonesia memakai Web Speech API (id-ID).
 */
export function speakIndonesian(text: string, options?: { enabled?: boolean; isTK?: boolean }): void {
  if (options?.enabled === false) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = options?.isTK ? 0.88 : 0.96;
    utterance.pitch = 1.05;
    utterance.volume = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const idVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      voices.find((v) => v.name.toLowerCase().includes('indonesia'));
    if (idVoice) {
      utterance.voice = idVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Jika TTS tidak tersedia di perangkat, tetap berjalan mulus tanpa error
  }
}
