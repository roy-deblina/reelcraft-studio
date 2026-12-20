import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const COOKIE_NAME = 'reelcraft_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * Lightweight `.env` loader so local dev works without extra dependencies.
 * Existing process.env values always take precedence.
 */
export function loadLocalEnvFile(cwd = process.cwd()) {
  const envPath = path.join(cwd, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function timingSafeEqualString(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function resolveUsers() {
  const users = [];

  // Optional multi-user JSON array:
  // APP_USERS=[{"username":"founder@studio.io","password":"secret","displayName":"Deblina","role":"admin"}]
  if (process.env.APP_USERS) {
    try {
      const parsed = JSON.parse(process.env.APP_USERS);
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (entry && entry.username && entry.password) {
            users.push({
              username: String(entry.username).trim(),
              password: String(entry.password),
              displayName: String(entry.displayName || entry.username).trim(),
              role: String(entry.role || 'creator'),
            });
          }
        }
      }
    } catch (err) {
      console.warn('[ReelCraft Auth] Failed to parse APP_USERS JSON:', err.message);
    }
  }

  // Primary single-user credentials
  if (process.env.APP_USERNAME && process.env.APP_PASSWORD) {
    users.push({
      username: process.env.APP_USERNAME.trim(),
      password: process.env.APP_PASSWORD,
      displayName: process.env.APP_DISPLAY_NAME?.trim() || process.env.APP_USERNAME.trim(),
      role: 'admin',
    });
  }

  // Helpful non-production default when no .env is configured yet
  const isProd = process.env.NODE_ENV === 'production';
  const usingDevFallback = users.length === 0 && !isProd;
  if (usingDevFallback) {
    users.push({
      username: 'admin',
      password: 'reelcraft',
      displayName: 'Studio Creator',
      role: 'admin',
    });
  }

  return { users, usingDevFallback };
}

let cachedSecret = null;

function getSessionSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  if (!cachedSecret) {
    cachedSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedSecret;
}

function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  if (!timingSafeEqualString(sig, expected)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function sendJson(res, statusCode, body, extraHeaders = {}) {
  const json = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(json);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function buildCookieHeader(value, maxAgeSeconds) {
  const secure = process.env.COOKIE_SECURE === 'true' ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

/**
 * Modular HTTP auth handler mounted in both Vite dev server and the Docker production server.
 * Returns true if the request was handled by `/api/auth/*`, false otherwise.
 */
export async function handleAuthRequest(req, res) {
  const url = (req.url || '').split('?')[0];
  if (!url.startsWith('/api/auth/')) {
    return false;
  }

  const { users, usingDevFallback } = resolveUsers();

  if (req.method === 'GET' && url === '/api/auth/me') {
    const cookies = parseCookies(req.headers.cookie);
    const session = verifyToken(cookies[COOKIE_NAME]);

    if (!session) {
      sendJson(res, 200, {
        authenticated: false,
        user: null,
        devFallbackActive: usingDevFallback,
        authConfigured: users.length > 0,
      });
      return true;
    }

    sendJson(res, 200, {
      authenticated: true,
      user: {
        username: session.username,
        displayName: session.displayName,
        role: session.role,
      },
      devFallbackActive: usingDevFallback,
      authConfigured: users.length > 0,
    });
    return true;
  }

  if (req.method === 'POST' && url === '/api/auth/login') {
    if (users.length === 0) {
      sendJson(res, 503, {
        error:
          'Authentication is not configured. Set APP_USERNAME and APP_PASSWORD (or APP_USERS) in your environment.',
      });
      return true;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
      return true;
    }

    const submittedUser = String(body.username || '').trim().toLowerCase();
    const submittedPass = String(body.password || '');

    const matched = users.find(
      (u) =>
        u.username.toLowerCase() === submittedUser &&
        timingSafeEqualString(u.password, submittedPass),
    );

    if (!matched) {
      sendJson(res, 401, { error: 'Invalid username or password.' });
      return true;
    }

    const token = signToken({
      username: matched.username,
      displayName: matched.displayName,
      role: matched.role,
      exp: Date.now() + SESSION_TTL_SECONDS * 1000,
    });

    sendJson(
      res,
      200,
      {
        authenticated: true,
        user: {
          username: matched.username,
          displayName: matched.displayName,
          role: matched.role,
        },
      },
      {
        'Set-Cookie': buildCookieHeader(token, SESSION_TTL_SECONDS),
      },
    );
    return true;
  }

  if (req.method === 'POST' && url === '/api/auth/logout') {
    sendJson(
      res,
      200,
      { authenticated: false, ok: true },
      {
        'Set-Cookie': buildCookieHeader('', 0),
      },
    );
    return true;
  }

  sendJson(res, 404, { error: 'Auth endpoint not found' });
  return true;
}
