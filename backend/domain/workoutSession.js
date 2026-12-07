import hardcodedWorkouts from '../data/hardcodedWorkouts.json' with { type: 'json' };
import ErrorResponse from '../utils/ErrorResponse.js';
import { addKarma } from '../utils/karmaUtils.js';
import { isOnboardingComplete, resolveAvatar } from '../utils/profileUtils.js';

export const EXERCISE_KARMA = 10;
export const DEFAULT_WORKOUT_ID = 2;

export const utcDayKey = (date = new Date()) => new Date(date).toISOString().slice(0, 10);

export const getWorkouts = () => hardcodedWorkouts;

export const findWorkout = (workoutId) => {
  const id = Number(workoutId);
  if (!Number.isInteger(id)) return null;
  return hardcodedWorkouts.find((w) => w.id === id) ?? null;
};

const requireWorkout = (workoutId) => {
  const workout = findWorkout(workoutId);
  if (!workout) throw new ErrorResponse('Workout not found', 400);
  return workout;
};

// Resolves today's exercise list: non-split workouts return all exercises;
// split workouts rotate across split days based on completed prior tracked days.
export const getTodayExercises = (workout, tracking, todayKey) => {
  if (!workout.split || !workout.splits?.length) {
    return { splitDay: null, exercises: workout.exercises };
  }
  const priorDays = (tracking?.progress ?? []).filter((entry) => utcDayKey(entry.day) !== todayKey).length;
  const split = workout.splits[priorDays % workout.splits.length];
  const byId = new Map(workout.exercises.map((ex) => [ex.id, ex]));
  const exercises = split.muscleGroups
    .flatMap((group) => group.exercises.map((ex) => byId.get(ex.id)))
    .filter(Boolean);
  return { splitDay: split.day, exercises };
};

export const getSessionSnapshot = (user, now = new Date()) => {
  const todayKey = utcDayKey(now);
  const workout = findWorkout(user.activeWorkoutId) ?? findWorkout(DEFAULT_WORKOUT_ID);
  const tracking = (user.progressTracking ?? []).find((entry) => Number(entry.workoutId) === workout.id);
  const { splitDay, exercises } = getTodayExercises(workout, tracking, todayKey);
  const todayEntry = tracking?.progress?.find((entry) => utcDayKey(entry.day) === todayKey);

  const completedSet = new Set();
  const skippedSet = new Set();
  for (const item of todayEntry?.exercisesOfTheDay ?? []) {
    const id = Number(item.exerciseId);
    if (item.skipped) skippedSet.add(id);
    else completedSet.add(id);
  }
  // If an exercise was skipped earlier and later completed, completed wins
  for (const id of completedSet) skippedSet.delete(id);

  const doneCount = exercises.filter((ex) => completedSet.has(ex.id) || skippedSet.has(ex.id)).length;
  return {
    dayKey: todayKey,
    activeWorkoutId: workout.id,
    workoutName: workout.name,
    splitDay,
    exercises,
    completedExerciseIds: [...completedSet],
    skippedExerciseIds: [...skippedSet],
    isCompleted: exercises.length > 0 && doneCount >= exercises.length,
  };
};

const ensureTracking = (user, workoutId) => {
  let tracking = user.progressTracking.find((entry) => Number(entry.workoutId) === workoutId);
  if (!tracking) {
    user.progressTracking.push({ workoutId, progress: [] });
    tracking = user.progressTracking.at(-1);
  }
  return tracking;
};

export const selectActiveWorkout = (user, workoutId, now = new Date()) => {
  const workout = requireWorkout(workoutId);
  user.activeWorkoutId = workout.id;
  return getSessionSnapshot(user, now);
};

export const startWorkout = (user, workoutId, now = new Date()) => {
  const workout = requireWorkout(workoutId);
  user.activeWorkoutId = workout.id;
  ensureTracking(user, workout.id);
  return getSessionSnapshot(user, now);
};

const parseSets = (sets) => {
  if (!Array.isArray(sets) || sets.length === 0 || sets.length > 50) {
    throw new ErrorResponse('At least one valid set is required', 400);
  }
  return sets.map((set) => {
    const reps = Number(set?.reps);
    const rawWeight = typeof set?.weight === 'string' ? set.weight.replace(',', '.') : set?.weight;
    const weight = Number(rawWeight);
    if (!Number.isInteger(reps) || reps < 0 || !Number.isFinite(weight) || weight < 0) {
      throw new ErrorResponse('Set reps must be whole numbers and weight must be a valid non-negative number', 400);
    }
    return { reps, weight };
  });
};

export const recordExercise = (user, workoutId, payload, now = new Date()) => {
  const workout = requireWorkout(workoutId);
  const exerciseId = Number(payload?.exerciseId);
  const exercise = workout.exercises.find((ex) => ex.id === exerciseId);
  if (!exercise) throw new ErrorResponse('Exercise not found in workout', 400);

  const skipped = Boolean(payload?.skipped);
  const sets = skipped ? [] : parseSets(payload?.sets);

  user.activeWorkoutId = workout.id;
  const tracking = ensureTracking(user, workout.id);
  const todayKey = utcDayKey(now);

  let day = tracking.progress.find((entry) => utcDayKey(entry.day) === todayKey);
  if (!day) {
    tracking.progress.push({ day: now, exercisesOfTheDay: [] });
    day = tracking.progress.at(-1);
  }

  const existing = day.exercisesOfTheDay.find((entry) => Number(entry.exerciseId) === exercise.id);
  let karma = 0;

  if (existing) {
    if (!skipped) {
      const wasSkipped = Boolean(existing.skipped);
      existing.sets = sets;
      existing.skipped = false;
      existing.date = now;
      if (wasSkipped) {
        addKarma(user, EXERCISE_KARMA);
        karma = EXERCISE_KARMA;
      }
    }
  } else {
    day.exercisesOfTheDay.push({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      sets,
      skipped,
      date: now,
    });
    if (!skipped) {
      addKarma(user, EXERCISE_KARMA);
      karma = EXERCISE_KARMA;
    }
  }

  return { karma, session: getSessionSnapshot(user, now) };
};

export const serializeUser = (user, now = new Date()) => {
  const plain = typeof user?.toObject === 'function' ? user.toObject() : { ...user };
  delete plain.password;
  plain.avatar = resolveAvatar(plain.avatar, plain.gender);
  plain.activeWorkoutId = findWorkout(plain.activeWorkoutId)?.id ?? DEFAULT_WORKOUT_ID;
  plain.onboardingComplete = isOnboardingComplete(plain);
  plain.workoutSession = getSessionSnapshot(plain, now);
  return plain;
};
