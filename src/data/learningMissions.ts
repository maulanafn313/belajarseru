import { GradeLevel, LearningQuestion, MissionId, ReviewTopicItem } from '../types/game';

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

function formatRp(amount: number): string {
  return 'Rp' + amount.toLocaleString('id-ID');
}

function buildNumberChoices(answer: number, step: number, minVal: number, isRp = false) {
  const set = new Set<number>([answer]);
  const offsets = shuffle([-2, -1, 1, 2, 3, -3]);
  for (const off of offsets) {
    if (set.size >= 4) break;
    const cand = answer + off * step;
    if (cand >= minVal && cand !== answer) {
      set.add(cand);
    }
  }
  while (set.size < 4) {
    set.add(answer + set.size * step);
  }
  return shuffle(Array.from(set)).map((n) => ({
    id: `c_${n}`,
    label: isRp ? formatRp(n) : String(n),
  }));
}

// ============================================================
// 1. PASAR DESA — UANG RUPIAH & BELANJA (TK, Fase A, B, C)
// ============================================================
function generatePasarQuestions(grade: GradeLevel, count = 3): LearningQuestion[] {
  const qs: LearningQuestion[] = [];

  if (grade === 'TK') {
    const snacks = [
      { name: 'pisang', color: '#FACC15', emoji: '🍌' },
      { name: 'jeruk', color: '#F97316', emoji: '🍊' },
      { name: 'apel', color: '#EF4444', emoji: '🍎' },
      { name: 'kue bolu', color: '#F59E0B', emoji: '🧁' },
    ];
    for (let i = 0; i < count; i++) {
      const a = randInt(1, 5);
      const b = randInt(1, 4);
      const ans = a + b;
      const itemA = snacks[i % snacks.length];
      const itemB = snacks[(i + 1) % snacks.length];
      const choices = buildNumberChoices(ans, 1, 1, false);
      qs.push({
        id: `pasar_tk_${i}_${a}_${b}`,
        missionId: 'pasar_rupiah',
        topicTag: 'Belanja & Hitung 1–10 di Pasar',
        grade,
        prompt: `Di warung ada ${a} ${itemA.name} dan ${b} ${itemB.name}. Berapa jumlah semuanya?`,
        spokenPrompt: `Ayo hitung belanjaan! Ada ${a} ${itemA.name} dan ${b} ${itemB.name}. Semua jadi berapa ya?`,
        visualGroupA: Array.from({ length: a }).map((_, k) => ({
          kind: 'fruit',
          label: String(k + 1),
          color: itemA.color,
          emoji: itemA.emoji,
        })),
        visualGroupB: Array.from({ length: b }).map((_, k) => ({
          kind: 'fruit',
          label: String(a + k + 1),
          color: itemB.color,
          emoji: itemB.emoji,
        })),
        visualOperator: '+',
        choices,
        correctChoiceId: `c_${ans}`,
        answerText: String(ans),
        fallbackHints: {
          attempt1: `Yuk hitung lagi pelan-pelan. Ada berapa ${itemA.name} di keranjang pertama?`,
          attempt2: `Hitung gambar ${itemA.name} lalu lanjutkan menghitung gambar ${itemB.name} satu per satu.`,
          attempt3: `Contoh mirip: 2 pisang + 2 jeruk = 4. Sekarang coba hitung ${a} + ${b} lagi ya!`,
        },
      });
    }
    return qs;
  }

  if (grade === 'SD_A') {
    const items = [
      { name: 'kue lapis', emoji: '🍰' },
      { name: 'susu kotak', emoji: '🥛' },
      { name: 'roti hangat', emoji: '🍞' },
      { name: 'pisang goreng', emoji: '🍌' },
    ];
    for (let i = 0; i < count; i++) {
      if (i < 2) {
        // Penjumlahan harga uang Rupiah sederhana
        const p1 = randInt(1, 5) * 1000;
        const p2 = randInt(1, 4) * 1000;
        const ans = p1 + p2;
        const it1 = items[i % items.length];
        const it2 = items[(i + 1) % items.length];
        qs.push({
          id: `pasar_a_add_${i}_${p1}_${p2}`,
          missionId: 'pasar_rupiah',
          topicTag: 'Jumlah Uang Rupiah di Pasar',
          grade,
          prompt: `Harga ${it1.name} ${formatRp(p1)} dan ${it2.name} ${formatRp(p2)}. Berapa total yang harus dibayar?`,
          spokenPrompt: `Harga ${it1.name} ${p1} rupiah dan ${it2.name} ${p2} rupiah. Berapa total bayarnya?`,
          visualGroupA: [{ kind: 'coin', label: formatRp(p1), color: '#FBBF24', emoji: it1.emoji }],
          visualGroupB: [{ kind: 'coin', label: formatRp(p2), color: '#F97316', emoji: it2.emoji }],
          visualOperator: '+',
          choices: buildNumberChoices(ans, 1000, 1000, true),
          correctChoiceId: `c_${ans}`,
          answerText: formatRp(ans),
          fallbackHints: {
            attempt1: `Coba lihat koin ribuannya. ${p1 / 1000} ribu ditambah ${p2 / 1000} ribu jadi berapa ribu?`,
            attempt2: `Bayangkan ${p1 / 1000} lembar seribuan ditambah ${p2 / 1000} lembar seribuan di meja warung.`,
            attempt3: `Contoh mirip: Rp2.000 + Rp3.000 = Rp5.000. Yuk hitung ${formatRp(p1)} + ${formatRp(p2)}!`,
          },
        });
      } else {
        // Kembalian sederhana dari Rp5.000 atau Rp10.000
        const paid = 10000;
        const price = randInt(3, 8) * 1000;
        const ans = paid - price;
        qs.push({
          id: `pasar_a_chg_${i}_${price}`,
          missionId: 'pasar_rupiah',
          topicTag: 'Kembalian Uang Rupiah',
          grade,
          prompt: `Kamu membayar ${formatRp(paid)} untuk belanja seharga ${formatRp(price)}. Berapa uang kembalianmu?`,
          spokenPrompt: `Kamu bayar ${paid} rupiah untuk belanja ${price} rupiah. Berapa uang kembaliannya?`,
          visualGroupA: [{ kind: 'coin', label: formatRp(paid), color: '#2563EB', emoji: '💵' }],
          visualGroupB: [{ kind: 'coin', label: formatRp(price), color: '#EF4444', emoji: '🛍️' }],
          visualOperator: '-',
          choices: buildNumberChoices(ans, 1000, 1000, true),
          correctChoiceId: `c_${ans}`,
          answerText: formatRp(ans),
          fallbackHints: {
            attempt1: `Kalau punya 10 ribu lalu dipakai ${price / 1000} ribu, sisanya tinggal berapa ribu?`,
            attempt2: `Hitung maju dari ${price / 1000} ribu menuju 10 ribu memakai lembaran seribuan.`,
            attempt3: `Contoh mirip: bayar Rp5.000 untuk harga Rp3.000, kembaliannya Rp2.000.`,
          },
        });
      }
    }
    return qs;
  }

  if (grade === 'SD_B') {
    for (let i = 0; i < count; i++) {
      if (i === 0) {
        const qty = randInt(3, 5);
        const unit = randInt(2, 5) * 1000;
        const ans = qty * unit;
        qs.push({
          id: `pasar_b_mul_${qty}_${unit}`,
          missionId: 'pasar_rupiah',
          topicTag: 'Perkalian Harga Belanja',
          grade,
          prompt: `Bu Warung menjual tempe ${formatRp(unit)} per bungkus. Jika membeli ${qty} bungkus, berapa total harganya?`,
          spokenPrompt: `Satu bungkus tempe harganya ${unit} rupiah. Jika beli ${qty} bungkus, berapa totalnya?`,
          visualGroupA: Array.from({ length: qty }).map(() => ({
            kind: 'item',
            label: formatRp(unit),
            color: '#F59E0B',
            emoji: '🧺',
          })),
          visualOperator: 'none',
          choices: buildNumberChoices(ans, unit, unit, true),
          correctChoiceId: `c_${ans}`,
          answerText: formatRp(ans),
          fallbackHints: {
            attempt1: `Jika 1 bungkus ${formatRp(unit)}, coba jumlahkan ${formatRp(unit)} sebanyak ${qty} kali.`,
            attempt2: `Hitung tiap keranjang tempe di atas: ${qty} kelompok berisi ${formatRp(unit)}.`,
            attempt3: `Contoh mirip: 3 bungkus × Rp2.000 = Rp6.000. Sekarang coba ${qty} × ${formatRp(unit)}!`,
          },
        });
      } else if (i === 1) {
        const p1 = randInt(6, 12) * 1000;
        const p2 = randInt(4, 9) * 1000;
        const ans = p1 + p2;
        qs.push({
          id: `pasar_b_sum_${p1}_${p2}`,
          missionId: 'pasar_rupiah',
          topicTag: 'Penjumlahan Belanja Pasar',
          grade,
          prompt: `Di pasar kamu membeli beras ${formatRp(p1)} dan telur ${formatRp(p2)}. Berapa total belanjanya?`,
          spokenPrompt: `Beras harganya ${p1} rupiah dan telur ${p2} rupiah. Berapa jumlah harga keduanya?`,
          visualGroupA: [{ kind: 'coin', label: formatRp(p1), color: '#22C55E', emoji: '🌾' }],
          visualGroupB: [{ kind: 'coin', label: formatRp(p2), color: '#F97316', emoji: '🥚' }],
          visualOperator: '+',
          choices: buildNumberChoices(ans, 1000, 5000, true),
          correctChoiceId: `c_${ans}`,
          answerText: formatRp(ans),
          fallbackHints: {
            attempt1: `Coba jumlahkan angka ribuannya dulu: ${p1 / 1000} ditambah ${p2 / 1000}.`,
            attempt2: `Gabungkan harga beras dan harga telur di meja Bu Warung secara bertahap.`,
            attempt3: `Contoh mirip: Rp10.000 + Rp5.000 = Rp15.000. Coba hitung lagi ya!`,
          },
        });
      } else {
        const paid = 50000;
        const total = randInt(24, 42) * 1000;
        const ans = paid - total;
        qs.push({
          id: `pasar_b_chg_${total}`,
          missionId: 'pasar_rupiah',
          topicTag: 'Menghitung Kembalian Rp50.000',
          grade,
          prompt: `Total belanja keluarga adalah ${formatRp(total)}. Jika dibayar dengan selembar ${formatRp(paid)}, berapa kembaliannya?`,
          spokenPrompt: `Total belanja ${total} rupiah dibayar ${paid} rupiah. Berapa uang kembaliannya?`,
          visualGroupA: [{ kind: 'coin', label: formatRp(paid), color: '#2563EB', emoji: '💵' }],
          visualGroupB: [{ kind: 'coin', label: formatRp(total), color: '#EF4444', emoji: '🧺' }],
          visualOperator: '-',
          choices: buildNumberChoices(ans, 1000, 2000, true),
          correctChoiceId: `c_${ans}`,
          answerText: formatRp(ans),
          fallbackHints: {
            attempt1: `Berapa ribu lagi dari ${total / 1000} ribu supaya genap menjadi 50 ribu?`,
            attempt2: `Bayangkan mengurangi 50 lembar seribuan dengan ${total / 1000} lembar seribuan.`,
            attempt3: `Contoh mirip: Rp50.000 - Rp35.000 = Rp15.000. Coba cek selisihnya sekali lagi!`,
          },
        });
      }
    }
    return qs;
  }

  // SD_C (Fase C: Kelas 5–6 — diskon, multi-item, anggaran)
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      const price = randInt(2, 5) * 10000;
      const pct = [10, 20, 25][randInt(0, 2)];
      const disc = (price * pct) / 100;
      const ans = price - disc;
      qs.push({
        id: `pasar_c_disc_${price}_${pct}`,
        missionId: 'pasar_rupiah',
        topicTag: 'Diskon & Persen di Pasar',
        grade,
        prompt: `Tas belanja seharga ${formatRp(price)} mendapat potongan harga ${pct}%. Berapa harga yang harus dibayar?`,
        spokenPrompt: `Tas seharga ${price} rupiah mendapat diskon ${pct} persen. Berapa harga setelah diskon?`,
        visualGroupA: [{ kind: 'item', label: formatRp(price), color: '#2563EB', emoji: '🎒' }],
        visualGroupB: [{ kind: 'coin', label: `Diskon ${pct}%`, color: '#16A34A', emoji: '🏷️' }],
        visualOperator: '-',
        choices: buildNumberChoices(ans, 2000, 5000, true),
        correctChoiceId: `c_${ans}`,
        answerText: formatRp(ans),
        fallbackHints: {
          attempt1: `Hitung dulu berapa rupiah potongan ${pct}% dari ${formatRp(price)} ya.`,
          attempt2: `Setelah tahu besar potongan di label harga, kurangkan dari harga awal ${formatRp(price)}.`,
          attempt3: `Contoh mirip: 10% dari Rp20.000 adalah Rp2.000, jadi bayarnya Rp18.000.`,
        },
      });
    } else if (i === 1) {
      const qtyA = randInt(2, 4);
      const priceA = randInt(4, 7) * 1000;
      const priceB = randInt(8, 15) * 1000;
      const ans = qtyA * priceA + priceB;
      qs.push({
        id: `pasar_c_mix_${qtyA}_${priceA}_${priceB}`,
        missionId: 'pasar_rupiah',
        topicTag: 'Operasi Campuran Belanja',
        grade,
        prompt: `Beli ${qtyA} kg jeruk seharga ${formatRp(priceA)}/kg dan 1 sisir pisang ${formatRp(priceB)}. Berapa total semuanya?`,
        spokenPrompt: `Beli ${qtyA} kilogram jeruk masing-masing ${priceA} rupiah ditambah pisang ${priceB} rupiah. Berapa totalnya?`,
        visualGroupA: [{ kind: 'fruit', label: `${qtyA} × ${formatRp(priceA)}`, color: '#F97316', emoji: '🍊' }],
        visualGroupB: [{ kind: 'fruit', label: formatRp(priceB), color: '#EAB308', emoji: '🍌' }],
        visualOperator: '+',
        choices: buildNumberChoices(ans, 2000, 10000, true),
        correctChoiceId: `c_${ans}`,
        answerText: formatRp(ans),
        fallbackHints: {
          attempt1: `Kalikan dulu harga ${qtyA} kg jeruk sebelum ditambah harga pisang.`,
          attempt2: `Hitung kelompok jeruk di keranjang kiri, lalu gabungkan dengan harga pisang di kanan.`,
          attempt3: `Contoh mirip: (2 × Rp5.000) + Rp10.000 = Rp10.000 + Rp10.000 = Rp20.000.`,
        },
      });
    } else {
      const budget = 100000;
      const spent = randInt(55, 85) * 1000;
      const ans = budget - spent;
      qs.push({
        id: `pasar_c_bud_${spent}`,
        missionId: 'pasar_rupiah',
        topicTag: 'Anggaran Belanja Rp100.000',
        grade,
        prompt: `Anggaran belanja mingguan ${formatRp(budget)}. Setelah belanja kebutuhan dapur ${formatRp(spent)}, berapa sisa uang yang bisa ditabung?`,
        spokenPrompt: `Anggaran ${budget} rupiah terpakai ${spent} rupiah. Berapa sisa uang yang bisa ditabung?`,
        visualGroupA: [{ kind: 'coin', label: formatRp(budget), color: '#DC2626', emoji: '💵' }],
        visualGroupB: [{ kind: 'item', label: formatRp(spent), color: '#F59E0B', emoji: '🧺' }],
        visualOperator: '-',
        choices: buildNumberChoices(ans, 5000, 5000, true),
        correctChoiceId: `c_${ans}`,
        answerText: formatRp(ans),
        fallbackHints: {
          attempt1: `Kurangkan anggaran 100 ribu dengan belanja ${spent / 1000} ribu.`,
          attempt2: `Hitung berapa ribu lagi dari ${spent / 1000} ribu menuju 100 ribu.`,
          attempt3: `Contoh mirip: Rp100.000 - Rp70.000 = Rp30.000. Coba hitung lagi ya!`,
        },
      });
    }
  }
  return qs;
}

