# CSS Loading Fix - Middleware Order

**Issue**: CSS not loading, page showing as plain text  
**Date**: 2026-01-07  
**Fix**: Reordered middleware to serve static files before CSRF

---

## Root Cause

The CSRF middleware was running on ALL requests, including static file requests. While it doesn't block GET requests, it may have been interfering with the static file serving.

## Solution

**Moved static file serving BEFORE CSRF middleware**:

1. Static files are now served before CSRF middleware runs
2. CSRF protection only applies to dynamic routes (HTML pages, form submissions)
3. Middleware order:
   - RequestID, RealIP, Logger, ErrorHandler, SecurityHeaders (all routes)
   - CacheHeaders, Compress (all routes)
   - **Static file serving** (early, before CSRF)
   - **CSRF protection** (only for dynamic routes)
   - Page routes

## Changes Made

### `cmd/server/main.go`
- Moved `/static/*` route registration BEFORE CSRF middleware
- CSRF middleware now only runs for routes after static files

## Why This Works

1. Static files (CSS, JS, images) don't need CSRF protection
2. Serving them early avoids any potential middleware interference
3. Content-Type headers are set correctly by Go's FileServer
4. Cache headers and compression still apply (they run before static serving)

---

## Next Steps

1. **Restart the server**: `./bin/server.exe`
2. **Hard refresh browser**: Ctrl+Shift+R
3. **Check DevTools Network tab**: Verify `/static/css/output.css` loads with 200 status

---

**Status**: ✅ Fix applied - requires server restart

