import {
  recordExercise,
  selectActiveWorkout,
  serializeUser,
  startWorkout,
} from '../domain/workoutSession.js';

export const setUserActiveWorkout = async (req, res) => {
  selectActiveWorkout(req.user, req.body?.workoutId);
  await req.user.save();
  res.json({ message: 'Active workout set successfully', user: serializeUser(req.user) });
};

// Starts tracking a workout; idempotent so "Start Workout" works every day.
export const addWorkoutProgress = async (req, res) => {
  startWorkout(req.user, req.body?.workoutId);
  await req.user.save();
  res.json({ message: 'Workout progress added successfully', user: serializeUser(req.user) });
};

export const addExerciseProgress = async (req, res) => {
  const { karma } = recordExercise(req.user, req.params.workoutId, req.body);
  await req.user.save();
  res.json({ message: 'Exercise progress added successfully', karma, user: serializeUser(req.user) });
};