// ============================================================
// 2. KEBUN DESA — MENGHITUNG, MEMILAH & SAINS (TK, Fase A, B, C)
// ============================================================
function generateKebunQuestions(grade: GradeLevel, count = 3): LearningQuestion[] {
  const qs: LearningQuestion[] = [];

  if (grade === 'TK') {
    const items: LearningQuestion[] = [
      {
        id: 'kebun_tk_1',
        missionId: 'kebun_panen',
        topicTag: 'Memilah Sayur & Buah di Kebun',
        grade,
        prompt: 'Mana yang termasuk SAYURAN hijau di kebun Pak Tani?',
        spokenPrompt: 'Ayo bantu Pak Tani memilah! Mana yang termasuk sayuran berwarna hijau?',
        visualGroupA: [
          { kind: 'veggie', label: 'Sayur Hijau', color: '#22C55E', emoji: '🥬' },
        ],
        visualOperator: 'none',
        choices: shuffle([
          { id: 'sawi', label: '🥬 Sawi Hijau', colorHex: '#DCFCE7' },
          { id: 'apel', label: '🍎 Apel Merah', colorHex: '#FEE2E2' },
          { id: 'pisang', label: '🍌 Pisang Kuning', colorHex: '#FEF9C3' },
        ]),
        correctChoiceId: 'sawi',
        answerText: 'Sawi Hijau',
        fallbackHints: {
          attempt1: 'Coba lihat warnanya, mana yang daunnya berwarna hijau?',
          attempt2: 'Sayuran daun di kebun Pak Tani berwarna hijau segar seperti gambar di atas.',
          attempt3: 'Contoh mirip: Bayam adalah sayur hijau. Sekarang pilih sayur hijau lainnya ya!',
        },
      },
      (() => {
        const n = randInt(4, 8);
        return {
          id: `kebun_tk_2_${n}`,
          missionId: 'kebun_panen' as const,
          topicTag: 'Menghitung Buah 1–10 di Kebun',
          grade,
          prompt: `Ayo hitung berapa buah tomat merah di keranjang Pak Tani!`,
          spokenPrompt: `Ayo hitung bersama, ada berapa buah tomat merah di keranjang Pak Tani?`,
          visualGroupA: Array.from({ length: n }).map((_, i) => ({
            kind: 'fruit' as const,
            label: String(i + 1),
            color: '#EF4444',
            emoji: '🍅',
          })),
          visualOperator: 'none' as const,
          choices: buildNumberChoices(n, 1, 1, false),
          correctChoiceId: `c_${n}`,
          answerText: String(n),
          fallbackHints: {
            attempt1: 'Yuk tunjuk tomatnya satu per satu sambil berhitung dari satu!',
            attempt2: 'Lihat angka kecil di bawah setiap buah tomat merah di keranjang.',
            attempt3: 'Contoh mirip: 3 tomat dihitung satu, dua, tiga. Sekarang hitung tomat di keranjang lagi ya!',
          },
        };
      })(),
      {
        id: 'kebun_tk_3',
        missionId: 'kebun_panen',
        topicTag: 'Merawat Tanaman Kebun',
        grade,
        prompt: 'Supaya tanaman kebun tumbuh segar, apa yang dibutuhkan tanaman?',
        spokenPrompt: 'Supaya tanaman di kebun tumbuh subur, tanaman butuh apa ya?',
        visualGroupA: [{ kind: 'veggie', label: 'Tanaman', color: '#22C55E', emoji: '🌱' }],
        visualOperator: 'none',
        choices: shuffle([
          { id: 'air_matahari', label: '💧 Air & ☀️ Matahari' },
          { id: 'batu', label: '🪨 Batu & Pasir Saja' },
          { id: 'mainan', label: '🧸 Mainan Plastik' },
        ]),
        correctChoiceId: 'air_matahari',
        answerText: 'Air & Matahari',
        fallbackHints: {
          attempt1: 'Apa yang kita siramkan ke tanaman setiap pagi?',
          attempt2: 'Tanaman di kebun Pak Tani disiram air dan butuh sinar matahari pagi.',
          attempt3: 'Contoh mirip: Pohon Ilmu kita juga suka disiram air dan cahaya matahari!',
        },
      },
    ];
    return items.slice(0, count);
  }

  if (grade === 'SD_A') {
    const a = randInt(8, 15);
    const b = randInt(3, 6);
    const diff = a - b;
    const sumA = randInt(5, 9);
    const sumB = randInt(4, 9);
    const sumAns = sumA + sumB;

    return [
      {
        id: `kebun_a_1_${a}_${b}`,
        missionId: 'kebun_panen',
        topicTag: 'Pengurangan Hasil Panen',
        grade,
        prompt: `Pak Tani memetik ${a} mangga. Sebanyak ${b} mangga diberikan kepada tetangga. Berapa sisa mangga Pak Tani?`,
        spokenPrompt: `Pak Tani punya ${a} mangga, lalu ${b} mangga dibagikan ke tetangga. Berapa sisanya?`,
        visualGroupA: Array.from({ length: a }).map((_, k) => ({
          kind: 'fruit',
          label: String(k + 1),
          color: '#F59E0B',
          emoji: '🥭',
        })),
        visualGroupB: Array.from({ length: b }).map((_, k) => ({
          kind: 'fruit',
          label: String(k + 1),
          color: '#FB923C',
          emoji: '🎁',
        })),
        visualOperator: '-',
        choices: buildNumberChoices(diff, 1, 1, false),
        correctChoiceId: `c_${diff}`,
        answerText: String(diff),
        fallbackHints: {
          attempt1: `Jika ${a} mangga diambil ${b}, jumlahnya bertambah atau berkurang?`,
          attempt2: `Hitung mundur ${b} langkah dari ${a} mangga di keranjang Pak Tani.`,
          attempt3: `Contoh mirip: 10 mangga dibagikan 3, sisanya 7 mangga. Sekarang coba ${a} - ${b}!`,
        },
      },
      {
        id: `kebun_a_2_${sumA}_${sumB}`,
        missionId: 'kebun_panen',
        topicTag: 'Penjumlahan Sayur di Kebun',
        grade,
        prompt: `Di kebun ada ${sumA} wortel dan ${sumB} jagung. Berapa jumlah semua hasil panen itu?`,
        spokenPrompt: `Ada ${sumA} wortel dan ${sumB} jagung. Berapa jumlah semuanya?`,
        visualGroupA: Array.from({ length: sumA }).map(() => ({
          kind: 'veggie',
          label: '1',
          color: '#F97316',
          emoji: '🥕',
        })),
        visualGroupB: Array.from({ length: sumB }).map(() => ({
          kind: 'veggie',
          label: '1',
          color: '#EAB308',
          emoji: '🌽',
        })),
        visualOperator: '+',
        choices: buildNumberChoices(sumAns, 1, 2, false),
        correctChoiceId: `c_${sumAns}`,
        answerText: String(sumAns),
        fallbackHints: {
          attempt1: `Mulai dari ${sumA} wortel, lalu lanjutkan menghitung ${sumB} jagungnya.`,
          attempt2: `Gabungkan kelompok wortel dan kelompok jagung di keranjang panen.`,
          attempt3: `Contoh mirip: 5 wortel + 4 jagung = 9. Yuk coba lagi!`,
        },
      },
      {
        id: 'kebun_a_3',
        missionId: 'kebun_panen',
        topicTag: 'Kebutuhan Dasar Tanaman',
        grade,
        prompt: 'Daun tanaman di kebun mulai layu karena tanahnya kering. Apa yang sebaiknya dilakukan?',
        spokenPrompt: 'Tanaman di kebun mulai layu karena tanahnya kering. Apa yang sebaiknya kita lakukan?',
        visualGroupA: [{ kind: 'veggie', label: 'Kebun Kering', color: '#D97706', emoji: '🪴' }],
        visualOperator: 'none',
        choices: shuffle([
          { id: 'siram', label: 'Menyiram dengan air secukupnya' },
          { id: 'tutup', label: 'Menutupnya di tempat gelap' },
          { id: 'cabut', label: 'Mencabut semua daunnya' },
        ]),
        correctChoiceId: 'siram',
        answerText: 'Menyiram dengan air secukupnya',
        fallbackHints: {
          attempt1: 'Kalau tanahnya kering, tanaman sedang haus akan apa ya?',
          attempt2: 'Lihat gembor penyiram air di dekat Pak Tani di kebun.',
          attempt3: 'Contoh mirip: Sama seperti kita minum saat haus, tanaman perlu disiram air.',
        },
      },
    ];
  }

  if (grade === 'SD_B') {
    const baskets = randInt(3, 5);
    const perBasket = randInt(4, 7);
    const totalFruit = baskets * perBasket;
    const rows = randInt(4, 6);
    const cols = randInt(3, 6);
    const totalPlants = rows * cols;

    return [
      {
        id: `kebun_b_div_${totalFruit}_${baskets}`,
        missionId: 'kebun_panen',
        topicTag: 'Pembagian Adil Hasil Panen',
        grade,
        prompt: `Pak Tani memanen ${totalFruit} jeruk dan membaginya sama rata ke dalam ${baskets} keranjang. Berapa jeruk di setiap keranjang?`,
        spokenPrompt: `${totalFruit} jeruk dibagi sama rata ke ${baskets} keranjang. Berapa isi tiap keranjang?`,
        visualGroupA: [{ kind: 'fruit', label: `${totalFruit} jeruk`, color: '#F97316', emoji: '🍊' }],
        visualGroupB: [{ kind: 'item', label: `${baskets} keranjang`, color: '#D97706', emoji: '🧺' }],
        visualOperator: '÷',
        choices: buildNumberChoices(perBasket, 1, 2, false),
        correctChoiceId: `c_${perBasket}`,
        answerText: String(perBasket),
        fallbackHints: {
          attempt1: `${baskets} dikali berapa supaya hasilnya tepat ${totalFruit}?`,
          attempt2: `Bayangkan memasukkan jeruk satu per satu ke ${baskets} keranjang sampai habis.`,
          attempt3: `Contoh mirip: 12 jeruk dibagi 3 keranjang = 4 jeruk per keranjang.`,
        },
      },
      {
        id: `kebun_b_mul_${rows}_${cols}`,
        missionId: 'kebun_panen',
        topicTag: 'Perkalian Baris Tanaman',
        grade,
        prompt: `Di kebun terdapat ${rows} baris tanaman cabai. Setiap baris berisi ${cols} pohon cabai. Berapa jumlah semua pohon cabai?`,
        spokenPrompt: `Ada ${rows} baris cabai, tiap baris ada ${cols} pohon. Berapa total pohon cabainya?`,
        visualGroupA: [{ kind: 'veggie', label: `${rows} baris`, color: '#16A34A', emoji: '🌶️' }],
        visualGroupB: [{ kind: 'veggie', label: `${cols} pohon/baris`, color: '#EF4444', emoji: '🌱' }],
        visualOperator: '×',
        choices: buildNumberChoices(totalPlants, 2, 6, false),
        correctChoiceId: `c_${totalPlants}`,
        answerText: String(totalPlants),
        fallbackHints: {
          attempt1: `Coba jumlahkan angka ${cols} sebanyak ${rows} kali.`,
          attempt2: `Hitung baris pertama ${cols} pohon, baris kedua jadi ${cols * 2}, lanjutkan sampai ${rows} baris.`,
          attempt3: `Contoh mirip: 3 baris × 4 pohon = 12 pohon. Sekarang hitung ${rows} × ${cols}!`,
        },
      },
      {
        id: 'kebun_b_frac',
        missionId: 'kebun_panen',
        topicTag: 'Pecahan Bagian Kebun',
        grade,
        prompt: 'Sebuah petak kebun dibagi 4 bagian sama besar. 1 bagian ditanami tomat. Bagian tomat itu adalah pecahan...',
        spokenPrompt: 'Petak kebun dibagi 4 bagian sama besar, dan 1 bagian ditanami tomat. Pecahannya adalah?',
        visualGroupA: [
          { kind: 'fruit', label: 'Tomat', color: '#EF4444', emoji: '🍅' },
          { kind: 'veggie', label: 'Kosong', color: '#BBF7D0', emoji: '🟩' },
          { kind: 'veggie', label: 'Kosong', color: '#BBF7D0', emoji: '🟩' },
          { kind: 'veggie', label: 'Kosong', color: '#BBF7D0', emoji: '🟩' },
        ],
        visualOperator: 'none',
        choices: shuffle([
          { id: '1/4', label: '1/4 (Seperempat)' },
          { id: '1/2', label: '1/2 (Setengah)' },
          { id: '3/4', label: '3/4 (Tiga perempat)' },
          { id: '1/3', label: '1/3 (Sepertiga)' },
        ]),
        correctChoiceId: '1/4',
        answerText: '1/4 (Seperempat)',
        fallbackHints: {
          attempt1: 'Ada berapa kotak petak semuanya, dan berapa kotak yang berisi tomat?',
          attempt2: 'Bagian yang ditanami tomat ada 1 kotak dari 4 kotak petak kebun di atas.',
          attempt3: 'Contoh mirip: 1 potong dari 2 bagian sama besar disebut 1/2.',
        },
      },
    ];
  }

  // SD_C (Fase C: Kelas 5–6 — luas kebun, rata-rata panen, perbandingan)
  const len = randInt(6, 12);
  const wid = randInt(4, 8);
  const area = len * wid;

  const baseAvg = randInt(12, 20);
  const d1 = baseAvg - 3;
  const d2 = baseAvg;
  const d3 = baseAvg + 3;

  const ratioScale = randInt(3, 6);
  const apples = 2 * ratioScale;
  const oranges = 3 * ratioScale;

  return [
    {
      id: `kebun_c_area_${len}_${wid}`,
      missionId: 'kebun_panen',
      topicTag: 'Luas Petak Kebun Persegi Panjang',
      grade,
      prompt: `Petak kebun sayur berbentuk persegi panjang dengan panjang ${len} meter dan lebar ${wid} meter. Berapa luas petak kebun itu (m²)?`,
      spokenPrompt: `Kebun persegi panjang memiliki panjang ${len} meter dan lebar ${wid} meter. Berapa luasnya?`,
      visualGroupA: [{ kind: 'veggie', label: `Panjang ${len} m`, color: '#16A34A', emoji: '📏' }],
      visualGroupB: [{ kind: 'veggie', label: `Lebar ${wid} m`, color: '#22C55E', emoji: '📐' }],
      visualOperator: '×',
      choices: buildNumberChoices(area, 4, 12, false).map((c) => ({ ...c, label: `${c.label} m²` })),
      correctChoiceId: `c_${area}`,
      answerText: `${area} m²`,
      fallbackHints: {
        attempt1: `Ingat rumus luas persegi panjang: panjang dikali lebar.`,
        attempt2: `Kalikan sisi panjang ${len} meter dengan sisi lebar ${wid} meter di petak kebun.`,
        attempt3: `Contoh mirip: kebun 5 m × 4 m memiliki luas 20 m².`,
      },
    },
    {
      id: `kebun_c_avg_${baseAvg}`,
      missionId: 'kebun_panen',
      topicTag: 'Rata-rata Panen Harian',
      grade,
      prompt: `Hasil panen tomat Pak Tani selama 3 hari adalah ${d1} kg, ${d2} kg, dan ${d3} kg. Berapa rata-rata panen per hari?`,
      spokenPrompt: `Panen 3 hari berturut-turut adalah ${d1}, ${d2}, dan ${d3} kilogram. Berapa rata-rata per harinya?`,
      visualGroupA: [
        { kind: 'fruit', label: `${d1} kg`, color: '#EF4444', emoji: '🍅' },
        { kind: 'fruit', label: `${d2} kg`, color: '#EF4444', emoji: '🍅' },
        { kind: 'fruit', label: `${d3} kg`, color: '#EF4444', emoji: '🍅' },
      ],
      visualOperator: 'none',
      choices: buildNumberChoices(baseAvg, 2, 6, false).map((c) => ({ ...c, label: `${c.label} kg` })),
      correctChoiceId: `c_${baseAvg}`,
      answerText: `${baseAvg} kg`,
      fallbackHints: {
        attempt1: `Jumlahkan dulu ketiga hasil panen, lalu bagi dengan 3 hari.`,
        attempt2: `Coba pindahkan 3 kg dari hari ketiga ke hari pertama agar ketiganya sama rata!`,
        attempt3: `Contoh mirip: rata-rata dari 8, 10, dan 12 adalah 30 ÷ 3 = 10.`,
      },
    },
    {
      id: `kebun_c_ratio_${ratioScale}`,
      missionId: 'kebun_panen',
      topicTag: 'Perbandingan Buah di Kebun',
      grade,
      prompt: `Perbandingan jumlah apel dan jeruk di keranjang adalah 2 : 3. Jika ada ${apples} apel, berapa banyak jeruk?`,
      spokenPrompt: `Perbandingan apel dan jeruk 2 banding 3. Jika apel ada ${apples} buah, berapa banyak jeruk?`,
      visualGroupA: [{ kind: 'fruit', label: `Apel = ${apples} (bagian 2)`, color: '#EF4444', emoji: '🍎' }],
      visualGroupB: [{ kind: 'fruit', label: `Jeruk = ? (bagian 3)`, color: '#F97316', emoji: '🍊' }],
      visualOperator: 'vs',
      choices: buildNumberChoices(oranges, 3, 3, false),
      correctChoiceId: `c_${oranges}`,
      answerText: String(oranges),
      fallbackHints: {
        attempt1: `Kalau 2 bagian bernilai ${apples} buah, berarti 1 bagian bernilai berapa buah?`,
        attempt2: `Bagi ${apples} dengan 2 untuk tahu nilai 1 bagian, lalu kalikan dengan 3 bagian jeruk.`,
        attempt3: `Contoh mirip: perbandingan 2 : 3, jika 2 bagian = 4, maka 1 bagian = 2, jadi 3 bagian = 6.`,
      },
    },
  ];
}

