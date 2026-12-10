# PAWS Backend Deployment Security Checklist

## Pre-Production Requirements

- **Persistent Login-Attempt Rate Limiting**:
  - Implement persistent rate limiting / brute-force throttling on `POST /api/auth/login.php` before production deployment (e.g., a MySQL-backed `login_attempts` table tracking failed attempts by IP/account with progressive lockout, and/or reverse-proxy/WAF rate limiting).
  - Do **not** rely on in-memory PHP arrays or per-request counters, as PHP requests are stateless and reset on every request.
- **HTTPS & Secure Cookies**:
  - Serve production traffic exclusively over HTTPS so `is_https_request()` automatically enables the `Secure` flag on `PAWS_SESSID` session cookies.
- **Database Credentials**:
  - Keep `config/database.php` excluded from Git and inject production credentials via environment variables (`PAWS_DB_HOST`, `PAWS_DB_PORT`, `PAWS_DB_NAME`, `PAWS_DB_USER`, `PAWS_DB_PASS`) or a non-committed server config file.
