import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/userSchema.js';
import ErrorResponse from '../utils/ErrorResponse.js';
import { addKarma } from '../utils/karmaUtils.js';
import { serializeUser, utcDayKey } from '../domain/workoutSession.js';

const DAY = 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: true };

export const createAuthController = ({ UserModel = User, now = () => new Date() } = {}) => ({
  signUp: async (req, res) => {
    const { username, email, password } = req.body ?? {};
    if (typeof username !== 'string' || !username.trim()) throw new ErrorResponse('Username is required', 400);
    if (typeof email !== 'string' || !email.trim()) throw new ErrorResponse('Email is required', 400);
    if (typeof password !== 'string' || password.length < 8) {
      throw new ErrorResponse('Password must be at least 8 characters', 400);
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();

    if (await UserModel.exists({ email: cleanEmail })) {
      throw new ErrorResponse('An account with this Email already exists', 409);
    }
    if (await UserModel.exists({ username: cleanUsername })) {
      throw new ErrorResponse('An account with this Username already exists', 409);
    }

    await UserModel.create({
      username: cleanUsername,
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).send({ status: 'success' });
  },

  signIn: async (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      throw new ErrorResponse('Email and password are required', 400);
    }

    const trimmedEmail = email.trim();
    const cleanEmail = trimmedEmail.toLowerCase();
    let user = await UserModel.findOne({ email: cleanEmail }).select('+password');
    // Fallback for unmigrated accounts whose stored email still has uppercase letters
    if (!user && trimmedEmail !== cleanEmail) {
      user = await UserModel.findOne({ email: trimmedEmail }).select('+password');
      if (user) user.email = cleanEmail;
    }
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ErrorResponse('Email or password is incorrect', 401);
    }

    // First login of the UTC day earns karma
    const current = now();
    if (!user.awards.lastLogin || utcDayKey(user.awards.lastLogin) !== utcDayKey(current)) {
      addKarma(user, 50);
    }
    user.awards.lastLogin = current;
    await user.save();

    const token = jwt.sign({ uid: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.cookie('token', token, { ...cookieOptions, maxAge: DAY });
    res.send({ status: 'success', user: serializeUser(user, current) });
  },

  logout: (req, res) => {
    res.clearCookie('token', cookieOptions);
    res.send({ status: 'success' });
  },
});
