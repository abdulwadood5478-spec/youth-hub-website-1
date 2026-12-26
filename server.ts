import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type UserRole = 'user' | 'admin';

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  province: string;
  cnicLast4: string;
  role: UserRole;
  status: 'active' | 'suspended';
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

type ApplicationStatus =
  | 'Submitted'
  | 'Bank Verification'
  | 'eCIB Check'
  | 'Field Appraisal'
  | 'Approved'
  | 'Disbursed'
  | 'Needs Info';

interface ApplicationTimelineEvent {
  status: ApplicationStatus;
  note: string;
  updatedAt: string;
}

interface StoredApplication {
  id: string;
  trackingId: string;
  ownerUserId?: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  province: string;
  city: string;
  category: string;
  schemeTitle: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  requestedAmount: number;
  tenureYears: number;
  bankPartner: string;
  status: ApplicationStatus;
  officerNote: string;
  timeline: ApplicationTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

interface SystemSettings {
  applyPortalUrl: string;
  portalLinkLabel: string;
  announcement: string;
  applicationsOpen: boolean;
  helplinePhone: string;
  helplineEmail: string;
  tierRates: {
    tier1Rate: number;
    tier1Max: number;
    tier2Rate: number;
    tier2Max: number;
    tier3Rate: number;
    tier3Max: number;
  };
  updatedAt: string;
}

interface PersistedStore {
  adminPasswordHash: string | null;
  settings: SystemSettings;
  users: StoredUser[];
  applications: StoredApplication[];
}

interface SessionRecord {
  tokenHash: string;
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  isMasterAdmin?: boolean;
  expiresAt: number;
}

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'dyh-store.json');

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const ALLOWED_STATUSES: ApplicationStatus[] = [
  'Submitted',
  'Bank Verification',
  'eCIB Check',
  'Field Appraisal',
  'Approved',
  'Disbursed',
  'Needs Info',
];

const DEFAULT_SETTINGS: SystemSettings = {
  applyPortalUrl: '',
  portalLinkLabel: 'Official Application Portal',
  announcement:
    'Explore 0%–7% financing across retail shops, youth startups, and mechanized agriculture · Compare repayment plans instantly.',
  applicationsOpen: true,
  helplinePhone: '0800-00786',
  helplineEmail: 'helpdesk@dyh-finance.gov.pk',
  tierRates: {
    tier1Rate: 0,
    tier1Max: 500000,
    tier2Rate: 5,
    tier2Max: 1500000,
    tier3Rate: 7,
    tier3Max: 7500000,
  },
  updatedAt: new Date().toISOString(),
};

