import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { RateLimitService, createRateLimiter } from '../../src/security/rate-limit.service.js';

describe('RateLimitService', () => {
    let service: RateLimitService;
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: Mock;

    beforeEach(() => {
        service = new RateLimitService({
            windowMs: 1000,
            maxRequests: 3
        });
        mockReq = {
            ip: '127.0.0.1',
            socket: { remoteAddress: '127.0.0.1' } as any
        };
        mockRes = {
            setHeader: vi.fn(),
            json: vi.fn(),
            status: vi.fn().mockReturnThis()
        };
        mockNext = vi.fn();
    });

    describe('middleware', () => {
        it('should allow requests within limit', () => {
            const middleware = service.middleware();

            middleware(mockReq as Request, mockRes as Response, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Limit', 3);
            expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Remaining', 2);
        });

        it('should count requests per window', () => {
            const middleware = service.middleware();

            middleware(mockReq as Request, mockRes as Response, mockNext);
            middleware(mockReq as Request, mockRes as Response, mockNext);
            middleware(mockReq as Request, mockRes as Response, mockNext);

            expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Remaining', 0);
        });

        it('should block requests exceeding limit', () => {
            const middleware = service.middleware();

            for (let i = 0; i < 4; i++) {
                middleware(mockReq as Request, mockRes as Response, mockNext);
            }

            expect(mockRes.status).toHaveBeenCalledWith(429);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                error: expect.stringContaining('Too many requests')
            }));
            expect(mockNext).toHaveBeenCalledTimes(3);
        });

        it('should reset headers correctly', () => {
            const middleware = service.middleware();

            middleware(mockReq as Request, mockRes as Response, mockNext);

            expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Reset', expect.any(Number));
        });
    });

    describe('reset', () => {
        it('should clear the store', () => {
            const middleware = service.middleware();
            middleware(mockReq as Request, mockRes as Response, mockNext);

            service.reset();

            middleware(mockReq as Request, mockRes as Response, mockNext);
            expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Remaining', 2);
        });
    });

    describe('createRateLimiter', () => {
        it('should create a rate limiter with custom config', () => {
            const limiter = createRateLimiter({
                windowMs: 60000,
                maxRequests: 50
            });

            expect(limiter).toBeDefined();
            expect(typeof limiter).toBe('function');
        });
    });
});
