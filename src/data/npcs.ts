import { CharacterConfig, DialogScript, NpcId, SaveData, TIME_OF_DAY_META } from '../types/game';

export interface NpcProfile {
  id: NpcId;
  defaultName: string;
  role: string;
  region?: string;
  tileX: number;
  tileY: number;
  appearance: Omit<CharacterConfig, 'nickname'>;
  accentHex: string;
}

export const NPC_PROFILES: Record<NpcId, NpcProfile> = {
  ayah: {
    id: 'ayah',
    defaultName: 'Ayah',
    role: 'Orang Tua',
    tileX: 9,
    tileY: 11,
    appearance: {
      skinTone: '#C68B59',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#2563EB',
    },
    accentHex: '#2563EB',
  },
  ibu: {
    id: 'ibu',
    defaultName: 'Ibu',
    role: 'Orang Tua',
    tileX: 6,
    tileY: 6,
    appearance: {
      skinTone: '#E8B88A',
      hairStyle: 'hijab',
      hairColor: '#F97316',
      outfitStyle: 'kasual',
      outfitColor: '#16A34A',
    },
    accentHex: '#16A34A',
  },
  guru: {
    id: 'guru',
    defaultName: 'Bu Guru',
    role: 'Guru SD Desa Ceria',
    tileX: 25,
    tileY: 9,
    appearance: {
      skinTone: '#E8B88A',
      hairStyle: 'bob',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#D97706',
    },
    accentHex: '#D97706',
  },
  raka: {
    id: 'raka',
    defaultName: 'Raka',
    role: 'Teman (Jawa)',
    region: 'Jawa',
    tileX: 16,
    tileY: 19,
    appearance: {
      skinTone: '#C68B59',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#F97316',
    },
    accentHex: '#F97316',
  },
  sari: {
    id: 'sari',
    defaultName: 'Sari',
    role: 'Teman (Sunda)',
    region: 'Sunda',
    tileX: 22,
    tileY: 18,
    appearance: {
      skinTone: '#FDE0C2',
      hairStyle: 'pigtails',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#EC4899',
    },
    accentHex: '#EC4899',
  },
  bu_warung: {
    id: 'bu_warung',
    defaultName: 'Bu Warung',
    role: 'Penjual Pasar Desa',
    tileX: 36,
    tileY: 13,
    appearance: {
      skinTone: '#C68B59',
      hairStyle: 'hijab',
      hairColor: '#16A34A',
      outfitStyle: 'kasual',
      outfitColor: '#F97316',
    },
    accentHex: '#F97316',
  },
  pak_tani: {
    id: 'pak_tani',
    defaultName: 'Pak Tani',
    role: 'Petani Kebun Desa',
    tileX: 5,
    tileY: 21,
    appearance: {
      skinTone: '#9A633C',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#16A34A',
    },
    accentHex: '#15803D',
  },
  kak_pustaka: {
    id: 'kak_pustaka',
    defaultName: 'Kak Pustaka',
    role: 'Pustakawan Desa',
    tileX: 35,
    tileY: 23,
    appearance: {
      skinTone: '#E8B88A',
      hairStyle: 'bob',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#2563EB',
    },
    accentHex: '#2563EB',
  },
  // === NPC TAMBAHAN TAHAP 3 (Kakek Tetangga, Petugas Penyeberangan, Ucok Batak, Made Bali) ===
  mbah_wiro: {
    id: 'mbah_wiro',
    defaultName: 'Mbah Wiro',
    role: 'Kakek Tetangga',
    tileX: 19,
    tileY: 11,
    appearance: {
      skinTone: '#C68B59',
      hairStyle: 'short',
      hairColor: '#CBD5E1',
      outfitStyle: 'kasual',
      outfitColor: '#78350F',
    },
    accentHex: '#92400E',
  },
  pak_budi: {
    id: 'pak_budi',
    defaultName: 'Pak Budi',
    role: 'Petugas Penyeberangan',
    tileX: 13,
    tileY: 12,
    appearance: {
      skinTone: '#9A633C',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#F59E0B',
    },
    accentHex: '#D97706',
  },
  ucok: {
    id: 'ucok',
    defaultName: 'Ucok',
    role: 'Teman (Batak)',
    region: 'Batak',
    tileX: 12,
    tileY: 18,
    appearance: {
      skinTone: '#C68B59',
      hairStyle: 'curly',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#2563EB',
    },
    accentHex: '#2563EB',
  },
  made: {
    id: 'made',
    defaultName: 'Made',
    role: 'Teman (Bali)',
    region: 'Bali',
    tileX: 7,
    tileY: 17,
    appearance: {
      skinTone: '#E8B88A',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'kasual',
      outfitColor: '#10B981',
    },
    accentHex: '#059669',
  },
  yohana: {
    id: 'yohana',
    defaultName: 'Yohana',
    role: 'Teman (Papua)',
    region: 'Papua',
    tileX: 18,
    tileY: 20,
    appearance: {
      skinTone: '#8D5524',
      hairStyle: 'curly',
      hairColor: '#1F1612',
      outfitStyle: 'kasual',
      outfitColor: '#EAB308',
    },
    accentHex: '#CA8A04',
  },
};