const SEED_APPLICATIONS: StoredApplication[] = [
  {
    id: 'app-seed-1',
    trackingId: 'DYH-2026-8412',
    applicantName: 'Bilal Ahmed',
    applicantEmail: 'b***@example.pk',
    applicantPhone: '0300-***1244',
    province: 'Punjab',
    city: 'Multan',
    category: 'Green & Solar Agri',
    schemeTitle: 'Solar Tube-Well & Drip Irrigation Finance',
    tier: 'Tier 2',
    requestedAmount: 1200000,
    tenureYears: 5,
    bankPartner: 'ZTBL (Zarai Taraqiati Bank)',
    status: 'Field Appraisal',
    officerNote: 'Site visit for solar pump installation quotation scheduled with regional agricultural officer.',
    timeline: [
      {
        status: 'Submitted',
        note: 'Initial application dossier received and reference ID assigned.',
        updatedAt: '2026-11-12T09:15:00.000Z',
      },
      {
        status: 'Bank Verification',
        note: 'CNIC and land passbook documents verified at Multan branch.',
        updatedAt: '2026-11-16T11:30:00.000Z',
      },
      {
        status: 'eCIB Check',
        note: 'Credit bureau report cleared with no overdue liabilities.',
        updatedAt: '2026-11-19T14:20:00.000Z',
      },
      {
        status: 'Field Appraisal',
        note: 'Site inspection assigned to district agri-finance team.',
        updatedAt: '2026-11-23T10:05:00.000Z',
      },
    ],
    createdAt: '2026-11-12T09:15:00.000Z',
    updatedAt: '2026-11-23T10:05:00.000Z',
  },
  {
    id: 'app-seed-2',
    trackingId: 'DYH-2026-7904',
    applicantName: 'Ayesha Siddiqui',
    applicantEmail: 'a***@example.pk',
    applicantPhone: '0321-***8820',
    province: 'Sindh',
    city: 'Karachi',
    category: 'Women Entrepreneurs',
    schemeTitle: 'Women-Led E-Commerce & Craft Studio Loan',
    tier: 'Tier 1',
    requestedAmount: 450000,
    tenureYears: 3,
    bankPartner: 'Bank Alfalah',
    status: 'Approved',
    officerNote: 'Approved under the 25% reserved women entrepreneurship quota at 0% markup.',
    timeline: [
      {
        status: 'Submitted',
        note: 'Application submitted with 1-page e-commerce business plan.',
        updatedAt: '2026-10-28T08:45:00.000Z',
      },
      {
        status: 'Bank Verification',
        note: 'Identity and utility bill address verification complete.',
        updatedAt: '2026-11-02T12:10:00.000Z',
      },
      {
        status: 'eCIB Check',
        note: 'Clean eCIB report confirmed.',
        updatedAt: '2026-11-05T15:00:00.000Z',
      },
      {
        status: 'Approved',
        note: 'Final sanction letter issued; proceed to branch for disbursement agreement.',
        updatedAt: '2026-11-11T16:40:00.000Z',
      },
    ],
    createdAt: '2026-10-28T08:45:00.000Z',
    updatedAt: '2026-11-11T16:40:00.000Z',
  },
  {
    id: 'app-seed-3',
    trackingId: 'DYH-2026-6351',
    applicantName: 'Usman Khan',
    applicantEmail: 'u***@example.pk',
    applicantPhone: '0333-***4410',
    province: 'Khyber Pakhtunkhwa',
    city: 'Peshawar',
    category: 'IT & Freelancing',
    schemeTitle: 'Digital Agency & Freelancing Equipment Loan',
    tier: 'Tier 2',
    requestedAmount: 950000,
    tenureYears: 4,
    bankPartner: 'Bank of Khyber',
    status: 'eCIB Check',
    officerNote: 'Bank remittance history verified; awaiting eCIB report response.',
    timeline: [
      {
        status: 'Submitted',
        note: 'Received with IT diploma and workstation vendor quotation.',
        updatedAt: '2026-11-18T10:00:00.000Z',
      },
      {
        status: 'Bank Verification',
        note: 'Documents verified at Peshawar University Road branch.',
        updatedAt: '2026-11-21T13:15:00.000Z',
      },
      {
        status: 'eCIB Check',
        note: 'Queued for State Bank eCIB clearance.',
        updatedAt: '2026-11-24T09:50:00.000Z',
      },
    ],
    createdAt: '2026-11-18T10:00:00.000Z',
    updatedAt: '2026-11-24T09:50:00.000Z',
  },
];

function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(plain: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(plain, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function ensureStore(): PersistedStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: PersistedStore = {
        adminPasswordHash: null,
        settings: DEFAULT_SETTINGS,
        users: [],
        applications: SEED_APPLICATIONS,
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), { mode: 0o600 });
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        tierRates: {
          ...DEFAULT_SETTINGS.tierRates,
          ...(parsed.settings?.tierRates ?? {}),
        },
      },
      users: Array.isArray(parsed.users) ? parsed.users : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : SEED_APPLICATIONS,
    };
  } catch {
    return {
      adminPasswordHash: null,
      settings: DEFAULT_SETTINGS,
      users: [],
      applications: SEED_APPLICATIONS,
    };
  }
}

let store: PersistedStore = ensureStore();

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { mode: 0o600 });
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store:', err instanceof Error ? err.message : err);
  }
}

const sessions = new Map<string, SessionRecord>();
const rateBuckets = new Map<string, number[]>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    rateBuckets.set(key, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  return false;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, s] of sessions.entries()) {
    if (s.expiresAt <= now) sessions.delete(k);
  }
  for (const [k, hits] of rateBuckets.entries()) {
    const active = hits.filter((ts) => now - ts < 15 * 60 * 1000);
    if (active.length === 0) rateBuckets.delete(k);
    else rateBuckets.set(k, active);
  }
}, 5 * 60 * 1000).unref();

