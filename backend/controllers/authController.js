import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateTokens, verifyRefreshToken } from '../utils/tokenUtils.js';
import AppError from '../utils/AppError.js';
import { validationResult } from 'express-validator';

// Register user
export const register = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, role } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new AppError('Email already registered', 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'staff'
  });

  const { accessToken, refreshToken } = generateTokens(user._id);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken,
      refreshToken
    }
  });
});

// Login user
export const login = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordCorrect = await user.matchPassword(password);
  if (!isPasswordCorrect) {
    throw new AppError('Invalid email or password', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken,
      refreshToken
    }
  });
});

// Refresh token
export const refreshAccessToken = asyncHandler(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400);
  }

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.userId);

  if (!user || !user.isActive) {
    throw new AppError('User not found or inactive', 401);
  }

  const tokens = generateTokens(user._id);

  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: tokens
  });
});

// Get current user
export const getCurrentUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

// Logout
export const logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});