export function getNpcDisplayName(npcId: NpcId, save: SaveData): string {
  if (npcId === 'ayah') return save.parent.fatherCall;
  if (npcId === 'ibu') return save.parent.motherCall;
  const profile = NPC_PROFILES[npcId];
  if (profile) return profile.defaultName;
  return npcId.charAt(0).toUpperCase() + npcId.slice(1).replace(/_/g, ' ');
}

/**
 * Dialog NPC sepenuhnya tertulis (scripted) sesuai aturan.
 */
export function buildNpcDialog(npcId: NpcId, save: SaveData): DialogScript {
  const child = save.character.nickname || 'Nak';
  const ayahName = save.parent.fatherCall;
  const ibuName = save.parent.motherCall;
  const time = save.session.timeOfDay;
  const greeting = TIME_OF_DAY_META[time].greeting;
  const isTK = save.parent.grade === 'TK';

  const doneMath = save.session.completedMissionsToday.includes('math_kelereng');
  const doneTk = save.session.completedMissionsToday.includes('tk_warna_bentuk');
  const doneSalam = save.session.completedAdabToday.includes('salam_rumah');
  const doneBola = save.session.completedAdabToday.includes('pinjam_bola');
  const donePasar = save.session.completedMissionsToday.includes('pasar_rupiah');
  const doneKebun = save.session.completedMissionsToday.includes('kebun_panen');
  const donePerpus = save.session.completedMissionsToday.includes('perpustakaan_baca');
  const doneBantu = save.session.completedAdabToday.includes('bantu_orangtua');
  const doneAntre = save.session.completedAdabToday.includes('antre_pasar');
  const doneMaaf = save.session.completedAdabToday.includes('minta_maaf');
  const doneSampah = save.session.completedAdabToday.includes('buang_sampah');
  const doneSarapan = save.session.completedHabitsToday.includes('makan_sehat');

  const dueReviews = save.reviewQueue.filter((r) => r.dueDay <= save.session.dayNumber);

  if (npcId === 'ayah') {
    if (time === 'malam') {
      return {
        speakerId: 'ayah',
        speakerName: ayahName,
        expression: 'happy',
        text: `${greeting}, ${child}! Hari sudah malam dan bintang sudah muncul. Yuk masuk ke kamar, gosok gigi, berdoa, lalu tidur cepat supaya besok badan segar lagi.`,
        primaryAction: { label: 'Ke Rutinitas Tidur', type: 'start_sleep' },
        secondaryAction: { label: 'Nanti Sebentar', type: 'close' },
      };
    }

    const customMsg = save.parent.dailyMessage.trim();
    const activeRealWorld = save.realWorldMissions.find((m) => !m.completedAt);
    const realWorldNote = activeRealWorld
      ? ` Oh iya, ada Misi Dunia Nyata dariku hari ini: "${activeRealWorld.title}".`
      : '';
    const treeHint =
      save.trees.ilmuLevel === 0 && save.trees.kebaikanLevel === 0
        ? `Lihat dua tunas di halaman rumah kita: Pohon Ilmu dan Pohon Kebaikan! Ayo jalankan 7 Kebiasaan Hebat, belajar, dan bersikap santun supaya pohonnya tumbuh subur.`
        : `Hebat! Pohon Ilmu sudah tingkat ${save.trees.ilmuLevel} dan Pohon Kebaikan tingkat ${save.trees.kebaikanLevel}.`;

    if (dueReviews.length > 0) {
      return {
        speakerId: 'ayah',
        speakerName: ayahName,
        expression: 'proud',
        text: `${greeting}, ${child}! ${customMsg ? `Pesan ${ayahName}: "${customMsg}" ` : ''}Hari ini ada ${dueReviews.length} topik dari kemarin yang siap kita ulang sebentar biar makin lancar!${realWorldNote}`,
        primaryAction: { label: 'Mulai Ulangan Kecil', type: 'start_ulangan' },
        secondaryAction: { label: 'Jalan-jalan Dulu', type: 'close' },
      };
    }

    return {
      speakerId: 'ayah',
      speakerName: ayahName,
      expression: 'proud',
      text: `${greeting}, ${child}! ${customMsg ? `Pesan ${ayahName}: "${customMsg}" ` : ''}${treeHint}${realWorldNote}`,
      primaryAction: isTK
        ? !doneTk
          ? { label: 'Main Warna & Bentuk', type: 'start_tk' }
          : { label: 'Hitung Kelereng', type: 'start_math' }
        : !doneMath
          ? { label: 'Ke Misi Kelereng', type: 'start_math' }
          : { label: 'Siap, ' + ayahName + '!', type: 'close' },
      secondaryAction: { label: 'Jalan-jalan Dulu', type: 'close' },
    };
  }

  if (npcId === 'ibu') {
    if (time === 'malam') {
      return {
        speakerId: 'ibu',
        speakerName: ibuName,
        expression: 'happy',
        text: `${greeting}, ${child} sayang. Sudah waktunya gosok gigi, berdoa, dan tidur cepat. Anak hebat selalu menjaga kesehatannya!`,
        primaryAction: { label: 'Gosok Gigi & Tidur', type: 'start_sleep' },
        secondaryAction: { label: 'Sebentar Ya', type: 'close' },
      };
    }

    if (!doneSalam) {
      return {
        speakerId: 'ibu',
        speakerName: ibuName,
        expression: 'happy',
        text: `Halo ${child}! Sebelum masuk rumah atau memulai main di ruang tamu, bagaimana ya adab yang baik saat masuk rumah?`,
        primaryAction: { label: 'Latihan Salam Masuk Rumah', type: 'start_adab_salam' },
        secondaryAction: { label: 'Main Warna & Bentuk', type: 'start_tk' },
      };
    }

    if (!doneSarapan) {
      return {
        speakerId: 'ibu',
        speakerName: ibuName,
        expression: 'happy',
        text: `${greeting}, ${child}! Yuk pilih sarapan bergizi Isi Piringku dulu di meja makan, atau bantu ${ibuName} menyiapkan meja ya!`,
        primaryAction: { label: 'Sarapan Isi Piringku', type: 'start_habit_sarapan' },
        secondaryAction: !doneBantu
          ? { label: 'Bantu Menyiapkan Meja', type: 'start_adab_bantu' }
          : { label: 'Main Warna & Bentuk', type: 'start_tk' },
      };
    }

    if (!doneBantu) {
      return {
        speakerId: 'ibu',
        speakerName: ibuName,
        expression: 'happy',
        text: `${ibuName} sedang menyiapkan piring dan gelas di meja makan nih, ${child}. Mau bantu ${ibuName} atau merapikan mainan balok?`,
        primaryAction: { label: 'Bantu Menyiapkan Meja', type: 'start_adab_bantu' },
        secondaryAction: { label: 'Main Warna & Bentuk', type: 'start_tk' },
      };
    }

    if (!doneTk) {
      return {
        speakerId: 'ibu',
        speakerName: ibuName,
        expression: 'happy',
        text: `${greeting}, ${child}! Mainan balok warna dan bentuk di ruang tamu berantakan nih. Bantu ${ibuName} merapikannya yuk, sambil mengenal warna dan bentuk!`,
        primaryAction: { label: 'Ayo Rapikan Mainan!', type: 'start_tk' },
        secondaryAction: { label: 'Nanti Dulu', type: 'close' },
      };
    }

    const customMsgIbu = save.parent.dailyMessage.trim();
    const activeRealWorldIbu = save.realWorldMissions.find((m) => !m.completedAt);
    return {
      speakerId: 'ibu',
      speakerName: ibuName,
      expression: 'proud',
      text: `Terima kasih ya, ${child}! ${customMsgIbu ? `Pesan ${ibuName}: "${customMsgIbu}" ` : ''}${
        activeRealWorldIbu
          ? `Jangan lupa Misi Dunia Nyata kita hari ini: "${activeRealWorldIbu.title}" ya!`
          : `Kamu sudah sarapan sehat, memberi salam ramah, dan membantu ${ibuName}. Coba jelajahi seluruh Desa Ceria hari ini ya!`
      }`,
      primaryAction: { label: 'Main Warna & Bentuk Lagi', type: 'start_tk' },
      secondaryAction: { label: 'Susun Isi Piringku Lagi', type: 'start_habit_sarapan' },
    };
  }

  if (npcId === 'guru') {
    if (time === 'malam') {
      return {
        speakerId: 'guru',
        speakerName: 'Bu Guru',
        expression: 'happy',
        text: `${greeting}, ${child}! Sekolah sudah tutup karena hari sudah malam. Segera pulang ke rumah dan tidur cepat ya, sampai jumpa besok pagi!`,
        primaryAction: { label: 'Baik, Bu Guru!', type: 'close' },
      };
    }

    if (dueReviews.length > 0) {
      return {
        speakerId: 'guru',
        speakerName: 'Bu Guru',
        expression: 'proud',
        text: `${greeting}, ${child}! Bu Guru menyiapkan Misi Ulangan Kecil dari topik kemarin (${dueReviews[0].topicTag}). Yuk coba sebentar supaya makin mantap!`,
        primaryAction: { label: 'Mulai Ulangan Kecil', type: 'start_ulangan' },
        secondaryAction: { label: 'Hitung Kelereng', type: 'start_math' },
      };
    }

    return {
      speakerId: 'guru',
      speakerName: 'Bu Guru',
      expression: 'proud',
      text: `${greeting}, ${child}! Senang sekali bertemu di Sekolah SD Desa Ceria. Hari ini kamu bisa berlatih berhitung, berbagi bekal dengan Sari di halaman sekolah, atau jalan ke Pasar, Kebun, dan Perpustakaan!`,
      primaryAction: { label: 'Latihan Hitung Kelereng', type: 'start_math' },
      secondaryAction: { label: 'Situasi Berbagi Bekal', type: 'start_adab_berbagi' },
    };
  }

  if (npcId === 'raka') {
    if (time === 'malam') {
      return {
        speakerId: 'raka',
        speakerName: 'Raka',
        expression: 'happy',
        text: `Wah sudah malam, ${child}! Aku mau pulang dulu ya, besok kita main bola dan kelereng lagi di taman. Sampai jumpa!`,
        primaryAction: { label: 'Sampai Jumpa, Raka!', type: 'close' },
      };
    }

    if (!doneBola) {
      return {
        speakerId: 'raka',
        speakerName: 'Raka',
        expression: 'happy',
        text: `Halo ${child}! Aku lagi main bola dan kelereng di taman nih. Kamu mau pinjam bolaku atau mau bantu aku menghitung kelereng?`,
        primaryAction: { label: 'Pinjam Bola Raka', type: 'start_adab_bola' },
        secondaryAction: { label: 'Hitung Kelereng', type: 'start_math' },
      };
    }

    if (!doneMath) {
      return {
        speakerId: 'raka',
        speakerName: 'Raka',
        expression: 'proud',
        text: `Asyik, kamu sopan sekali tadi waktu meminjam bolaku! Sekarang bantu aku menghitung jumlah kelerengku yuk, semuanya tidak lebih dari 20 butir!`,
        primaryAction: { label: 'Ayo Hitung Kelereng!', type: 'start_math' },
        secondaryAction: { label: 'Olahraga di Lapangan', type: 'start_habit_olahraga' },
      };
    }

    return {
      speakerId: 'raka',
      speakerName: 'Raka',
      expression: 'proud',
      text: `Wah, terima kasih sudah bantu aku menghitung kelereng, ${child}! Ayo kita olahraga bareng di lapangan atau hitung kelereng lagi!`,
      primaryAction: { label: 'Olahraga Ceria!', type: 'start_habit_olahraga' },
      secondaryAction: { label: 'Hitung Kelereng Lagi', type: 'start_math' },
    };
  }

  if (npcId === 'bu_warung') {
    if (time === 'malam') {
      return {
        speakerId: 'bu_warung',
        speakerName: 'Bu Warung',
        expression: 'happy',
        text: `Warung sudah mau tutup karena hari sudah malam, ${child}. Pulang dan istirahat ya, besok kita belanja lagi!`,
        primaryAction: { label: 'Terima Kasih, Bu Warung', type: 'close' },
      };
    }

    return {
      speakerId: 'bu_warung',
      speakerName: 'Bu Warung',
      expression: 'happy',
      text: donePasar
        ? `Wah, ${child} sudah pintar belanja di Pasar Desa hari ini! Mau latihan antre tertib atau menghitung uang Rupiah lagi?`
        : `${greeting}, ${child}! Selamat datang di Pasar Desa Ceria. Yuk belajar antre tertib lalu bantu Bu Warung menghitung belanjaan dan uang Rupiah!`,
      primaryAction: !doneAntre
        ? { label: 'Latihan Antre di Warung', type: 'start_adab_antre' }
        : { label: 'Mulai Misi Pasar', type: 'start_pasar' },
      secondaryAction: !doneAntre
        ? { label: 'Mulai Misi Pasar', type: 'start_pasar' }
        : { label: 'Latihan Antre Lagi', type: 'start_adab_antre' },
    };
  }

  if (npcId === 'pak_tani') {
    if (time === 'malam') {
      return {
        speakerId: 'pak_tani',
        speakerName: 'Pak Tani',
        expression: 'happy',
        text: `Hari sudah malam, ${child}. Tanaman di kebun juga ikut beristirahat. Yuk pulang dan tidur cepat!`,
        primaryAction: { label: 'Selamat Malam, Pak Tani', type: 'close' },
      };
    }

    return {
      speakerId: 'pak_tani',
      speakerName: 'Pak Tani',
      expression: 'proud',
      text: doneKebun
        ? `Terima kasih sudah membantu panen di kebun, ${child}! Mau bermain menghitung dan memilah hasil kebun lagi?`
        : `${greeting}, ${child}! Kebun Desa sedang panen sayur dan buah segar. Yuk bantu Pak Tani menghitung dan memilah hasil panen hari ini!`,
      primaryAction: { label: 'Mulai Misi Kebun', type: 'start_kebun' },
      secondaryAction: { label: 'Nanti Sebentar', type: 'close' },
    };
  }

  if (npcId === 'kak_pustaka') {
    if (time === 'malam') {
      return {
        speakerId: 'kak_pustaka',
        speakerName: 'Kak Pustaka',
        expression: 'happy',
        text: `Perpustakaan sudah tutup ya, ${child}. Besok datang lagi untuk membaca cerita baru bersama-sama!`,
        primaryAction: { label: 'Sampai Besok!', type: 'close' },
      };
    }

    return {
      speakerId: 'kak_pustaka',
      speakerName: 'Kak Pustaka',
      expression: 'happy',
      text: donePerpus
        ? `Hebat sekali, ${child}! Kamu gemar membaca di Perpustakaan Desa. Mau buka buku cerita lagi atau berlatih adab meminta maaf?`
        : `${greeting}, ${child}! Selamat datang di Perpustakaan Desa Ceria. Ada banyak huruf, suku kata, dan cerita Nusantara seru di rak buku!`,
      primaryAction: { label: 'Mulai Misi Perpustakaan', type: 'start_perpustakaan' },
      secondaryAction: !doneMaaf
        ? { label: 'Situasi Buku Terjatuh', type: 'start_adab_maaf' }
        : { label: 'Lihat Rak Buku', type: 'close' },
    };
  }

  if (npcId === 'mbah_wiro') {
    return {
      speakerId: 'mbah_wiro',
      speakerName: 'Mbah Wiro',
      expression: 'happy',
      text: `Halo ${child}, ${greeting.toLowerCase()}! Mbah sedang istirahat sebentar di dekat Pos Ronda sambil membawa keranjang sayur dari sawah.`,
      primaryAction: { label: 'Sapa & Hormati Mbah Wiro', type: 'start_adab_lansia' },
      secondaryAction: { label: 'Permisi, Mbah!', type: 'close' },
    };
  }

  if (npcId === 'pak_budi') {
    return {
      speakerId: 'pak_budi',
      speakerName: 'Pak Budi',
      expression: 'proud',
      text: `${greeting}, ${child}! Saya Pak Budi, petugas penyeberangan Desa Ceria. Sebelum menyeberang di Zebra Cross, yuk latihan cara menyeberang jalan yang aman!`,
      primaryAction: { label: 'Latihan Menyeberang Aman', type: 'start_adab_seberang' },
      secondaryAction: { label: 'Siap, Pak Budi!', type: 'close' },
    };
  }

  if (npcId === 'ucok') {
    return {
      speakerId: 'ucok',
      speakerName: 'Ucok',
      expression: 'happy',
      text: `Horas, ${child}! Aku Ucok dari Sumatera Utara. Aku lagi main ayunan di taman nih. Kamu mau ikut main ayunan bergantian denganku?`,
      primaryAction: { label: 'Main Ayunan Bergantian', type: 'start_adab_ayunan' },
      secondaryAction: { label: 'Ayo Olahraga Ceria!', type: 'start_habit_olahraga' },
    };
  }

  if (npcId === 'made') {
    return {
      speakerId: 'made',
      speakerName: 'Made',
      expression: 'neutral',
      text: `Om Swastyastu, halo ${child}... Aku Made. Hari ini badanku sedang agak hangat dan kurang enak badan, jadi aku istirahat dulu menghirup udara segar dekat kebun.`,
      primaryAction: { label: 'Jenguk & Hibur Made', type: 'start_adab_jenguk' },
      secondaryAction: { label: 'Cepat Sembuh, Made!', type: 'close' },
    };
  }

  if (npcId === 'yohana') {
    if (time === 'malam') {
      return {
        speakerId: 'yohana',
        speakerName: 'Yohana',
        expression: 'happy',
        text: `Selamat malam, ${child}! Bintang di langit sudah bersinar. Yuk pulang ke rumah dan tidur cepat, besok kita main lagi di Taman Desa!`,
        primaryAction: { label: 'Selamat Malam, Yohana!', type: 'close' },
      };
    }

    return {
      speakerId: 'yohana',
      speakerName: 'Yohana',
      expression: 'happy',
      text: `Halo ${child}, ${greeting.toLowerCase()}! Aku Yohana. Senang sekali bertemu di Taman Desa Ceria! Ayo kita bermain rukun bersama teman-teman dan menjaga taman tetap bersih ya.`,
      primaryAction: { label: 'Halo, Yohana!', type: 'close' },
    };
  }

  // Sari (Sunda)
  if (time === 'malam') {
    return {
      speakerId: 'sari',
      speakerName: 'Sari',
      expression: 'happy',
      text: `Sampurasun, ${child}! Langit sudah gelap dan lampu desa menyala. Ayo kita pulang ke rumah masing-masing dan tidur cepat ya!`,
      primaryAction: { label: 'Ayo Pulang!', type: 'close' },
    };
  }

  return {
    speakerId: 'sari',
    speakerName: 'Sari',
    expression: 'happy',
    text: `Sampurasun ${child}, ${greeting.toLowerCase()}! Aku Sari. Di Taman kita bisa menjaga kebersihan dengan membuang sampah pada tempatnya, atau olahraga ceria bareng di lapangan!`,
    primaryAction: !doneSampah
      ? { label: 'Jaga Kebersihan Taman', type: 'start_adab_sampah' }
      : { label: 'Olahraga Ceria di Lapangan', type: 'start_habit_olahraga' },
    secondaryAction: { label: 'Situasi Berbagi Bekal', type: 'start_adab_berbagi' },
  };
}
