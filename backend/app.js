import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middleware/ErrorHandler.js';
import verifyToken from './middleware/verifyToken.js';
import upload, { createCloudinaryUploader } from './services/Upload.js';
import { createAuthController } from './controllers/auth.js';
import { createProfileController } from './controllers/userProfileController.js';
import * as tracking from './controllers/userWorkoutTrackingController.js';
import { getWorkouts } from './domain/workoutSession.js';

export const createApp = ({
  uploadAvatar = createCloudinaryUploader(),
  authMiddleware = verifyToken,
  authController = createAuthController(),
  profileController = createProfileController({ uploadAvatar }),
} = {}) => {
  mongoose.set('sanitizeFilter', true);

  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.post('/auth/register', authController.signUp);
  app.post('/auth/login', authController.signIn);
  app.post('/auth/logout', authController.logout);

  app.get('/profile/me', authMiddleware, profileController.getUser);
  app.patch('/profile/me', authMiddleware, profileController.updateProfile);
  app.patch('/profile/me/avatar', authMiddleware, upload.single('avatar'), profileController.updateAvatar);

  app.patch('/me/workouttracking/setActiveWorkout', authMiddleware, tracking.setUserActiveWorkout);
  app.post('/me/workouttracking/addWorkoutProgress', authMiddleware, tracking.addWorkoutProgress);
  app.post('/me/workouttracking/addExerciseProgress/:workoutId', authMiddleware, tracking.addExerciseProgress);

  // The frontend polls this while Render's free instance wakes up
  app.get('/health', (req, res) => res.sendStatus(204));

  // Revalidate via Express ETag instead of a 1-year immutable header so plan fixes reach returning browsers
  app.get('/hardcodedworkouts', (req, res) =>
    res.set('Cache-Control', 'public, max-age=0, must-revalidate').json(getWorkouts()),
  );

  app.use(errorHandler);
  return app;
};