// ============================================================
// 3. PERPUSTAKAAN DESA — HURUF, SUKU KATA, MEMBACA (TK, Fase A, B, C)
// ============================================================
function generatePerpustakaanQuestions(grade: GradeLevel, count = 3): LearningQuestion[] {
  if (grade === 'TK') {
    const bank = shuffle([
      { letter: 'A', word: 'Apel', emoji: '🍎', distractors: ['B', 'K', 'M'] },
      { letter: 'B', word: 'Bola', emoji: '⚽', distractors: ['A', 'S', 'P'] },
      { letter: 'K', word: 'Kelapa', emoji: '🥥', distractors: ['M', 'B', 'T'] },
      { letter: 'M', word: 'Mangga', emoji: '🥭', distractors: ['A', 'K', 'R'] },
      { letter: 'P', word: 'Pisang', emoji: '🍌', distractors: ['B', 'L', 'D'] },
    ]).slice(0, count);

    return bank.map((item, idx) => ({
      id: `perpus_tk_${idx}_${item.letter}`,
      missionId: 'perpustakaan_baca',
      topicTag: 'Mengenal Huruf Awal & Bunyi',
      grade,
      prompt: `Kata "${item.word}" diawali huruf apa ya?`,
      spokenPrompt: `Dengarkan bunyinya! ${item.word}... ${item.word} dimulai dengan huruf apa?`,
      visualGroupA: [{ kind: 'letter', label: item.word, color: '#2563EB', emoji: item.emoji }],
      visualOperator: 'none',
      choices: shuffle([item.letter, ...item.distractors.slice(0, 2)]).map((l) => ({
        id: `ltr_${l}`,
        label: l,
      })),
      correctChoiceId: `ltr_${item.letter}`,
      answerText: item.letter,
      fallbackHints: {
        attempt1: `Coba ucapkan pelan-pelan: "${item.word}". Bunyi paling depannya apa?`,
        attempt2: `Lihat huruf pertama di kartu gambar ${item.word} di rak buku.`,
        attempt3: `Contoh mirip: "Ibu" diawali huruf I. Sekarang lihat huruf depan "${item.word}" ya!`,
      },
    }));
  }

  if (grade === 'SD_A') {
    const syllables = shuffle([
      { s1: 'BU', s2: 'KU', word: 'BUKU', emoji: '📖', wrong: ['BAKU', 'KUBU', 'BOLA'] },
      { s1: 'PA', s2: 'SAR', word: 'PASAR', emoji: '🏪', wrong: ['PASIR', 'SAPAR', 'PAGAR'] },
      { s1: 'SA', s2: 'WAH', word: 'SAWAH', emoji: '🌾', wrong: ['SAPI', 'WAJAH', 'RUMAH'] },
      { s1: 'RU', s2: 'MAH', word: 'RUMAH', emoji: '🏠', wrong: ['RAMAH', 'MARAH', 'MERAH'] },
    ]).slice(0, count);

    return syllables.map((it, idx) => ({
      id: `perpus_a_${idx}_${it.word}`,
      missionId: 'perpustakaan_baca',
      topicTag: 'Menyusun Suku Kata',
      grade,
      prompt: `Gabungkan suku kata "${it.s1}" dan "${it.s2}" menjadi nama benda!`,
      spokenPrompt: `Ayo gabungkan suku kata ${it.s1} dan ${it.s2}. Menjadi kata apa ya?`,
      visualGroupA: [{ kind: 'syllable', label: it.s1, color: '#2563EB', emoji: it.emoji }],
      visualGroupB: [{ kind: 'syllable', label: it.s2, color: '#F97316' }],
      visualOperator: '+',
      choices: shuffle([it.word, ...it.wrong.slice(0, 2)]).map((w) => ({
        id: `w_${w}`,
        label: w,
      })),
      correctChoiceId: `w_${it.word}`,
      answerText: it.word,
      fallbackHints: {
        attempt1: `Bacalah kartu biru "${it.s1}" lalu langsung sambung dengan kartu oranye "${it.s2}".`,
        attempt2: `Lihat gambar ${it.emoji} di atas kartu suku kata untuk membantu menebak katanya.`,
        attempt3: `Contoh mirip: BO + LA digabung menjadi BOLA. Sekarang gabungkan ${it.s1} + ${it.s2}!`,
      },
    }));
  }

  if (grade === 'SD_B') {
    const stories: LearningQuestion[] = [
      {
        id: 'perpus_b_1',
        missionId: 'perpustakaan_baca',
        topicTag: 'Memahami Cerita Pendek',
        grade,
        passage:
          'Pagi Minggu, warga Desa Ceria bergotong royong membersihkan selokan dan menanam bunga di tepi jalan. Raka dan Sari membantu menyapu daun kering. Setelah selesai, jalan desa tampak bersih dan sejuk.',
        prompt: 'Apa kegiatan utama yang dilakukan warga Desa Ceria pada Minggu pagi?',
        spokenPrompt:
          'Pagi Minggu, warga Desa Ceria bergotong royong membersihkan selokan dan menanam bunga. Apa kegiatan utama warga desa?',
        choices: shuffle([
          { id: 'gotong', label: 'Bergotong royong membersihkan desa' },
          { id: 'lomba', label: 'Mengadakan lomba lari di taman' },
          { id: 'pasar', label: 'Berjualan mangga di pasar malam' },
        ]),
        correctChoiceId: 'gotong',
        answerText: 'Bergotong royong membersihkan desa',
        fallbackHints: {
          attempt1: 'Coba baca lagi kalimat pertama cerita di buku perpustakaan.',
          attempt2: 'Perhatikan kegiatan yang dilakukan warga bersama Raka dan Sari di tepi jalan.',
          attempt3: 'Contoh mirip: Jika cerita dibuka dengan "Anak-anak menanam pohon", maka kegiatan utamanya menanam pohon.',
        },
      },
      {
        id: 'perpus_b_2',
        missionId: 'perpustakaan_baca',
        topicTag: 'Kosakata Baru Bahasa Indonesia',
        grade,
        passage:
          'Di perpustakaan desa, anak-anak membaca buku dengan tenang agar teman lain bisa berkonsentrasi. Setelah selesai, buku dikembalikan ke rak dengan rapi.',
        prompt: 'Apa arti kata "rapi" pada cerita di atas?',
        spokenPrompt: 'Buku dikembalikan ke rak dengan rapi. Apa arti kata rapi?',
        choices: shuffle([
          { id: 'teratur', label: 'Tertata teratur dan tidak berantakan' },
          { id: 'cepat', label: 'Berlari dengan sangat cepat' },
          { id: 'ramai', label: 'Berbicara keras dengan banyak teman' },
        ]),
        correctChoiceId: 'teratur',
        answerText: 'Tertata teratur dan tidak berantakan',
        fallbackHints: {
          attempt1: 'Bagaimana keadaan rak buku jika setiap buku ditaruh kembali di tempatnya?',
          attempt2: 'Bayangkan rak buku Kak Pustaka yang tersusun lurus dan bersih.',
          attempt3: 'Contoh mirip: Kamar yang rapi artinya mainan dan selimut tertata teratur.',
        },
      },
      {
        id: 'perpus_b_3',
        missionId: 'perpustakaan_baca',
        topicTag: 'Menemukan Tokoh & Perbuatan Baik',
        grade,
        passage:
          'Nenek Siti menjatuhkan tas belanja di dekat zebra cross. Made segera membantu memungut jeruk yang terjatuh dan mengantar Nenek menyeberang dengan aman.',
        prompt: 'Sikap baik apa yang ditunjukkan Made dalam cerita tersebut?',
        spokenPrompt: 'Made membantu Nenek Siti memungut jeruk dan menyeberang. Sikap baik apa yang ditunjukkan Made?',
        choices: shuffle([
          { id: 'tolong', label: 'Suka menolong orang yang lebih tua' },
          { id: 'terburu', label: 'Terburu-buru meninggalkan jalan' },
          { id: 'diam', label: 'Hanya menonton dari jauh' },
        ]),
        correctChoiceId: 'tolong',
        answerText: 'Suka menolong orang yang lebih tua',
        fallbackHints: {
          attempt1: 'Apa yang dilakukan Made saat melihat jeruk Nenek Siti terjatuh?',
          attempt2: 'Made memungut jeruk dan mengantar Nenek menyeberang di zebra cross.',
          attempt3: 'Contoh mirip: Membantu adik merapikan mainan adalah sikap suka menolong.',
        },
      },
    ];
    return stories.slice(0, count);
  }

  // SD_C (Fase C: Kelas 5–6 — amanat, ide pokok, fakta vs pendapat)
  const storiesC: LearningQuestion[] = [
    {
      id: 'perpus_c_1',
      missionId: 'perpustakaan_baca',
      topicTag: 'Menentukan Ide Pokok Paragraf',
      grade,
      passage:
        'Air bersih sangat penting bagi kehidupan warga desa. Setiap keluarga menghemat air dengan menutup keran rapat setelah mencuci tangan dan menampung air hujan untuk menyiram kebun. Kebiasaan sederhana ini menjaga persediaan air tetap cukup saat musim kemarau.',
      prompt: 'Apa ide pokok paragraf bacaan di atas?',
      spokenPrompt: 'Baca paragraf tentang air bersih di desa. Apa ide pokok paragraf tersebut?',
      choices: shuffle([
        { id: 'hemat_air', label: 'Pentingnya menjaga dan menghemat air bersih di desa' },
        { id: 'musim_hujan', label: 'Cara membuat payung saat musim hujan tiba' },
        { id: 'kebun_buah', label: 'Jenis buah termahal yang dijual di pasar desa' },
      ]),
      correctChoiceId: 'hemat_air',
      answerText: 'Pentingnya menjaga dan menghemat air bersih di desa',
      fallbackHints: {
        attempt1: 'Coba perhatikan inti pembicaraan di kalimat pertama dan terakhir paragraf.',
        attempt2: 'Semua contoh di bacaan—menutup keran dan menampung air hujan—membahas satu topik utama.',
        attempt3: 'Contoh mirip: Paragraf yang membahas sikat gigi, cuci tangan, dan tidur cepat memiliki ide pokok menjaga kesehatan.',
      },
    },
    {
      id: 'perpus_c_2',
      missionId: 'perpustakaan_baca',
      topicTag: 'Membedakan Fakta dan Pendapat',
      grade,
      passage:
        'Perpustakaan Desa Ceria dibuka setiap Senin sampai Sabtu pukul 08.00 hingga 16.00. Menurut Yohana, buku dongeng Nusantara adalah buku paling seru di seluruh dunia.',
      prompt: 'Manakah kalimat yang merupakan FAKTA dari bacaan di atas?',
      spokenPrompt: 'Dari cerita tentang Perpustakaan Desa Ceria, manakah kalimat yang merupakan fakta?',
      choices: shuffle([
        { id: 'jadwal', label: 'Perpustakaan buka Senin–Sabtu pukul 08.00–16.00' },
        { id: 'seru', label: 'Buku dongeng adalah buku paling seru di seluruh dunia' },
        { id: 'semua_suka', label: 'Semua anak pasti lebih suka dongeng daripada sains' },
      ]),
      correctChoiceId: 'jadwal',
      answerText: 'Perpustakaan buka Senin–Sabtu pukul 08.00–16.00',
      fallbackHints: {
        attempt1: 'Fakta adalah hal yang bisa dibuktikan benar oleh semua orang, bukan selera pribadi.',
        attempt2: 'Perhatikan kata "menurut Yohana" dan "paling seru"—itu adalah pendapat pribadi.',
        attempt3: 'Contoh mirip: "Sekolah masuk pukul 07.00" adalah fakta; "Matematika paling asyik" adalah pendapat.',
      },
    },
    {
      id: 'perpus_c_3',
      missionId: 'perpustakaan_baca',
      topicTag: 'Menyimpulkan Amanat Cerita',
      grade,
      passage:
        'Ucok sempat lupa mengembalikan buku pinjaman tepat waktu. Ia tidak menyembunyikannya, melainkan segera datang ke Kak Pustaka, meminta maaf dengan jujur, dan berjanji lebih teliti mencatat tanggal kembali.',
      prompt: 'Amanat (pesan baik) apa yang dapat kita teladani dari kisah Ucok?',
      spokenPrompt: 'Ucok jujur meminta maaf saat telat mengembalikan buku. Apa amanat cerita tersebut?',
      choices: shuffle([
        { id: 'jujur', label: 'Berani jujur, meminta maaf, dan bertanggung jawab saat keliru' },
        { id: 'sembunyi', label: 'Menyimpan buku di rumah agar tidak ketahuan' },
        { id: 'malas', label: 'Berhenti meminjam buku di perpustakaan' },
      ]),
      correctChoiceId: 'jujur',
      answerText: 'Berani jujur, meminta maaf, dan bertanggung jawab saat keliru',
      fallbackHints: {
        attempt1: 'Mengapa sikap Ucok yang datang langsung ke Kak Pustaka patut dipuji?',
        attempt2: 'Perhatikan tiga hal yang dilakukan Ucok: jujur, minta maaf, dan mencatat tanggal kembali.',
        attempt3: 'Contoh mirip: Mengakui kesalahan saat memecahkan gelas mengajarkan kejujuran dan tanggung jawab.',
      },
    },
  ];
  return storiesC.slice(0, count);
}

