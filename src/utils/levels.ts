import { BAND_MEMBERS } from '../data/gameData';
import type { BandMemberDef, PlayerProgress } from '../types/game';

/**
 * XP thresholds for Forest Band Levels 1..7.
 * Kids gain XP organically from every note played, song completed,
 * mini-game streak, and daily treasure chest!
 */
export const LEVEL_THRESHOLDS: number[] = [0, 25, 65, 120, 190, 275, 375];

export interface LevelInfo {
  level: number;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  isMaxLevel: boolean;
  nextAnimal: BandMemberDef | null;
}

export function calculatePlayerXp(progress: PlayerProgress): number {
  return (
    progress.totalNotesPlayed +
    progress.completedSongs.length * 25 +
    progress.bestMelodyStreak * 15 +
    progress.chestStreak * 20
  );
}

export function getLevelInfo(progress: PlayerProgress): LevelInfo {
  const xp = calculatePlayerXp(progress);
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }

  const maxLevel = LEVEL_THRESHOLDS.length;
  const isMaxLevel = level >= maxLevel;
  const currentLevelXp = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXp = isMaxLevel ? currentLevelXp : LEVEL_THRESHOLDS[level];
  const span = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.round(((xp - currentLevelXp) / span) * 100));

  const nextAnimal =
    BAND_MEMBERS.find(
      (m) => m.unlockLevel > level && !progress.unlockedBandMembers.includes(m.id)
    ) ?? null;

  return {
    level,
    xp,
    currentLevelXp,
    nextLevelXp,
    progressPercent,
    isMaxLevel,
    nextAnimal,
  };
}
