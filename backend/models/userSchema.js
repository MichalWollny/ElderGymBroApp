import mongoose from 'mongoose';
import { getTitle } from '../utils/karmaUtils.js';
import {
  FITNESS_LEVELS,
  GENDERS,
  getDefaultAvatar,
  LEGACY_WORKOUT_AIMS,
  WORKOUT_AIMS,
} from '../utils/profileUtils.js';

const { Schema } = mongoose;

const exerciseTrackingSchema = new Schema({
  exerciseId: { type: Number, default: 0 },
  exerciseName: { type: String, default: '' },
  sets: [{ reps: { type: Number, required: true }, weight: { type: Number, required: true } }],
  skipped: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
});

const workoutTrackingSchema = new Schema({
  workoutId: Number,
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: null },
  progress: [{ day: { type: Date, default: Date.now }, exercisesOfTheDay: [exerciseTrackingSchema] }],
});

const userSchema = new Schema(
  {
    fullName: { type: String, default: 'Cultist', trim: true },
    username: { type: String, unique: true, trim: true, required: [true, 'Username is required'] },
    email: { type: String, unique: true, lowercase: true, trim: true, required: [true, 'Email is required'] },
    password: { type: String, required: [true, 'Password is required'], select: false },
    age: { type: Number, default: null, min: [0, 'Age cannot be negative'] },
    weight: { type: Number, default: null, min: [0, 'Weight cannot be negative'] },
    gender: { type: String, default: '', enum: ['', ...GENDERS] },
    fitnessLevel: { type: String, default: '', enum: ['', ...FITNESS_LEVELS] },
    workoutAim: { type: String, default: '', enum: ['', ...WORKOUT_AIMS, ...LEGACY_WORKOUT_AIMS] },
    avatar: {
      type: String,
      default() {
        return getDefaultAvatar(this.gender);
      },
    },
    // Gamification
    awards: {
      level: { type: Number, default: 1 },
      progress: { type: Number, default: 0 },
      karmaPoints: { type: Number, default: 0 },
      title: {
        type: String,
        default() {
          return getTitle(this.awards.karmaPoints);
        },
      },
      lastLogin: { type: Date, default: null },
    },
    progressTracking: { type: [workoutTrackingSchema], default: [] },
    activeWorkoutId: { type: Number, default: 2 },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