export interface MissionMeta {
  id: Exclude<MissionId, 'ulangan_harian'> | 'ulangan_harian';
  title: string;
  subtitle: string;
  locationLabel: string;
  tutorNpcId: 'bu_warung' | 'pak_tani' | 'kak_pustaka' | 'guru' | 'ayah' | 'ibu' | 'raka';
  tutorRole: string;
}

export function getMissionMeta(
  missionId: 'pasar_rupiah' | 'kebun_panen' | 'perpustakaan_baca' | 'ulangan_harian',
  grade: GradeLevel
): MissionMeta {
  const gradeLabel =
    grade === 'TK'
      ? 'TK · Fase Fondasi'
      : grade === 'SD_A'
        ? 'SD Kelas 1–2 · Fase A'
        : grade === 'SD_B'
          ? 'SD Kelas 3–4 · Fase B'
          : 'SD Kelas 5–6 · Fase C';

  if (missionId === 'pasar_rupiah') {
    return {
      id: 'pasar_rupiah',
      title: 'Belanja di Pasar Desa',
      subtitle: `Uang Rupiah & Berhitung · ${gradeLabel}`,
      locationLabel: 'Pasar Desa',
      tutorNpcId: 'bu_warung',
      tutorRole: 'Bu Warung & Ibu',
    };
  }
  if (missionId === 'kebun_panen') {
    return {
      id: 'kebun_panen',
      title: 'Panen di Kebun Desa',
      subtitle: `Menghitung, Memilah & Sains · ${gradeLabel}`,
      locationLabel: 'Kebun Desa',
      tutorNpcId: 'pak_tani',
      tutorRole: 'Pak Tani & Ayah',
    };
  }
  if (missionId === 'perpustakaan_baca') {
    return {
      id: 'perpustakaan_baca',
      title: 'Membaca di Perpustakaan',
      subtitle: `Huruf, Suku Kata & Cerita · ${gradeLabel}`,
      locationLabel: 'Perpustakaan Desa',
      tutorNpcId: 'kak_pustaka',
      tutorRole: 'Bu Guru & Kak Pustaka',
    };
  }
  return {
    id: 'ulangan_harian',
    title: 'Misi Ulangan Kecil',
    subtitle: `Pengulangan Berjarak Topik Kemarin · ${gradeLabel}`,
    locationLabel: 'Sekolah & Rumah',
    tutorNpcId: 'guru',
    tutorRole: 'Bu Guru',
  };
}

