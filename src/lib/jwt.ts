import jwt, { JwtPayload, Secret, SignOptions } from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET as Secret;
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET as Secret;

export const signAccessToken = (userId: string) => {
  return jwt.sign({ sub: userId }, ACCESS_SECRET, { expiresIn: '15m' });
};

export const signRefreshToken = (userId: string) => {
  return jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: '7d' });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, ACCESS_SECRET) as JwtPayload;
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, REFRESH_SECRET) as JwtPayload;
};
