import { FacialExpression, GRADE_LABELS, GradeLevel, TutorEkspresi } from '../types/game';

export interface TutorHintRequest {
  grade: GradeLevel;
  misi: string;
  soal: string;
  kunci: string;
  jawaban: string;
  percobaan: number;
  peranTutor: string;
  fallbackHints: {
    attempt1: string;
    attempt2: string;
    attempt3: string;
  };
}

export interface TutorHintResult {
  pesan: string;
  ekspresi: TutorEkspresi;
  facialExpression: FacialExpression;
  usedFallback: boolean;
}

export function mapTutorExpression(ekspresi: TutorEkspresi): FacialExpression {
  if (ekspresi === 'senang') return 'happy';
  if (ekspresi === 'berpikir') return 'neutral';
  return 'proud';
}

function pickStaticFallback(req: TutorHintRequest): TutorHintResult {
  const pesan =
    req.percobaan <= 1
      ? req.fallbackHints.attempt1
      : req.percobaan === 2
        ? req.fallbackHints.attempt2
        : req.fallbackHints.attempt3;

  const ekspresi: TutorEkspresi =
    req.percobaan <= 1 ? 'berpikir' : req.percobaan === 2 ? 'menyemangati' : 'senang';

  return {
    pesan,
    ekspresi,
    facialExpression: mapTutorExpression(ekspresi),
    usedFallback: true,
  };
}

/**
 * Memanggil Tutor AI Gemini melalui server (/api/tutor) HANYA ketika anak salah menjawab.
 * Jika offline atau panggilan AI gagal, otomatis memakai petunjuk cadangan statis.
 */
export async function requestTutorHint(req: TutorHintRequest): Promise<TutorHintResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return pickStaticFallback(req);
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        jenjang: GRADE_LABELS[req.grade].title,
        misi: req.misi,
        soal: req.soal,
        kunci: req.kunci,
        jawaban: req.jawaban,
        percobaan: req.percobaan,
        peranTutor: req.peranTutor,
      }),
    });

    if (!res.ok) {
      return pickStaticFallback(req);
    }

    const data = (await res.json()) as { pesan?: string; ekspresi?: TutorEkspresi };
    if (!data.pesan || typeof data.pesan !== 'string') {
      return pickStaticFallback(req);
    }

    const ekspresi: TutorEkspresi =
      data.ekspresi === 'senang' || data.ekspresi === 'berpikir' || data.ekspresi === 'menyemangati'
        ? data.ekspresi
        : 'menyemangati';

    return {
      pesan: data.pesan.trim(),
      ekspresi,
      facialExpression: mapTutorExpression(ekspresi),
      usedFallback: false,
    };
  } catch {
    return pickStaticFallback(req);
  } finally {
    window.clearTimeout(timeout);
  }
}
