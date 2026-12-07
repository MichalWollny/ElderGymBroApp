import User from '../models/userSchema.js';
import ErrorResponse from '../utils/ErrorResponse.js';
import { getDefaultAvatar } from '../utils/profileUtils.js';
import { createCloudinaryUploader } from '../services/Upload.js';
import { serializeUser } from '../domain/workoutSession.js';

const parseOptionalNumber = (value, label) => {
  if (value === '' || value === null) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) throw new ErrorResponse(`${label} must be a non-negative number`, 400);
  return num;
};

export const createProfileController = ({ uploadAvatar = createCloudinaryUploader(), UserModel = User } = {}) => ({
  getUser: (req, res) => res.json(serializeUser(req.user)),

  updateProfile: async (req, res) => {
    const body = req.body ?? {};
    const { user } = req;

    if (body.username !== undefined) {
      if (typeof body.username !== 'string' || !body.username.trim()) {
        throw new ErrorResponse('Username is required', 400);
      }
      const cleanUsername = body.username.trim();
      if (cleanUsername !== user.username && (await UserModel.exists({ username: cleanUsername }))) {
        throw new ErrorResponse('Username already exists', 409);
      }
      user.username = cleanUsername;
    }

    for (const [key, label] of [
      ['fullName', 'Full name'],
      ['fitnessLevel', 'Fitness level'],
      ['workoutAim', 'Workout aim'],
    ]) {
      if (body[key] !== undefined) {
        if (typeof body[key] !== 'string') throw new ErrorResponse(`${label} must be a string`, 400);
        user[key] = body[key];
      }
    }

    if (body.age !== undefined) user.age = parseOptionalNumber(body.age, 'Age');
    if (body.weight !== undefined) user.weight = parseOptionalNumber(body.weight, 'Weight');

    if (body.gender !== undefined) {
      if (typeof body.gender !== 'string') throw new ErrorResponse('Gender must be a string', 400);
      // Keep an uploaded avatar unless the gender (and so the default avatar) changes
      if (body.gender !== user.gender) user.avatar = getDefaultAvatar(body.gender);
      user.gender = body.gender;
    }

    await user.save();
    res.json({ message: 'Successfully updated profile', user: serializeUser(user) });
  },

  updateAvatar: async (req, res) => {
    if (!req.file) throw new ErrorResponse('No avatar file uploaded', 400);
    req.user.avatar = await uploadAvatar(req.file);
    await req.user.save();
    res.json({ avatar: req.user.avatar, user: serializeUser(req.user), message: 'Successfully changed avatar link' });
  },
});
