import crypto from 'node:crypto';

const AUTH_SECRET = process.env.AUTH_SECRET || 'dev-only-local-auth-secret-change-me';
const COOKIE_NAME = 'bp_demo_session';
const OTP_TTL_MS = (Number(process.env.AUTH_OTP_TTL_SECONDS) || 300) * 1000;

const otpStore = new Map();
const userStore = new Map();

function signPayload(payloadB64) {
  return crypto.createHmac('sha256', AUTH_SECRET).update(payloadB64).digest('base64url');
}

export function createSessionToken(user) {
  const payload = {
    email: user.email,
    name: user.name,
    initials: user.initials,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = signPayload(b64);
  return `${b64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [b64, sig] = token.split('.');
  const expected = signPayload(b64);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function attachSession(req, _res, next) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  req.user = verifySessionToken(token);
  next();
}

export function setSessionCookie(res, user) {
  const token = createSessionToken(user);
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}`,
  );
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

export function requireAuth(req, res, next) {
  if (process.env.AUTH_REQUIRE_FOR_MEMBER_FEATURES === 'false') {
    req.user = req.user || { email: 'demo@example.local', name: 'Demo Member', initials: 'DM' };
    return next();
  }
  if (!req.user) {
    return res.status(401).json({ ok: false, error: 'Not signed in.' });
  }
  return next();
}

export function makeInitials(name = '', email = '') {
  const clean = name.trim() || email.split('@')[0] || 'Member';
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export function issueOtp(email, name = '') {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(email.toLowerCase(), {
    code,
    name: name.trim(),
    expiresAt: Date.now() + OTP_TTL_MS,
  });
  return code;
}

export function verifyOtp(email, code) {
  const key = email.toLowerCase();
  const entry = otpStore.get(key);
  if (!entry || entry.expiresAt < Date.now() || entry.code !== String(code).trim()) {
    return null;
  }
  otpStore.delete(key);
  return upsertUser(key, entry.name);
}

export function upsertUser(email, name = '') {
  const key = email.toLowerCase();
  const existing = userStore.get(key);
  const resolvedName = name.trim() || existing?.name || key.split('@')[0];
  const user = {
    email: key,
    name: resolvedName,
    initials: makeInitials(resolvedName, key),
    trialDaysLeft: 5,
    watchlists: existing?.watchlists || [
      { id: 'wl-default', name: 'My Watchlist', isins: ['INE168P01015', 'INE947Q01028'] },
    ],
    notes: existing?.notes || {},
    savedScreens: existing?.savedScreens || [
      {
        id: 'usr-tight-leaders',
        name: 'Tight RS 90+ Leaders',
        description: 'RS >= 90, above 50 & 200 DMA, tight base <= 15%',
        filters: { minRs: 90, minMcap: 300, minTurnover: 1, maxDepth: 15, stages: ['forming', 'fresh'] },
      },
    ],
    chartPrefs: existing?.chartPrefs || {
      showMa50: true,
      showMa200: true,
      showEma21: false,
      showRs: false,
      showBases: true,
      showAnn: false,
    },
  };
  userStore.set(key, user);
  return user;
}

export function getUserRecord(email) {
  if (!email) return null;
  return userStore.get(email.toLowerCase()) || upsertUser(email);
}
