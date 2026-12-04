import { generateInviteId } from '../data/friendsSocial';
import { getLocalDateKey } from '../data/realWorldMissions';
import { SaveData } from '../types/game';

const STORAGE_KEY = 'belajarseru_save_v1';

export function createDefaultSave(): SaveData {
  const todayKey = getLocalDateKey();
  return {
    version: 1,
    onboarded: false,
    parent: {
      pin: '1234',
      grade: 'SD_A',
      fatherCall: 'Ayah',
      motherCall: 'Ibu',
      religion: 'islam',
      dailyMessage: 'Semangat bermain dan belajar hari ini ya, Nak! Ingat selalu bersikap ramah.',
      controlMode: 'tap',
      ttsEnabled: true,
      sfxEnabled: true,
      dailyLimitMinutes: 30,
      bedtimeEnabled: true,
      bedtimeHour: 20,
      wakeHour: 6,
      reducedMotion: false,
      graphicsQuality: 'sedang',
      lowPower2D: false,
    },
    character: {
      nickname: 'Bintang',
      skinTone: '#E8B88A',
      hairStyle: 'short',
      hairColor: '#2D1E17',
      outfitStyle: 'seragam_sd',
      outfitColor: '#2563EB',
    },
    trees: {
      ilmuLevel: 0,
      kebaikanLevel: 0,
      ilmuPoints: 0,
      kebaikanPoints: 0,
    },
    session: {
      dayNumber: 1,
      timeOfDay: 'pagi',
      completedMissionsToday: [],
      completedAdabToday: [],
      completedHabitsToday: [],
      greetedHomeToday: false,
      sleptToday: false,
      adabTryCounts: {},
      mathCorrectTotal: 0,
      tkCorrectTotal: 0,
    },
    reviewQueue: [],
    progression: {
      growthStage: 'si_kecil',
      unlockedStages: ['si_kecil'],
      unlockedOutfits: ['kasual', 'seragam_sd'],
      unlockedRewards: [],
      ridingBike: false,
      albumEntries: [],
    },
    realWorldMissions: [],
    dailyLogs: [
      {
        dateKey: todayKey,
        minutesPlayed: 0,
        missionsCompleted: 0,
        adabCompleted: 0,
        habitsCompleted: 0,
        realWorldCompleted: 0,
      },
    ],
    timeControl: {
      dateKey: todayKey,
      secondsPlayedToday: 0,
      bonusMinutesToday: 0,
      lockedUntilTs: null,
      lockReason: null,
      bedtimeOverrideDateKey: null,
    },
    social: {
      myInviteId: generateInviteId(),
      friends: [],
      parentNotifications: [],
    },
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    const todayKey = getLocalDateKey();

    const mergedProgression = {
      ...defaults.progression,
      ...(parsed.progression || {}),
      unlockedStages: Array.isArray(parsed.progression?.unlockedStages)
        ? Array.from(new Set(['si_kecil', ...parsed.progression.unlockedStages]))
        : defaults.progression.unlockedStages,
      unlockedOutfits: Array.isArray(parsed.progression?.unlockedOutfits)
        ? Array.from(new Set(['kasual', 'seragam_sd', ...parsed.progression.unlockedOutfits]))
        : defaults.progression.unlockedOutfits,
      unlockedRewards: Array.isArray(parsed.progression?.unlockedRewards)
        ? Array.from(new Set(parsed.progression.unlockedRewards))
        : [],
      albumEntries: Array.isArray(parsed.progression?.albumEntries)
        ? parsed.progression.albumEntries
        : [],
    };

    const rawTime = parsed.timeControl;
    const isSameDay = rawTime?.dateKey === todayKey;
    const nowTs = Date.now();
    const stillLocked =
      typeof rawTime?.lockedUntilTs === 'number' && rawTime.lockedUntilTs > nowTs;

    const mergedTimeControl = isSameDay
      ? {
          ...defaults.timeControl,
          ...rawTime,
          lockedUntilTs: stillLocked ? rawTime!.lockedUntilTs : null,
          lockReason: stillLocked ? rawTime!.lockReason ?? null : null,
        }
      : {
          ...defaults.timeControl,
          dateKey: todayKey,
          lockedUntilTs: stillLocked ? rawTime!.lockedUntilTs : null,
          lockReason: stillLocked ? rawTime!.lockReason ?? null : null,
        };

    return {
      ...defaults,
      ...parsed,
      parent: { ...defaults.parent, ...(parsed.parent || {}) },
      character: { ...defaults.character, ...(parsed.character || {}) },
      trees: {
        // Progres pohon tidak pernah turun
        ilmuLevel: Math.max(0, parsed.trees?.ilmuLevel ?? 0),
        kebaikanLevel: Math.max(0, parsed.trees?.kebaikanLevel ?? 0),
        ilmuPoints: Math.max(0, parsed.trees?.ilmuPoints ?? 0),
        kebaikanPoints: Math.max(0, parsed.trees?.kebaikanPoints ?? 0),
      },
      session: {
        ...defaults.session,
        ...(parsed.session || {}),
        completedHabitsToday: Array.isArray(parsed.session?.completedHabitsToday)
          ? parsed.session.completedHabitsToday
          : [],
      },
      reviewQueue: Array.isArray(parsed.reviewQueue) ? parsed.reviewQueue : [],
      progression: mergedProgression as SaveData['progression'],
      realWorldMissions: Array.isArray(parsed.realWorldMissions) ? parsed.realWorldMissions : [],
      dailyLogs: Array.isArray(parsed.dailyLogs) ? parsed.dailyLogs.slice(-30) : defaults.dailyLogs,
      timeControl: mergedTimeControl,
      social: {
        myInviteId:
          typeof parsed.social?.myInviteId === 'string' && parsed.social.myInviteId.length >= 4
            ? parsed.social.myInviteId
            : defaults.social.myInviteId,
        friends: Array.isArray(parsed.social?.friends) ? parsed.social.friends : [],
        parentNotifications: Array.isArray(parsed.social?.parentNotifications)
          ? parsed.social.parentNotifications.slice(0, 40)
          : [],
      },
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Abaikan jika storage penuh / mode privat
  }
}

export function clearSaveData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan
  }
}
