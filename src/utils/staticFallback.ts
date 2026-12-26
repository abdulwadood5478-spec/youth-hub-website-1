import { LoanApplication, SystemSettings } from '../types';

const STATIC_APPS_KEY = 'dyh_static_applications_v1';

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

const SEED_APPS: LoanApplication[] = [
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
    officerNote:
      'Site visit for solar pump installation quotation scheduled with regional agricultural officer.',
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

function loadApps(): LoanApplication[] {
  try {
    const raw = window.localStorage.getItem(STATIC_APPS_KEY);
    if (!raw) return SEED_APPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_APPS;
  } catch {
    return SEED_APPS;
  }
}

function saveApps(apps: LoanApplication[]) {
  try {
    window.localStorage.setItem(STATIC_APPS_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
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

function createStaticError(message: string, status: number): Error {
  const err = new Error(message) as Error & { status?: number };
  err.status = status;
  return err;
}

/**
 * Provides read/tracking fallback strictly when deployed as a static site
 * (e.g., Cloudflare Pages without an attached Express server).
 * Contains zero credentials or bypasses for admin authentication.
 */
export function handleStaticFallback<T>(path: string, options: RequestInit = {}): T {
  const method = (options.method ?? 'GET').toUpperCase();

  if (path === '/api/settings/public' && method === 'GET') {
    return DEFAULT_SETTINGS as T;
  }

  if (path === '/api/auth/status' && method === 'GET') {
    return { needsAdminSetup: false, adminEnvOverride: false } as T;
  }

  if (path === '/api/applications/mine' && method === 'GET') {
    return { applications: [] } as T;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return { ok: true } as T;
  }

  if (path.startsWith('/api/applications/track/') && method === 'GET') {
    const rawId = decodeURIComponent(path.replace('/api/applications/track/', ''))
      .trim()
      .toUpperCase();
    if (!/^DYH-\d{4}-\d{4,6}$/.test(rawId)) {
      throw createStaticError('Invalid tracking ID format. Example: DYH-2026-8412', 400);
    }
    const found = loadApps().find((a) => a.trackingId === rawId);
    if (!found) {
      throw createStaticError('No application found with that tracking ID.', 404);
    }
    return {
      ...found,
      applicantEmail: maskEmail(found.applicantEmail),
      applicantPhone: maskPhone(found.applicantPhone),
    } as T;
  }

  if (path === '/api/applications' && method === 'POST') {
    const body = typeof options.body === 'string' ? JSON.parse(options.body) : {};
    const requestedAmount = Number(body.requestedAmount ?? 500000);
    const tenureYears = Number(body.tenureYears ?? 5);
    const applicantName = String(body.applicantName ?? '').trim();
    const applicantEmail = String(body.applicantEmail ?? '').trim();
    const city = String(body.city ?? '').trim();

    if (applicantName.length < 2) {
      throw createStaticError('Applicant full name is required.', 400);
    }
    if (!applicantEmail.includes('@')) {
      throw createStaticError('A valid applicant email is required.', 400);
    }
    if (city.length < 2) {
      throw createStaticError('Please specify your city or district.', 400);
    }

    const apps = loadApps();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const now = new Date().toISOString();
    const record: LoanApplication = {
      id: `app-local-${Date.now()}`,
      trackingId: `DYH-2026-${rand}`,
      applicantName,
      applicantEmail,
      applicantPhone: String(body.applicantPhone ?? '').trim(),
      province: String(body.province ?? 'Punjab'),
      city,
      category: String(body.category ?? 'Youth Startups'),
      schemeTitle: String(body.schemeTitle ?? 'Youth Business Finance Loan'),
      tier:
        requestedAmount <= DEFAULT_SETTINGS.tierRates.tier1Max
          ? 'Tier 1'
          : requestedAmount <= DEFAULT_SETTINGS.tierRates.tier2Max
          ? 'Tier 2'
          : 'Tier 3',
      requestedAmount: Math.round(requestedAmount),
      tenureYears: Math.round(tenureYears),
      bankPartner: String(body.bankPartner ?? 'National Bank of Pakistan (NBP)'),
      status: 'Submitted',
      officerNote:
        'Saved locally in browser preview mode. Connect a backend API to sync tracking records centrally.',
      timeline: [
        {
          status: 'Submitted',
          note: 'Tracking reference issued in browser storage.',
          updatedAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    saveApps([record, ...apps]);
    return { application: record } as T;
  }

  throw createStaticError(
    'This feature requires a connected backend server (set VITE_API_BASE_URL when deploying statically on Cloudflare Pages).',
    503
  );
}
