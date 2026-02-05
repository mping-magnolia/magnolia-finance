import { Request, Response, NextFunction } from 'express';

export interface RateLimitConfig {
    windowMs: number;
    maxRequests: number;
    message?: string;
    skipFailedRequests?: boolean;
    keyGenerator?: (req: Request) => string;
}

export interface RateLimitInfo {
    limit: number;
    remaining: number;
    resetTime: Date;
}

const DEFAULT_CONFIG: RateLimitConfig = {
    windowMs: 15 * 60 * 1000,
    maxRequests: 100,
    message: 'Too many requests, please try again later'
};

interface WindowStore {
    count: number;
    resetTime: number;
}

export class RateLimitService {
    private readonly config: RateLimitConfig;
    private readonly store: Map<string, WindowStore> = new Map();

    constructor(config?: Partial<RateLimitConfig>) {
        this.config = { ...DEFAULT_CONFIG, ...config };
    }

    middleware() {
        return (req: Request, res: Response, next: NextFunction): void => {
            const key = this.config.keyGenerator?.(req) || this.getKey(req);
            const now = Date.now();
            const windowStart = now - this.config.windowMs;

            let window = this.store.get(key);

            if (!window || window.resetTime < now) {
                window = { count: 1, resetTime: now + this.config.windowMs };
                this.store.set(key, window);
            } else {
                window.count++;
            }

            const remaining = Math.max(0, this.config.maxRequests - window.count);
            const resetTime = new Date(window.resetTime);

            res.setHeader('X-RateLimit-Limit', this.config.maxRequests);
            res.setHeader('X-RateLimit-Remaining', remaining);
            res.setHeader('X-RateLimit-Reset', Math.ceil(window.resetTime / 1000));

            if (window.count > this.config.maxRequests) {
                res.status(429).json({
                    success: false,
                    error: this.config.message,
                    retryAfter: Math.ceil((window.resetTime - now) / 1000)
                });
                return;
            }

            this.cleanup();
            next();
        };
    }

    private getKey(req: Request): string {
        return req.ip || req.socket.remoteAddress || 'unknown';
    }

    private cleanup(): void {
        const now = Date.now();
        for (const [key, window] of this.store) {
            if (window.resetTime < now) {
                this.store.delete(key);
            }
        }
    }

    getConfig(): RateLimitConfig {
        return { ...this.config };
    }

    reset(): void {
        this.store.clear();
    }
}

export const rateLimitService = new RateLimitService();

export function createRateLimiter(config?: Partial<RateLimitConfig>) {
    const service = new RateLimitService(config);
    return service.middleware();
}
