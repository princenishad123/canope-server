import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asynHandler';
import { apiError } from '../utils/apiError';
import { verifyAccessToken } from '../lib/jwt';
import Auth from '../module/auth/auth.model';

export const isAuthenticated = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.accessToken;

    if (!token) {
      throw new apiError(401, 'Please login to continue');
    }

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new apiError(401, 'Invalid or expired access token');
    }

    const user = await Auth.findById(decoded.sub);

    if (!user) {
      throw new apiError(401, 'User not found');
    }

    req.user = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  }
);
