export interface MarbleMathProblem {
  id: string;
  a: number;
  b: number;
  answer: number;
  colorA: { name: string; hex: string; lightHex: string };
  colorB: { name: string; hex: string; lightHex: string };
  choices: number[];
  story: string;
  hint1: string;
  hint2Steps: string;
  similarExample: { x: number; y: number; sum: number };
}

const MARBLE_COLORS = [
  { name: 'biru', hex: '#2563EB', lightHex: '#93C5FD' },
  { name: 'oranye', hex: '#F97316', lightHex: '#FDBA74' },
  { name: 'hijau', hex: '#16A34A', lightHex: '#86EFAC' },
  { name: 'kuning', hex: '#EAB308', lightHex: '#FDE047' },
  { name: 'merah', hex: '#EF4444', lightHex: '#FCA5A5' },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generator soal Matematika Fase A (Penjumlahan sampai 20 dengan kelereng).
 * Semua kunci jawaban dan pilihan dihitung langsung oleh kode (bukan AI).
 */
export function generateMarbleMathSession(count = 3, isTK = false): MarbleMathProblem[] {
  const problems: MarbleMathProblem[] = [];
  const usedPairs = new Set<string>();

  for (let i = 0; i < count; i++) {
    let a = 3;
    let b = 2;

    for (let attempt = 0; attempt < 25; attempt++) {
      if (isTK) {
        // Versi lebih ringan (jumlah <= 10) jika anak TK mencoba
        a = randInt(1, 5);
        b = randInt(1, 5);
      } else if (i === 0) {
        // Soal 1: hangat-hangat (jumlah 6–10)
        a = randInt(3, 6);
        b = randInt(2, 10 - a);
      } else if (i === 1) {
        // Soal 2: menengah (jumlah 11–15)
        a = randInt(5, 9);
        b = randInt(Math.max(2, 11 - a), Math.min(9, 15 - a));
      } else {
        // Soal 3: tantangan Fase A (jumlah 14–20)
        a = randInt(6, 11);
        b = randInt(Math.max(3, 14 - a), Math.min(9, 20 - a));
      }
      const key = `${a}+${b}`;
      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        break;
      }
    }

    const answer = a + b;
    const colorIdxA = i % MARBLE_COLORS.length;
    const colorIdxB = (i + 1) % MARBLE_COLORS.length;
    const colorA = MARBLE_COLORS[colorIdxA];
    const colorB = MARBLE_COLORS[colorIdxB];

    // Buat 3 pengecoh dekat yang masuk akal (tidak <= 0 dan tidak > 20)
    const distractorSet = new Set<number>([answer]);
    const offsets = shuffle([-2, -1, 1, 2, 3, -3]);
    for (const off of offsets) {
      if (distractorSet.size >= 4) break;
      const cand = answer + off;
      if (cand >= 1 && cand <= 20 && cand !== answer) {
        distractorSet.add(cand);
      }
    }

    // Contoh mirip (angka lebih kecil 1)
    const exX = Math.max(1, a - 1);
    const exY = Math.max(1, b - 1);

    // Langkah hitung maju untuk bantuan tingkat 2
    const countingForward: number[] = [];
    for (let step = 1; step <= b; step++) {
      countingForward.push(a + step);
    }

    problems.push({
      id: `math_${i}_${a}_${b}`,
      a,
      b,
      answer,
      colorA,
      colorB,
      choices: shuffle(Array.from(distractorSet)),
      story: `Raka punya ${a} kelereng ${colorA.name} dan ${b} kelereng ${colorB.name}. Berapa jumlah semua kelereng Raka?`,
      hint1: `Coba ketuk kelerengnya satu per satu ya! Mulai dari ${a} kelereng ${colorA.name}, lalu lanjutkan menghitung ${b} kelereng ${colorB.name}.`,
      hint2Steps: `Yuk kita hitung maju bersama dari ${a}: ${countingForward.slice(0, -1).join(', ')}${countingForward.length > 1 ? ', lalu satu lagi!' : ' — tambah 1 langkah dari ' + a + '!'}`,
      similarExample: { x: exX, y: exY, sum: exX + exY },
    });
  }

  return problems;
}
