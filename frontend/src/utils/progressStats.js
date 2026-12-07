import { isOnboardingComplete } from '../data/onboarding.js';

const formatDay = (isoDate) => {
  const [y, m, d] = String(isoDate).slice(0, 10).split('-');
  return y && m && d ? `${d}.${m}.${y}` : String(isoDate);
};

// Aggregates logged non-skipped sets into { [exerciseName]: [{ dayKey, date, weight }] }
// taking the highest logged weight per exercise per UTC day.
export const buildExerciseProgress = (progressTracking = []) => {
  const flat = [];
  for (const workout of progressTracking) {
    for (const dayEntry of workout.progress ?? []) {
      const dayKey = String(dayEntry.day ?? '').slice(0, 10);
      if (!dayKey) continue;
      for (const ex of dayEntry.exercisesOfTheDay ?? []) {
        if (ex.skipped || !ex.exerciseName || !ex.sets?.length) continue;
        const maxWeight = Math.max(...ex.sets.map((s) => Number(s.weight) || 0));
        flat.push({ exerciseName: ex.exerciseName, dayKey, weight: maxWeight });
      }
    }
  }

  const byExercise = Object.groupBy(flat, (item) => item.exerciseName);
  const result = {};
  for (const [name, rows] of Object.entries(byExercise)) {
    const bestPerDay = new Map();
    for (const row of rows) {
      bestPerDay.set(row.dayKey, Math.max(bestPerDay.get(row.dayKey) ?? 0, row.weight));
    }
    result[name] = [...bestPerDay.entries()]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([dayKey, weight]) => ({ dayKey, date: formatDay(dayKey), weight }));
  }
  return result;
};

const CHEST_EXERCISE_PATTERN = /\b(bench|butterfly|chest|dips?)\b/i;

// Computes real unlocked trophy IDs (1..7) from the user's persisted profile & tracking data.
export const computeUnlockedTrophies = (userData = {}) => {
  const unlocked = new Set();
  if (userData._id || userData.awards?.lastLogin) unlocked.add(1);
  if (isOnboardingComplete(userData)) unlocked.add(6);

  let totalLogged = 0;
  for (const workout of userData.progressTracking ?? []) {
    for (const dayEntry of workout.progress ?? []) {
      const done = (dayEntry.exercisesOfTheDay ?? []).filter((ex) => !ex.skipped);
      if (done.length >= 5) unlocked.add(2);
      for (const ex of done) {
        totalLogged += 1;
        const ts = new Date(ex.date ?? dayEntry.day);
        if (Number.isNaN(ts.getTime())) continue;
        const hour = ts.getHours();
        const weekday = ts.getDay(); // 0 = Sun, 1 = Mon, 6 = Sat
        if (hour >= 22 || hour < 2) unlocked.add(3);
        if (weekday === 1 && CHEST_EXERCISE_PATTERN.test(ex.exerciseName ?? '')) unlocked.add(4);
        if (weekday === 0 || weekday === 6) unlocked.add(5);
      }
    }
  }

  if (totalLogged >= 1) unlocked.add(7);
  return [...unlocked].toSorted((a, b) => a - b);
};
