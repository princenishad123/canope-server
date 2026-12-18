import { Router } from 'express';
import {
  getProfile,
  singInWithGoogleController,
  sendVerificationOtp,
  verifyOtp,
  logout,
} from './auth.controller';
import { isAuthenticated } from '../../middleware/auth.middleware';

const authRouter = Router();

authRouter.post('/verify', verifyOtp);
authRouter.post('/send-otp', sendVerificationOtp);
authRouter.post('/google', singInWithGoogleController);
authRouter.get('/profile', isAuthenticated, getProfile);
authRouter.post('/logout', isAuthenticated, logout);

export default authRouter;
