import { Request, Response, NextFunction } from 'express';
import { AuthService, User } from '../services/authService';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
      sessionToken?: string;
    }
  }
}

/**
 * Middleware to require authentication
 */
export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.cookies?.sessionToken || req.headers['x-session-token'] as string;

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        error: 'No session token provided'
      });
    }

    const user = AuthService.validateSession(sessionToken);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired session'
      });
    }

    const isActive = await AuthService.updateActivity(sessionToken);

    if (!isActive) {
      return res.status(401).json({
        success: false,
        error: 'Session timed out due to inactivity'
      });
    }

    req.user = user;
    req.sessionToken = sessionToken;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

/**
 * Middleware to require superadmin role
 */
export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  requireAuth(req, res, (err) => {
    if (err) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    if (!req.user || req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        error: 'Superadmin access required'
      });
    }

    next();
  });
};

/**
 * Optional auth middleware - doesn't block if no auth provided
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.cookies?.sessionToken || req.headers['x-session-token'] as string;

    if (sessionToken) {
      const user = AuthService.validateSession(sessionToken);
      if (user) {
        await AuthService.updateActivity(sessionToken);
        req.user = user;
        req.sessionToken = sessionToken;
      }
    }

    next();
  } catch (error) {
    // Don't block if optional auth fails
    next();
  }
};
