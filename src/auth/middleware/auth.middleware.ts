import { Request, Response, NextFunction } from 'express';
import { TokenPayload } from '../interfaces/auth.interface.js';
import { AuthenticationService } from '../services/authentication.service.js';
import { AuthenticationError } from '../../shared/errors.js';

export interface AuthenticatedRequest extends Request {
    user?: TokenPayload;
}

export function createAuthMiddleware(authService: AuthenticationService) {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) throw new AuthenticationError('No authorization header');
            const [type, token] = authHeader.split(' ');
            if (type !== 'Bearer' || !token) throw new AuthenticationError('Invalid format');
            const payload = authService.verifyToken(token);
            if (!payload) throw new AuthenticationError('Invalid token');
            req.user = payload;
            next();
        } catch (err) {
            const error = err as Error;
            res.status(401).json({ success: false, error: error.message, code: 'AUTH_FAILED' });
        }
    };
}

export function createOptionalAuthMiddleware(authService: AuthenticationService) {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        const authHeader = req.headers.authorization;
        if (authHeader) {
            try {
                const [type, token] = authHeader.split(' ');
                if (type === 'Bearer' && token) {
                    const payload = authService.verifyToken(token);
                    if (payload) req.user = payload;
                }
            } catch { }
        }
        next();
    };
}

export function requirePermission(...permissions: string[]) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
        if (!req.user) { res.status(401).json({ success: false, error: 'Auth required' }); return; }
        const hasPermission = permissions.some(p => req.user!.permissions.includes(p) || req.user!.permissions.includes('*'));
        if (!hasPermission) { res.status(403).json({ success: false, error: 'Forbidden' }); return; }
        next();
    };
}

export function requireRole(...roles: string[]) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
        if (!req.user) { res.status(401).json({ success: false, error: 'Auth required' }); return; }
        if (!roles.includes(req.user.role)) { res.status(403).json({ success: false, error: 'Role not authorized' }); return; }
        next();
    };
}

export function requireOrganization(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) { res.status(401).json({ success: false, error: 'Auth required' }); return; }
    if (!req.user.organizationId) { res.status(403).json({ success: false, error: 'Org required' }); return; }
    next();
}
