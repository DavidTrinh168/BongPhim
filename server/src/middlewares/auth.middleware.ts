import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, type AccessTokenPayload } from '../utils/jwt.utils.js';
import { ApiError } from '../utils/ApiError.js';
import { handleControllerError } from '../utils/handleControllerError.js';

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

const isAuthBypassed = (): boolean => {
  return process.env.NODE_ENV === 'development' && process.env.BYPASS_AUTH === 'true';
};


const DEV_MOCK_USER: AccessTokenPayload = {
  sub: '6a8ff5110e808e83bf360d39', 
  role: 'admin',
};

const verifyBearerToken = (req: Request): AccessTokenPayload => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Bạn chưa đăng nhập hoặc thiếu header Authorization');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new ApiError(401, 'Access token không hợp lệ');
  }

  return verifyAccessToken(token);
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (isAuthBypassed()) {
      req.user = DEV_MOCK_USER;
      return next();
    }

    req.user = verifyBearerToken(req);
    next();
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const authorizeRole = (...allowedRoles: Array<'user' | 'moderator' | 'admin'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (isAuthBypassed()) {
        if (!req.user) {
          req.user = DEV_MOCK_USER;
        }
        return next();
      }

      if (!req.user) {
        throw new ApiError(401, 'Bạn chưa đăng nhập');
      }

      if (!allowedRoles.includes(req.user.role as 'user' | 'moderator' | 'admin')) {
        throw new ApiError(403, 'Bạn không có quyền truy cập tài nguyên này');
      }

      next();
    } catch (error) {
      return handleControllerError(res, error);
    }
  };
};