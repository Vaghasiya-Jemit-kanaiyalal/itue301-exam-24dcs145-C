import jwt from 'jsonwebtoken';
import User from '../database/models/User.js';
import cache from '../cache/cache.js';
import { eventBus, EVENTS } from '../events/eventBus.js';

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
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
    const { name, email, password, phone, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const user = await User.create({ name, email, password, phone, role });
    const token = signToken(user);

    eventBus.emit(EVENTS.USER_REGISTERED, {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);
    eventBus.emit(EVENTS.USER_LOGGED_IN, {
      userId: user._id.toString(),
      role: user.role,
    });

    return res.json({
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
      return res.json({ source: 'cache', user: cachedUser });
    }

    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    cache.set(cacheKey, user);
    return res.json({ source: 'database', user });
  } catch (err) {
    return next(err);
  }
}
