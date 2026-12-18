import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';

import asyncHandler from '../../utils/asynHandler';
import { apiError } from '../../utils/apiError';
import { apiResponse } from '../../utils/apiResponse';

import Auth from './auth.model';

import { hashToken } from '../../utils/token';
import { signAccessToken, signRefreshToken } from '../../lib/jwt';

import { googleSignIn } from './auth.service';

import { generateOtp } from '../../lib/generateOTP';
import redis from '../../config/redis';
import { sendEmailOtpForVarification } from '../../lib/mailer';

// ============================================
// CONSTANTS
// ============================================

const OTP_EXPIRY = 300; // 5 minutes

const ACCESS_TOKEN_MAX_AGE = 3 * 24 * 60 * 60 * 1000; // 3 days
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// ============================================
// COOKIE HELPERS
// ============================================

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
});

const setAuthCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('accessToken', accessToken, {
    ...cookieOptions(),
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions(),
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
};

// ============================================
// TOKEN GENERATION
// ============================================

const generateAuthTokens = async (user: any) => {
  const userId = user._id.toString();

  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);

  // Store hashed refresh token
  user.refreshToken = hashToken(refreshToken);

  await user.save();

  return { accessToken, refreshToken };
};

// ============================================
// SEND VERIFICATION OTP
// ============================================

export const sendVerificationOtp = asyncHandler(async (req: Request, res: Response) => {
  const email = req.body.email?.toLowerCase().trim();

  if (!email) {
    throw new apiError(400, 'Email is required');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new apiError(400, 'Please enter a valid email address');
  }

  const otp = generateOtp();
  const key = `signin-otp:${email}`;

  await redis.set(key, otp, 'EX', OTP_EXPIRY);

  try {
    await sendEmailOtpForVarification(email, otp);
  } catch (error) {
    await redis.del(key);
    throw error;
  }

  return res.status(200).json(new apiResponse(200, {}, 'OTP sent successfully'));
});

// ============================================
// VERIFY OTP + LOGIN / REGISTER
// ============================================

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, otp, name, password } = req.body;

  const normalizedEmail = email?.toLowerCase().trim();

  if (!normalizedEmail || !otp) {
    throw new apiError(400, 'Email and OTP are required');
  }

  if (!/^\d{6}$/.test(String(otp))) {
    throw new apiError(400, 'Please enter a valid 6 digit OTP');
  }

  const key = `signin-otp:${normalizedEmail}`;
  const storedOtp = await redis.get(key);

  if (!storedOtp) {
    throw new apiError(400, 'OTP expired. Please request a new OTP.');
  }

  if (storedOtp !== String(otp)) {
    throw new apiError(400, 'Invalid OTP');
  }

  let user = await Auth.findOne({ email: normalizedEmail });
  let isNewUser = false;

  if (!user) {
    if (!name || !password) {
      throw new apiError(400, 'Name and password are required for registration');
    }

    if (name.trim().length < 2) {
      throw new apiError(400, 'Name must be at least 2 characters');
    }

    if (password.length < 8) {
      throw new apiError(400, 'Password must be at least 8 characters');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    user = await Auth.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    isNewUser = true;
  }

  await redis.del(key);

  const { accessToken, refreshToken } = await generateAuthTokens(user);

  setAuthCookies(res, accessToken, refreshToken);

  return res
    .status(200)
    .json(new apiResponse(200, {}, isNewUser ? 'Registration successful' : 'Login successful'));
});

// ============================================
// GOOGLE SIGN IN
// ============================================

export const singInWithGoogleController = asyncHandler(async (req: Request, res: Response) => {
  const idToken = req.body.idToken || req.body.credential;

  if (!idToken) {
    throw new apiError(400, 'Google ID token is required');
  }

  const { name, email, picture } = await googleSignIn(idToken);

  if (!email) {
    throw new apiError(400, 'Invalid Google account information');
  }

  const normalizedEmail = email.toLowerCase().trim();

  let user = await Auth.findOne({ email: normalizedEmail });

  if (!user) {
    user = await Auth.create({
      name: name?.trim() || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      avatar: picture || '',
    });
  }

  const { accessToken, refreshToken } = await generateAuthTokens(user);

  setAuthCookies(res, accessToken, refreshToken);

  return res.status(200).json(new apiResponse(200, {}, 'Google authentication successful'));
});

// ============================================
// LOGOUT
// ============================================

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    await Auth.updateOne(
      { refreshToken: hashToken(refreshToken) },
      { $unset: { refreshToken: 1 } }
    );
  }

  res.clearCookie('accessToken', cookieOptions());
  res.clearCookie('refreshToken', cookieOptions());

  return res.status(200).json(new apiResponse(200, {}, 'Logged out successfully'));
});

// ============================================
// GET PROFILE
// ============================================

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new apiError(401, 'Unauthorized');
  }

  const user = await Auth.findById(userId).select('-password -refreshToken').lean();

  if (!user) {
    throw new apiError(404, 'User not found');
  }

  return res.status(200).json(new apiResponse(200, { ...user }, 'Profile fetched successfully'));
});
