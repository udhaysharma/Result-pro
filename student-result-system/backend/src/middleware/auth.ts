import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import { ApiError } from '../utils/apiError';
import { User } from '../models';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      userDoc?: any; // populated user document
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    // Optionally fetch user doc for role checks
    const user = await User.findById(decoded.userId).select('+password');
    if (!user || !user.isActive) {
      throw ApiError.unauthorized('User not found or inactive');
    }

    req.user = decoded;
    req.userDoc = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(ApiError.unauthorized('Invalid token'));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(ApiError.unauthorized('Token expired'));
    } else {
      next(error);
    }
  }
};

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized('Not authenticated'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('Insufficient permissions'));
    }
    next();
  };
};

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId);

    if (user && user.isActive) {
      req.user = decoded;
      req.userDoc = user;
    }
    next();
  } catch {
    next(); // Ignore auth errors for optional auth
  }
};

// For student-specific routes - student can only access their own data
export const authorizeStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user) {
    return next(ApiError.unauthorized('Not authenticated'));
  }

  // Admin and faculty can access all
  if (['admin', 'faculty'].includes(req.user.role)) {
    return next();
  }

  // Student can only access their own data
  if (req.user.role === 'student' && req.userDoc?.studentId) {
    const requestedStudentId = req.params.studentId || req.params.id || req.body.student;
    if (requestedStudentId && requestedStudentId !== req.userDoc.studentId.toString()) {
      return next(ApiError.forbidden('Cannot access other student data'));
    }
  }

  next();
};