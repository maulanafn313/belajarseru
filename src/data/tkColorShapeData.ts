export type TKColorId = 'merah' | 'kuning' | 'biru' | 'hijau';
export type TKShapeId = 'lingkaran' | 'persegi' | 'segitiga' | 'bintang';

export interface TKColorMeta {
  id: TKColorId;
  label: string;
  hex: string;
  bgSoft: string;
}

export interface TKShapeMeta {
  id: TKShapeId;
  label: string;
}

export interface TKRoundsItem {
  id: string;
  mode: 'warna' | 'bentuk' | 'gabungan';
  targetColor: TKColorId;
  targetShape: TKShapeId;
  spokenPrompt: string;
  hintPrompt: string;
  options: Array<{
    id: string;
    color: TKColorId;
    shape: TKShapeId;
    isCorrect: boolean;
  }>;
}

export const TK_COLORS: Record<TKColorId, TKColorMeta> = {
  merah: { id: 'merah', label: 'Merah', hex: '#EF4444', bgSoft: '#FEE2E2' },
  kuning: { id: 'kuning', label: 'Kuning', hex: '#FACC15', bgSoft: '#FEF9C3' },
  biru: { id: 'biru', label: 'Biru', hex: '#2563EB', bgSoft: '#DBEAFE' },
  hijau: { id: 'hijau', label: 'Hijau', hex: '#22C55E', bgSoft: '#DCFCE7' },
};

export const TK_SHAPES: Record<TKShapeId, TKShapeMeta> = {
  lingkaran: { id: 'lingkaran', label: 'Lingkaran' },
  persegi: { id: 'persegi', label: 'Persegi' },
  segitiga: { id: 'segitiga', label: 'Segitiga' },
  bintang: { id: 'bintang', label: 'Bintang' },
};

const ALL_COLORS: TKColorId[] = ['merah', 'kuning', 'biru', 'hijau'];
const ALL_SHAPES: TKShapeId[] = ['lingkaran', 'persegi', 'segitiga', 'bintang'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generator Misi TK (Fase Fondasi): Mengenal Warna & Bentuk di Rumah.
 * Dirancang tanpa tuntutan baca-tulis formal — cukup dengar suara dan lihat bentuk besar!
 */
export function generateTKColorShapeSession(): TKRoundsItem[] {
  const pickedColors = shuffle(ALL_COLORS);
  const pickedShapes = shuffle(ALL_SHAPES);

  // Ronde 1: Kenali Warna (bentuk sama, warna berbeda)
  const r1Color = pickedColors[0];
  const r1Shape = pickedShapes[0];
  const r1Options = shuffle(ALL_COLORS.slice(0, 3).includes(r1Color) ? ALL_COLORS.slice(0, 3) : [r1Color, pickedColors[1], pickedColors[2]]).map(
    (c, idx) => ({
      id: `r1_${idx}_${c}`,
      color: c,
      shape: r1Shape,
      isCorrect: c === r1Color,
    })
  );

  // Ronde 2: Kenali Bentuk (warna sama, bentuk berbeda)
  const r2Color = pickedColors[1];
  const r2Shape = pickedShapes[1];
  const r2ShapesList = shuffle([r2Shape, pickedShapes[2], pickedShapes[3]]);
  const r2Options = r2ShapesList.map((s, idx) => ({
    id: `r2_${idx}_${s}`,
    color: r2Color,
    shape: s,
    isCorrect: s === r2Shape,
  }));

  // Ronde 3: Gabungan Warna & Bentuk (cari balok yang cocok dengan keranjang!)
  const r3Color = pickedColors[2];
  const r3Shape = pickedShapes[2];
  const r3Options = shuffle([
    { id: 'r3_ok', color: r3Color, shape: r3Shape, isCorrect: true },
    { id: 'r3_d1', color: pickedColors[3], shape: r3Shape, isCorrect: false },
    { id: 'r3_d2', color: r3Color, shape: pickedShapes[3], isCorrect: false },
  ]);

  return [
    {
      id: 'tk_round_1',
      mode: 'warna',
      targetColor: r1Color,
      targetShape: r1Shape,
      spokenPrompt: `Ayo cari mainan warna ${TK_COLORS[r1Color].label}! Ketuk gambar yang warnanya sama dengan kotak contoh ya.`,
      hintPrompt: `Lihat warna kotak di atas: warna ${TK_COLORS[r1Color].label}. Yuk cari mainan yang warnanya sama!`,
      options: r1Options,
    },
    {
      id: 'tk_round_2',
      mode: 'bentuk',
      targetColor: r2Color,
      targetShape: r2Shape,
      spokenPrompt: `Sekarang ayo cari mainan bentuk ${TK_SHAPES[r2Shape].label}!`,
      hintPrompt: `Perhatikan bentuk contoh di atas: bentuk ${TK_SHAPES[r2Shape].label}. Coba cari yang bentuknya sama persis!`,
      options: r2Options,
    },
    {
      id: 'tk_round_3',
      mode: 'gabungan',
      targetColor: r3Color,
      targetShape: r3Shape,
      spokenPrompt: `Hebat! Terakhir, masukkan mainan bentuk ${TK_SHAPES[r3Shape].label} warna ${TK_COLORS[r3Color].label} ke keranjang!`,
      hintPrompt: `Harus sama dua-duanya ya: bentuk ${TK_SHAPES[r3Shape].label} dan warna ${TK_COLORS[r3Color].label}!`,
      options: r3Options,
    },
  ];
}