export function generateLocationMissionQuestions(
  missionId: 'pasar_rupiah' | 'kebun_panen' | 'perpustakaan_baca',
  grade: GradeLevel,
  count = 3
): LearningQuestion[] {
  if (missionId === 'pasar_rupiah') return generatePasarQuestions(grade, count);
  if (missionId === 'kebun_panen') return generateKebunQuestions(grade, count);
  return generatePerpustakaanQuestions(grade, count);
}

/**
 * Membangkitkan Misi Ulangan Kecil (Pengulangan Berjarak) dari topik-topik yang kemarin salah dijawab.
 */
export function generateReviewQuestions(
  dueItems: ReviewTopicItem[],
  currentGrade: GradeLevel
): LearningQuestion[] {
  const result: LearningQuestion[] = [];
  const picked = dueItems.slice(0, 3);

  for (const item of picked) {
    const grade = item.grade || currentGrade;
    if (item.missionId === 'pasar_rupiah' || item.missionId === 'kebun_panen' || item.missionId === 'perpustakaan_baca') {
      const generated = generateLocationMissionQuestions(item.missionId, grade, 1)[0];
      if (generated) {
        result.push({
          ...generated,
          id: `rev_${item.id}_${Date.now()}`,
          topicTag: item.topicTag,
        });
      }
    } else if (item.missionId === 'math_kelereng') {
      const a = randInt(3, grade === 'TK' ? 5 : 9);
      const b = randInt(2, grade === 'TK' ? 5 : 9);
      const ans = a + b;
      result.push({
        id: `rev_kelereng_${a}_${b}`,
        missionId: 'math_kelereng',
        topicTag: item.topicTag || 'Penjumlahan Kelereng',
        grade,
        prompt: `Ulangan kecil! Raka punya ${a} kelereng biru dan ${b} kelereng oranye. Berapa jumlah semua kelereng?`,
        spokenPrompt: `Ulangan kecil! Ada ${a} kelereng biru dan ${b} kelereng oranye. Berapa jumlah semuanya?`,
        visualGroupA: Array.from({ length: a }).map((_, i) => ({
          kind: 'item',
          label: String(i + 1),
          color: '#2563EB',
          emoji: '🔵',
        })),
        visualGroupB: Array.from({ length: b }).map((_, i) => ({
          kind: 'item',
          label: String(a + i + 1),
          color: '#F97316',
          emoji: '🟠',
        })),
        visualOperator: '+',
        choices: buildNumberChoices(ans, 1, 2, false),
        correctChoiceId: `c_${ans}`,
        answerText: String(ans),
        fallbackHints: {
          attempt1: `Coba hitung maju mulai dari ${a} kelereng biru ya!`,
          attempt2: `Hitung kelereng biru dan oranye di atas satu per satu.`,
          attempt3: `Contoh mirip: 4 + 3 = 7. Sekarang coba ${a} + ${b}!`,
        },
      });
    } else {
      // tk_warna_bentuk review
      const pool = generateKebunQuestions('TK', 1)[0];
      if (pool) {
        result.push({
          ...pool,
          id: `rev_tk_${item.id}`,
          missionId: 'tk_warna_bentuk',
          topicTag: item.topicTag || 'Mengenal Warna & Bentuk',
        });
      }
    }
  }

  return result;
}
