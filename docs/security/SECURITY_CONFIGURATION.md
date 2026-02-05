# Security Configuration for Magnolia Finance

## Overview

This document defines the security configuration, policies, and procedures for the Magnolia Finance platform.

## 1. Authentication Configuration

### JWT Settings

| Setting | Value | Rationale |
|---------|-------|-----------|
| Algorithm | HS256 | Industry standard for symmetric keys |
| Token Expiry | 15 minutes | Short expiry reduces risk window |
| Refresh Token Expiry | 7 days | Balance security and UX |
| Max Refresh Tokens | 5 per user | Prevent token hoarding |
| Token Blacklist | Enabled | Allow immediate revocation |

### Password Policy

| Requirement | Value |
|-------------|-------|
| Minimum Length | 12 characters |
| Maximum Length | 128 characters |
| Uppercase Required | Yes |
| Lowercase Required | Yes |
| Numbers Required | Yes |
| Special Characters Required | Yes |
| History Check | Last 12 passwords |
| Lockout Attempts | 5 |
| Lockout Duration | 30 minutes |

### Session Configuration

| Setting | Value |
|---------|-------|
| Session Timeout | 1 hour inactivity |
| Absolute Timeout | 8 hours |
| Concurrent Sessions | 3 per user |
| Secure Cookies | Yes (HTTPS only) |
| HttpOnly | Yes |
| SameSite | Strict |

## 2. Encryption Configuration

### Data at Rest

| Data Type | Encryption Method | Key Size |
|-----------|-------------------|----------|
| PII (SSN, etc.) | AES-256-GCM | 256 bits |
| Bank Account Numbers | AES-256-GCM | 256 bits |
| API Keys | AES-256-GCM | 256 bits |
| Session Tokens | AES-256-GCM | 256 bits |

### Data in Transit

| Protocol | Configuration |
|----------|---------------|
| TLS Version | 1.3 (minimum 1.2) |
| Cipher Suites | TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256 |
| HSTS | max-age=31536000; includeSubDomains |
| Certificate Type | DV or OV (EV for production payments) |

## 3. API Security

### Rate Limiting

| Endpoint Type | Requests | Window |
|---------------|----------|--------|
| Authentication | 10 | 15 minutes |
| General API | 1000 | 15 minutes |
| Read-only | 2000 | 15 minutes |
| Report Generation | 50 | 15 minutes |
| File Upload | 20 | 15 minutes |

### Request Validation

| Check | Action |
|-------|--------|
| Content-Type Validation | Reject invalid types |
| Request Size Limit | 10MB maximum |
| JSON Depth Limit | 50 levels |
| String Length Limit | 10,000 characters |
| Array Length Limit | 10,000 items |
| Parameter Pollution | Reject duplicates |

## 4. CORS Configuration

```json
{
  "origin": "https://app.magnolia-finance.com",
  "methods": ["GET", "POST", "PUT", "PATCH", "DELETE"],
  "allowedHeaders": [
    "Content-Type",
    "Authorization",
    "X-Request-ID",
    "X-Correlation-ID"
  ],
  "exposedHeaders": ["X-Request-ID"],
  "credentials": true,
  "maxAge": 86400
}
```

## 5. Security Headers

| Header | Value |
|--------|-------|
| X-Content-Type-Options | nosniff |
| X-Frame-Options | DENY |
| X-XSS-Protection | 1; mode=block |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | geolocation=(), microphone=(), camera=() |
| Content-Security-Policy | See CSP configuration |

