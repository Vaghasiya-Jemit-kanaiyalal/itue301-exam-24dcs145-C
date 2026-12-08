import jwt from 'jsonwebtoken';
import User from '../database/models/User.js';
import cache from '../cache/cache.js';
import { eventBus, EVENTS } from '../events/eventBus.js';

function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'name, email, password, and phone are required',
      });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email already in use',
      });
    }

    // Always force role to 'patient' and ignore any role sent by client
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'patient',
    });

    const token = signToken(user);

    eventBus.emit(EVENTS.USER_REGISTERED, {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken(user);

    eventBus.emit(EVENTS.USER_LOGGED_IN, {
      userId: user._id.toString(),
      role: user.role,
    });

    return res.status(200).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const cacheKey = `user:${req.user.id}`;
    const cachedUser = cache.get(cacheKey);
    if (cachedUser) {
      return res.status(200).json({
        success: true,
        source: 'cache',
        user: cachedUser,
      });
    }

    const user = await User.findById(req.user.id).select('-password').lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    cache.set(cacheKey, user);
    return res.status(200).json({
      success: true,
      source: 'database',
      user,
    });
  } catch (err) {
    return next(err);
  }
}
