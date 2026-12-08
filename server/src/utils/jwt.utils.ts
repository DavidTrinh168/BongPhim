import jwt, { type SignOptions } from 'jsonwebtoken';
import { ApiError } from './ApiError.js';

export interface AccessTokenPayload {
  sub: string; // user._id (dạng string)
  role: string; // 'user' | 'moderator' | 'admin' (hoặc union type theo schema)
}

export interface RefreshTokenPayload {
  sub: string; // user._id
  tokenType: 'refresh';
}

const getAccessSecret = (): string => {
  const accSecret = process.env.JWT_ACCESS_SECRET;
  if (!accSecret) {
    throw new ApiError(500, 'Thiếu cấu hình JWT_ACCESS_SECRET');
  }
  return accSecret;
};

const getRefreshSecret = (): string => {
  const reSecret = process.env.JWT_REFRESH_SECRET;
  if (!reSecret) {
    throw new ApiError(500, 'Thiếu cấu hình JWT_REFRESH_SECRET');
  }
  return reSecret;
};

export const signAccessToken = (payload: AccessTokenPayload): string => {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as NonNullable<SignOptions['expiresIn']>,
  };
  return jwt.sign(payload, getAccessSecret(), options);
};

export const signRefreshToken = (payload: RefreshTokenPayload): string => {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as NonNullable<SignOptions['expiresIn']>,
  };
  return jwt.sign(payload, getRefreshSecret(), options);
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, getAccessSecret());
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.role !== 'string'
    ) {
      throw new ApiError(401, 'Access token không hợp lệ');
    }
    return { sub: decoded.sub, role: decoded.role };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Access token không hợp lệ hoặc đã hết hạn');
  }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const decoded = jwt.verify(token, getRefreshSecret());
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      decoded.tokenType !== 'refresh'
    ) {
      throw new ApiError(401, 'Refresh token không hợp lệ');
    }
    return { sub: decoded.sub, tokenType: 'refresh' };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Refresh token không hợp lệ hoặc đã hết hạn');
  }
};