### Content Security Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://cdn.magnolia-finance.com;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: https:;
connect-src 'self' https://api.magnolia-finance.com wss:;
frame-ancestors 'none';
form-action 'self';
base-uri 'self';
```

## 6. Database Security

### Connection Security

| Setting | Value |
|---------|-------|
| SSL Mode | verify-full |
| SSL Cert Required | Yes |
| Connection Timeout | 30 seconds |
| Idle Timeout | 10 minutes |
| Max Connections | 100 |

### Access Control

| Principle | Implementation |
|-----------|---------------|
| Least Privilege | Database users have minimum required permissions |
| Separation of Duties | Different users for different application functions |
| Audit Logging | All database operations logged |
| Encryption | All data encrypted at rest |

## 7. Audit Logging Configuration

### Logged Events

| Category | Events |
|----------|--------|
| Authentication | Login, logout, password change, MFA events |
| Authorization | Permission changes, role assignments |
| Data Access | Read/write to sensitive tables |
| Administrative | Configuration changes, user management |
| System | Errors, warnings, performance alerts |

### Log Format

```json
{
  "timestamp": "2026-01-27T10:00:00Z",
  "eventId": "uuid",
  "eventType": "AUTH_LOGIN_SUCCESS",
  "userId": "uuid",
  "userIp": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "resource": "/api/v1/auth/login",
  "action": "CREATE",
  "result": "SUCCESS",
  "details": {},
  "correlationId": "uuid",
  "hash": "sha256-hash"
}
```

## 8. Security Monitoring

### Alert Thresholds

| Alert Type | Threshold | Severity |
|------------|-----------|----------|
| Failed Logins | 10/minute | Warning |
| Failed Logins | 50/minute | Critical |
| API Errors | 5% of requests | Warning |
| API Errors | 20% of requests | Critical |
| Unusual Access | Outside business hours | Info |
| Data Export | > 1000 records | Warning |

### Incident Response Levels

| Level | Description | Response Time |
|-------|-------------|---------------|
| P1 - Critical | Data breach, system compromise | 15 minutes |
| P2 - High | Unauthorized access attempt | 1 hour |
| P3 - Medium | Policy violation | 4 hours |
| P4 - Low | Suspicious activity | 24 hours |

## 9. Compliance Controls

### SOX Controls

| Control | Description |
|---------|-------------|
| AC-001 | All financial transactions require dual approval |
| AC-002 | Audit trail maintained for all data modifications |
| AC-003 | Quarterly access reviews conducted |
| AC-004 | Segregation of duties enforced |

### PCI-DSS Controls

| Requirement | Implementation |
|-------------|----------------|
| 3.1 | Keep cardholder data storage to minimum |
| 3.2 | Do not store sensitive authentication data |
| 4.1 | Strong cryptography for transmission |
| 7.1 | Restrict access to cardholder data |
| 10.1 | Track and monitor access |

### GDPR Controls

| Right | Implementation |
|-------|----------------|
| Access | User data export API |
| Rectification | Edit profile functionality |
| Erasure | Account deletion with 30-day grace period |
| Portability | JSON export of all user data |
| Consent | Granular consent management |

## 10. Vulnerability Management

### Scanning Schedule

| Scan Type | Frequency | Target |
|-----------|-----------|--------|
| Dependency Scan | Daily | npm audit |
| SAST | Per commit | GitHub Actions |
| DAST | Weekly | Automated scan |
| Penetration Test | Annually | External vendor |
| Code Review | Per PR | Automated + manual |

### Vulnerability Severity

| Severity | Response Time | CVSS Range |
|----------|---------------|------------|
| Critical | 24 hours | 9.0-10.0 |
| High | 7 days | 7.0-8.9 |
| Medium | 30 days | 4.0-6.9 |
| Low | 90 days | 0.1-3.9 |

## 11. Security Contacts

| Role | Contact |
|------|---------|
| Security Team | security@magnolia-finance.com |
| Privacy Officer | privacy@magnolia-finance.com |
| Security Incident | security-incident@magnolia-finance.com |
| Bug Bounty | See HackerOne program |

## 12. References

- [OWASP Top 10](https://owasp.org/Top10/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [CIS Controls](https://www.cisecurity.org/controls)
- [PCI DSS 4.0](https://www.pcisecuritystandards.org/)