function issueSession(user: {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  isMasterAdmin?: boolean;
}): { token: string; expiresAt: string } {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256Hex(token);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  sessions.set(tokenHash, {
    tokenHash,
    userId: user.userId,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isMasterAdmin: user.isMasterAdmin,
    expiresAt,
  });
  return { token, expiresAt: new Date(expiresAt).toISOString() };
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? '').trim();
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || Boolean(store.adminPasswordHash);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return safeEqualStrings(candidate, envPass);
  }
  if (store.adminPasswordHash) {
    return verifySecret(candidate, store.adminPasswordHash);
  }
  return false;
}

function sanitizeUrl(raw: string): { ok: boolean; value: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: '' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, value: '' };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value: '' };
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  return `${local.slice(0, 1)}***@${domain}`;
}

function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 4) return '****';
  return `${clean.slice(0, 4)}-***${clean.slice(-3)}`;
}

function publicUser(u: StoredUser) {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    province: u.province,
    cnicLast4: u.cnicLast4,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt ?? null,
  };
}

interface AuthedRequest extends Request {
  session?: SessionRecord;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function getValidSession(req: Request): SessionRecord | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const tokenHash = sha256Hex(token);
  const sess = sessions.get(tokenHash);
  if (!sess) return null;
  if (sess.expiresAt <= Date.now()) {
    sessions.delete(tokenHash);
    return null;
  }
  if (!sess.isMasterAdmin) {
    const user = store.users.find((u) => u.id === sess.userId);
    if (!user || user.status !== 'active') {
      sessions.delete(tokenHash);
      return null;
    }
    sess.role = user.role;
    sess.fullName = user.fullName;
  }
  return sess;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const sess = getValidSession(req);
  if (!sess) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.session = sess;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const sess = getValidSession(req);
  if (!sess) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  if (sess.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  req.session = sess;
  next();
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/auth/status', (_req, res) => {
    res.json({
      needsAdminSetup: !isAdminConfigured(),
      adminEnvOverride: getEnvAdminPassword().length > 0,
    });
  });

  app.get('/api/settings/public', (_req, res) => {
    res.json(store.settings);
  });

  // First-run admin setup
  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`admin-setup:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please wait and try again.' });
      return;
    }
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Administrator password is already configured.' });
      return;
    }
    const adminName = String(req.body?.fullName ?? 'System Administrator').trim().slice(0, 80);
    const adminEmail = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!isValidEmail(adminEmail)) {
      res.status(400).json({ error: 'Please enter a valid administrator email address.' });
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      res.status(400).json({
        error: 'Admin password must be at least 8 characters and include both letters and numbers.',
      });
      return;
    }

    const passwordHash = hashSecret(password);
    store.adminPasswordHash = passwordHash;

    const existing = store.users.find((u) => u.email === adminEmail);
    let adminUser: StoredUser;
    if (existing) {
      existing.role = 'admin';
      existing.status = 'active';
      existing.passwordHash = passwordHash;
      existing.lastLoginAt = new Date().toISOString();
      adminUser = existing;
    } else {
      adminUser = {
        id: `usr-${crypto.randomBytes(6).toString('hex')}`,
        fullName: adminName || 'System Administrator',
        email: adminEmail,
        phone: '',
        province: 'Islamabad Capital Territory',
        cnicLast4: '',
        role: 'admin',
        status: 'active',
        passwordHash,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      store.users.push(adminUser);
    }
    saveStore();

    const { token, expiresAt } = issueSession({
      userId: adminUser.id,
      email: adminUser.email,
      fullName: adminUser.fullName,
      role: 'admin',
      isMasterAdmin: true,
    });

    res.status(201).json({ token, expiresAt, user: publicUser(adminUser) });
  });

  app.post('/api/auth/register', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`register:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many registration requests. Please try again later.' });
      return;
    }
    const fullName = String(req.body?.fullName ?? '').trim().slice(0, 80);
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const phone = String(req.body?.phone ?? '').trim().slice(0, 24);
    const province = String(req.body?.province ?? 'Punjab').trim().slice(0, 48);
    const cnicRaw = String(req.body?.cnic ?? '').replace(/\D/g, '');
    const password = String(req.body?.password ?? '');

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      res.status(400).json({
        error: 'Password must be at least 8 characters and contain both letters and numbers.',
      });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user: StoredUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      fullName,
      email,
      phone,
      province,
      cnicLast4: cnicRaw.length >= 4 ? cnicRaw.slice(-4) : '',
      role: 'user',
      status: 'active',
      passwordHash: hashSecret(password),
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    store.users.push(user);
    saveStore();

    const { token, expiresAt } = issueSession({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: 'user',
    });

    res.status(201).json({ token, expiresAt, user: publicUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`login:${ip}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = store.users.find((u) => u.email === email);
    if (!user || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (user.status !== 'active') {
      res.status(403).json({ error: 'This account is suspended. Contact the administrator.' });
      return;
    }

    user.lastLoginAt = new Date().toISOString();
    saveStore();

    const { token, expiresAt } = issueSession({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    res.json({ token, expiresAt, user: publicUser(user) });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`admin-login:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many admin sign-in attempts. Please wait 15 minutes.' });
      return;
    }
    if (!isAdminConfigured()) {
      res.status(400).json({
        error: 'Admin password is not configured yet. Please complete first-run setup.',
        needsAdminSetup: true,
      });
      return;
    }
    const password = String(req.body?.password ?? '');
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect administrator password.' });
      return;
    }

    const adminRecord = store.users.find((u) => u.role === 'admin' && u.status === 'active');
    const adminInfo = {
      userId: adminRecord?.id ?? 'master-admin',
      email: adminRecord?.email ?? 'admin@dyh-finance.gov.pk',
      fullName: adminRecord?.fullName ?? 'System Administrator',
      role: 'admin' as UserRole,
      isMasterAdmin: true,
    };

    const { token, expiresAt } = issueSession(adminInfo);
    res.json({
      token,
      expiresAt,
      user: {
        id: adminInfo.userId,
        fullName: adminInfo.fullName,
        email: adminInfo.email,
        phone: adminRecord?.phone ?? '',
        province: adminRecord?.province ?? 'Islamabad Capital Territory',
        cnicLast4: '',
        role: 'admin',
        status: 'active',
        createdAt: adminRecord?.createdAt ?? new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const sess = req.session!;
    const found = store.users.find((u) => u.id === sess.userId);
    if (found) {
      res.json({ user: publicUser(found) });
      return;
    }
    res.json({
      user: {
        id: sess.userId,
        fullName: sess.fullName,
        email: sess.email,
        phone: '',
        province: 'Islamabad Capital Territory',
        cnicLast4: '',
        role: sess.role,
        status: 'active',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(sha256Hex(token));
    }
    res.json({ ok: true });
  });

  app.get('/api/applications/track/:trackingId', (req, res) => {
    const trackingId = String(req.params.trackingId ?? '').trim().toUpperCase();
    if (!/^DYH-\d{4}-\d{4,6}$/.test(trackingId)) {
      res.status(400).json({ error: 'Invalid tracking ID format. Example: DYH-2026-8412' });
      return;
    }
    const appRec = store.applications.find((a) => a.trackingId === trackingId);
    if (!appRec) {
      res.status(404).json({ error: 'No application found with that tracking ID.' });
      return;
    }
    res.json({
      trackingId: appRec.trackingId,
      applicantName: appRec.applicantName,
      applicantEmail: maskEmail(appRec.applicantEmail),
      applicantPhone: maskPhone(appRec.applicantPhone),
      province: appRec.province,
      city: appRec.city,
      category: appRec.category,
      schemeTitle: appRec.schemeTitle,
      tier: appRec.tier,
      requestedAmount: appRec.requestedAmount,
      tenureYears: appRec.tenureYears,
      bankPartner: appRec.bankPartner,
      status: appRec.status,
      officerNote: appRec.officerNote,
      timeline: appRec.timeline,
      createdAt: appRec.createdAt,
      updatedAt: appRec.updatedAt,
    });
  });

  app.get('/api/applications/mine', requireAuth, (req: AuthedRequest, res) => {
    const sess = req.session!;
    const mine = store.applications.filter(
      (a) => a.ownerUserId === sess.userId || a.applicantEmail.toLowerCase() === sess.email.toLowerCase()
    );
    res.json({ applications: mine });
  });

  app.post('/api/applications', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`submit-app:${ip}`, 12, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please try again later.' });
      return;
    }
    if (!store.settings.applicationsOpen) {
      res.status(403).json({ error: 'Applications are temporarily paused by the administrator.' });
      return;
    }
    const sess = getValidSession(req);
    const applicantName = String(req.body?.applicantName ?? sess?.fullName ?? '').trim().slice(0, 80);
    const applicantEmail = String(req.body?.applicantEmail ?? sess?.email ?? '').trim().toLowerCase();
    const applicantPhone = String(req.body?.applicantPhone ?? '').trim().slice(0, 24);
    const province = String(req.body?.province ?? 'Punjab').trim().slice(0, 48);
    const city = String(req.body?.city ?? '').trim().slice(0, 60);
    const category = String(req.body?.category ?? 'Youth Startups').trim().slice(0, 60);
    const schemeTitle = String(req.body?.schemeTitle ?? 'Youth Business Finance Loan').trim().slice(0, 120);
    const bankPartner = String(req.body?.bankPartner ?? 'National Bank of Pakistan (NBP)').trim().slice(0, 80);
    const requestedAmount = Number(req.body?.requestedAmount ?? 500000);
    const tenureYears = Number(req.body?.tenureYears ?? 5);

    if (applicantName.length < 2) {
      res.status(400).json({ error: 'Applicant full name is required.' });
      return;
    }
    if (!isValidEmail(applicantEmail)) {
      res.status(400).json({ error: 'A valid applicant email is required.' });
      return;
    }
    if (city.length < 2) {
      res.status(400).json({ error: 'Please specify your city or district.' });
      return;
    }
    if (!Number.isFinite(requestedAmount) || requestedAmount < 50000 || requestedAmount > 7500000) {
      res.status(400).json({ error: 'Requested amount must be between PKR 50,000 and PKR 7,500,000.' });
      return;
    }
    if (!Number.isFinite(tenureYears) || tenureYears < 1 || tenureYears > 8) {
      res.status(400).json({ error: 'Loan tenure must be between 1 and 8 years.' });
      return;
    }

    const tier: 'Tier 1' | 'Tier 2' | 'Tier 3' =
      requestedAmount <= store.settings.tierRates.tier1Max
        ? 'Tier 1'
        : requestedAmount <= store.settings.tierRates.tier2Max
        ? 'Tier 2'
        : 'Tier 3';

    let trackingId = `DYH-2026-${crypto.randomInt(1000, 9999)}`;
    while (store.applications.some((a) => a.trackingId === trackingId)) {
      trackingId = `DYH-2026-${crypto.randomInt(10000, 99999)}`;
    }

    const now = new Date().toISOString();
    const record: StoredApplication = {
      id: `app-${crypto.randomBytes(6).toString('hex')}`,
      trackingId,
      ownerUserId: sess?.userId,
      applicantName,
      applicantEmail,
      applicantPhone,
      province,
      city,
      category,
      schemeTitle,
      tier,
      requestedAmount: Math.round(requestedAmount),
      tenureYears: Math.round(tenureYears),
      bankPartner,
      status: 'Submitted',
      officerNote: 'Pre-qualification dossier received. Proceed to submit final documents on the official Apply Now portal.',
      timeline: [
        {
          status: 'Submitted',
          note: 'Tracking reference issued via the portal.',
          updatedAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    store.applications.unshift(record);
    saveStore();

    res.status(201).json({ application: record });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const rawUrl = String(req.body?.applyPortalUrl ?? '');
    const checkedUrl = sanitizeUrl(rawUrl);
    if (!checkedUrl.ok) {
      res.status(400).json({
        error: 'Portal URL must start with https:// or http:// (or remain blank until ready).',
      });
      return;
    }

    const portalLinkLabel = String(req.body?.portalLinkLabel ?? store.settings.portalLinkLabel)
      .trim()
      .slice(0, 80);
    const announcement = String(req.body?.announcement ?? store.settings.announcement)
      .trim()
      .slice(0, 320);
    const helplinePhone = String(req.body?.helplinePhone ?? store.settings.helplinePhone)
      .trim()
      .slice(0, 32);
    const helplineEmail = String(req.body?.helplineEmail ?? store.settings.helplineEmail)
      .trim()
      .slice(0, 120);
    const applicationsOpen =
      typeof req.body?.applicationsOpen === 'boolean'
        ? req.body.applicationsOpen
        : store.settings.applicationsOpen;

    const incomingRates = req.body?.tierRates ?? {};
    const clampRate = (v: unknown, fallback: number) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 && n <= 25 ? Math.round(n * 100) / 100 : fallback;
    };

    store.settings = {
      applyPortalUrl: checkedUrl.value,
      portalLinkLabel: portalLinkLabel || 'Official Application Portal',
      announcement,
      applicationsOpen,
      helplinePhone,
      helplineEmail,
      tierRates: {
        tier1Rate: clampRate(incomingRates.tier1Rate, store.settings.tierRates.tier1Rate),
        tier1Max: 500000,
        tier2Rate: clampRate(incomingRates.tier2Rate, store.settings.tierRates.tier2Rate),
        tier2Max: 1500000,
        tier3Rate: clampRate(incomingRates.tier3Rate, store.settings.tierRates.tier3Rate),
        tier3Max: 7500000,
      },
      updatedAt: new Date().toISOString(),
    };
    saveStore();
    res.json({ settings: store.settings });
  });

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    res.json({ users: store.users.map(publicUser) });
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req: AuthedRequest, res) => {
    const targetId = String(req.params.id ?? '');
    const user = store.users.find((u) => u.id === targetId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const nextRole = req.body?.role;
    const nextStatus = req.body?.status;

    if (nextRole !== undefined) {
      if (nextRole !== 'user' && nextRole !== 'admin') {
        res.status(400).json({ error: 'Role must be user or admin.' });
        return;
      }
      if (user.id === req.session!.userId && nextRole !== 'admin' && !req.session!.isMasterAdmin) {
        res.status(400).json({ error: 'You cannot remove your own administrator role.' });
        return;
      }
      user.role = nextRole;
    }

    if (nextStatus !== undefined) {
      if (nextStatus !== 'active' && nextStatus !== 'suspended') {
        res.status(400).json({ error: 'Status must be active or suspended.' });
        return;
      }
      if (user.id === req.session!.userId && nextStatus === 'suspended' && !req.session!.isMasterAdmin) {
        res.status(400).json({ error: 'You cannot suspend your own account.' });
        return;
      }
      user.status = nextStatus;
      if (nextStatus === 'suspended') {
        for (const [k, s] of sessions.entries()) {
          if (s.userId === user.id) sessions.delete(k);
        }
      }
    }

    saveStore();
    res.json({ user: publicUser(user) });
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req: AuthedRequest, res) => {
    const targetId = String(req.params.id ?? '');
    const idx = store.users.findIndex((u) => u.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const target = store.users[idx];
    if (target.id === req.session!.userId && !req.session!.isMasterAdmin) {
      res.status(400).json({ error: 'You cannot delete your own active session account.' });
      return;
    }
    if (target.role === 'admin' && getEnvAdminPassword().length === 0) {
      const remainingAdmins = store.users.filter((u) => u.role === 'admin' && u.id !== target.id);
      if (remainingAdmins.length === 0) {
        res.status(400).json({ error: 'Cannot delete the only administrator account.' });
        return;
      }
    }
    store.users.splice(idx, 1);
    for (const [k, s] of sessions.entries()) {
      if (s.userId === target.id) sessions.delete(k);
    }
    saveStore();
    res.json({ ok: true });
  });

  app.get('/api/admin/applications', requireAdmin, (_req, res) => {
    res.json({ applications: store.applications });
  });

  app.patch('/api/admin/applications/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id ?? '');
    const appRec = store.applications.find((a) => a.id === targetId);
    if (!appRec) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    const status = req.body?.status as ApplicationStatus;
    const note = String(req.body?.officerNote ?? '').trim().slice(0, 280);
    if (!ALLOWED_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }
    const now = new Date().toISOString();
    appRec.status = status;
    if (note) appRec.officerNote = note;
    appRec.updatedAt = now;
    appRec.timeline.push({
      status,
      note: note || `Application status updated to ${status}.`,
      updatedAt: now,
    });
    saveStore();
    res.json({ application: appRec });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvAdminPassword().length > 0) {
      res.status(400).json({
        error:
          'ADMIN_PASSWORD is set via environment secrets. Update it in Settings -> Secrets to change the master password.',
      });
      return;
    }
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');
    if (!verifyAdminPassword(currentPassword)) {
      res.status(401).json({ error: 'Current admin password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      res.status(400).json({
        error: 'New admin password must be at least 8 characters and include letters and numbers.',
      });
      return;
    }
    store.adminPasswordHash = hashSecret(newPassword);
    const adminRec = store.users.find((u) => u.role === 'admin');
    if (adminRec) {
      adminRec.passwordHash = store.adminPasswordHash;
    }
    saveStore();
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { maxAge: '1h', index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Portal server running on http://localhost:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
