import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ApplicationStatus,
  AuthUser,
  LoanApplication,
  SystemSettings,
} from '../types';
import {
  auth,
  db,
  handleFirestoreError,
  isPermanentAdminEmail,
  OperationType,
} from './firebase';

export const DEFAULT_PORTAL_SETTINGS: SystemSettings = {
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
  updatedAt: '',
};

export function isFirebaseAdminEmail(email?: string | null, verified?: boolean): boolean {
  return Boolean(verified && isPermanentAdminEmail(email));
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 'Hidden';
  return `${local.slice(0, 1)}***@${domain}`;
}

function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 4) return 'Hidden';
  return `${clean.slice(0, 4)}-***${clean.slice(-3)}`;
}

// --- Settings ---
export async function fetchPublicSettingsFromFirestore(): Promise<SystemSettings | null> {
  const path = 'settings/public';
  try {
    const snap = await getDoc(doc(db, 'settings', 'public'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      applyPortalUrl: String(d.applyPortalUrl ?? ''),
      portalLinkLabel: String(d.portalLinkLabel ?? DEFAULT_PORTAL_SETTINGS.portalLinkLabel),
      announcement: String(d.announcement ?? DEFAULT_PORTAL_SETTINGS.announcement),
      applicationsOpen: Boolean(d.applicationsOpen ?? true),
      helplinePhone: String(d.helplinePhone ?? DEFAULT_PORTAL_SETTINGS.helplinePhone),
      helplineEmail: String(d.helplineEmail ?? DEFAULT_PORTAL_SETTINGS.helplineEmail),
      tierRates: {
        tier1Rate: Number(d.tierRates?.tier1Rate ?? 0),
        tier1Max: Number(d.tierRates?.tier1Max ?? 500000),
        tier2Rate: Number(d.tierRates?.tier2Rate ?? 5),
        tier2Max: Number(d.tierRates?.tier2Max ?? 1500000),
        tier3Rate: Number(d.tierRates?.tier3Rate ?? 7),
        tier3Max: Number(d.tierRates?.tier3Max ?? 7500000),
      },
      updatedAt: toIsoString(d.updatedAt),
    };
  } catch (err) {
    // Public fallback gracefully uses defaults when offline or unseeded
    console.warn('Unable to fetch settings/public:', err instanceof Error ? err.message : err);
    return null;
  }
}

export async function saveSettingsToFirestore(next: SystemSettings): Promise<SystemSettings> {
  const path = 'settings/public';
  try {
    const payload = {
      applyPortalUrl: next.applyPortalUrl.trim().slice(0, 500),
      portalLinkLabel: next.portalLinkLabel.trim().slice(0, 80) || 'Official Application Portal',
      announcement: next.announcement.trim().slice(0, 320),
      applicationsOpen: Boolean(next.applicationsOpen),
      helplinePhone: next.helplinePhone.trim().slice(0, 32),
      helplineEmail: next.helplineEmail.trim().slice(0, 120),
      tierRates: {
        tier1Rate: Math.max(0, Math.min(25, Number(next.tierRates.tier1Rate) || 0)),
        tier1Max: 500000,
        tier2Rate: Math.max(0, Math.min(25, Number(next.tierRates.tier2Rate) || 0)),
        tier2Max: 1500000,
        tier3Rate: Math.max(0, Math.min(25, Number(next.tierRates.tier3Rate) || 0)),
        tier3Max: 7500000,
      },
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'settings', 'public'), payload);
    return { ...next, ...payload, updatedAt: new Date().toISOString() };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// --- User Profile Sync on Google Sign-In ---
export async function syncSignedInUserProfile(
  uid: string,
  displayName: string,
  email: string,
  emailVerified: boolean
): Promise<AuthUser> {
  const userPath = `users/${uid}`;
  const contactPath = `users/${uid}/private/contact`;
  const adminByEmail = isFirebaseAdminEmail(email, emailVerified);

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const fullName = (displayName || email.split('@')[0] || 'Applicant').trim().slice(0, 80);
      const batch = writeBatch(db);
      batch.set(userRef, {
        uid,
        fullName,
        province: 'Punjab',
        role: 'user',
        status: 'active',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'private', 'contact'), {
        uid,
        email: email.slice(0, 160),
        phone: '',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return {
        id: uid,
        fullName,
        email,
        phone: '',
        province: 'Punjab',
        cnicLast4: '',
        role: adminByEmail ? 'admin' : 'user',
        status: 'active',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
    }

    const d = snap.data();
    try {
      await updateDoc(userRef, { lastLoginAt: serverTimestamp() });
    } catch {
      // Do not block verified sign-in on non-critical lastLoginAt timestamp refresh
    }
    let phone = '';
    try {
      const cSnap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
      if (cSnap.exists()) phone = String(cSnap.data().phone ?? '');
    } catch {
      // Ignore if private contact doc missing
    }
    const role: 'admin' | 'partner' | 'user' = adminByEmail
      ? 'admin'
      : d.role === 'partner'
      ? 'partner'
      : 'user';

    return {
      id: uid,
      fullName: String(d.fullName ?? displayName ?? 'Applicant'),
      email,
      phone,
      province: String(d.province ?? 'Punjab'),
      cnicLast4: '',
      role,
      status: adminByEmail ? 'active' : d.status === 'suspended' ? 'suspended' : 'active',
      createdAt: toIsoString(d.createdAt),
      lastLoginAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${userPath} (${contactPath})`);
  }
}

export async function listUsersForAdmin(): Promise<AuthUser[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    const results: AuthUser[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      let email = '';
      let phone = '';
      try {
        const contactSnap = await getDoc(doc(db, 'users', d.id, 'private', 'contact'));
        if (contactSnap.exists()) {
          email = String(contactSnap.data().email ?? '');
          phone = String(contactSnap.data().phone ?? '');
        }
      } catch {
        // Skip private contact if unreadable
      }
      const mappedRole: 'user' | 'partner' | 'admin' = isPermanentAdminEmail(email)
        ? 'admin'
        : data.role === 'partner'
        ? 'partner'
        : 'user';
      results.push({
        id: d.id,
        fullName: String(data.fullName ?? 'Applicant'),
        email: email || 'Protected',
        phone,
        province: String(data.province ?? ''),
        cnicLast4: '',
        role: mappedRole,
        status: isPermanentAdminEmail(email)
          ? 'active'
          : data.status === 'suspended'
          ? 'suspended'
          : 'active',
        createdAt: toIsoString(data.createdAt),
        lastLoginAt: data.lastLoginAt ? toIsoString(data.lastLoginAt) : null,
      });
    }
    return results;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateUserByAdmin(
  uid: string,
  patch: { role?: 'user' | 'partner'; status?: 'active' | 'suspended' },
  targetEmail?: string
): Promise<void> {
  if (isPermanentAdminEmail(targetEmail)) {
    throw new Error('Permanent administrators cannot be modified, demoted, or suspended.');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...(patch.role ? { role: patch.role } : {}),
      ...(patch.status ? { status: patch.status } : {}),
      lastLoginAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteUserByAdmin(uid: string, targetEmail?: string): Promise<void> {
  if (isPermanentAdminEmail(targetEmail)) {
    throw new Error('Permanent administrators cannot be removed.');
  }
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'private', 'contact'));
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- Applications (Shared Central Firestore Database) ---
function mapApplicationDoc(
  id: string,
  data: Record<string, unknown>,
  contact?: { email?: string; phone?: string }
): LoanApplication {
  const rawTimeline = Array.isArray(data.timeline) ? data.timeline : [];
  return {
    id,
    trackingId: String(data.trackingId ?? id),
    ownerUserId: String(data.ownerUid ?? ''),
    applicantName: String(data.applicantName ?? ''),
    applicantEmail: contact?.email ?? 'Verified on file',
    applicantPhone: contact?.phone ?? 'Verified on file',
    province: String(data.province ?? ''),
    city: String(data.city ?? ''),
    category: String(data.category ?? ''),
    schemeTitle: String(data.schemeTitle ?? ''),
    tier:
      data.tier === 'Tier 1' || data.tier === 'Tier 2' || data.tier === 'Tier 3'
        ? data.tier
        : 'Tier 1',
    requestedAmount: Number(data.requestedAmount ?? 0),
    tenureYears: Number(data.tenureYears ?? 1),
    bankPartner: String(data.bankPartner ?? ''),
    status: (String(data.status ?? 'Submitted') as ApplicationStatus),
    officerNote: String(data.officerNote ?? ''),
    timeline: rawTimeline.map((item) => {
      const evt = (item ?? {}) as Record<string, unknown>;
      return {
        status: (String(evt.status ?? 'Submitted') as ApplicationStatus),
        note: String(evt.note ?? ''),
        updatedAt: toIsoString(evt.updatedAt),
      };
    }),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function lookupApplicationById(
  trackingId: string,
  includeFullContact = false
): Promise<LoanApplication | null> {
  const cleanId = trackingId.trim().toUpperCase();
  if (!/^DYH-\d{4}-\d{4,6}$/.test(cleanId)) {
    throw new Error('Invalid tracking ID format. Example: DYH-2026-8412');
  }
  const path = `applications/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'applications', cleanId));
    if (!snap.exists()) return null;
    const data = snap.data();

    let email = 'Protected';
    let phone = 'Protected';
    if (includeFullContact || auth.currentUser?.uid === data.ownerUid) {
      try {
        const contactSnap = await getDoc(
          doc(db, 'applications', cleanId, 'private', 'contact')
        );
        if (contactSnap.exists()) {
          const c = contactSnap.data();
          email = includeFullContact ? String(c.applicantEmail ?? '') : maskEmail(String(c.applicantEmail ?? ''));
          phone = includeFullContact ? String(c.applicantPhone ?? '') : maskPhone(String(c.applicantPhone ?? ''));
        }
      } catch {
        // Leave contact protected
      }
    }

    return mapApplicationDoc(snap.id, data, { email, phone });
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function listMyApplicationsFromFirestore(uid: string): Promise<LoanApplication[]> {
  const path = 'applications';
  try {
    const q = query(
      collection(db, 'applications'),
      where('ownerUid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapApplicationDoc(d.id, d.data()))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function listAllApplicationsForAdmin(): Promise<LoanApplication[]> {
  const path = 'applications';
  try {
    const q = query(
      collection(db, 'applications'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    const apps: LoanApplication[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      let email = '';
      let phone = '';
      try {
        const cSnap = await getDoc(doc(db, 'applications', d.id, 'private', 'contact'));
        if (cSnap.exists()) {
          email = String(cSnap.data().applicantEmail ?? '');
          phone = String(cSnap.data().applicantPhone ?? '');
        }
      } catch {
        // Leave empty if missing
      }
      apps.push(mapApplicationDoc(d.id, data, { email, phone }));
    }
    return apps;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createApplicationInFirestore(input: {
  ownerUid: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  province: string;
  city: string;
  category: string;
  schemeTitle: string;
  requestedAmount: number;
  tenureYears: number;
  bankPartner: string;
  tier1Max: number;
  tier2Max: number;
}): Promise<LoanApplication> {
  const cleanAmount = Math.min(7500000, Math.max(50000, Math.round(input.requestedAmount)));
  const cleanTenure = Math.min(8, Math.max(1, Math.round(input.tenureYears)));
  const tier: 'Tier 1' | 'Tier 2' | 'Tier 3' =
    cleanAmount <= input.tier1Max
      ? 'Tier 1'
      : cleanAmount <= input.tier2Max
      ? 'Tier 2'
      : 'Tier 3';

  const rand = Math.floor(100000 + Math.random() * 899999);
  const trackingId = `DYH-2026-${rand}`;
  const path = `applications/${trackingId}`;
  const nowIso = new Date().toISOString();

  const timelineEvent = {
    status: 'Submitted' as ApplicationStatus,
    note: 'Pre-qualification tracking record saved to the central cloud database.',
    updatedAt: nowIso,
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'applications', trackingId), {
      trackingId,
      ownerUid: input.ownerUid,
      applicantName: input.applicantName.trim().slice(0, 80),
      province: input.province.trim().slice(0, 48),
      city: input.city.trim().slice(0, 60),
      category: input.category.trim().slice(0, 60),
      schemeTitle: input.schemeTitle.trim().slice(0, 120),
      tier,
      requestedAmount: cleanAmount,
      tenureYears: cleanTenure,
      bankPartner: input.bankPartner.trim().slice(0, 80),
      status: 'Submitted',
      officerNote:
        'Pre-qualification dossier received. Proceed to submit final documents on the official Apply Now portal.',
      timeline: [timelineEvent],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'applications', trackingId, 'private', 'contact'), {
      ownerUid: input.ownerUid,
      applicantEmail: input.applicantEmail.trim().slice(0, 160),
      applicantPhone: input.applicantPhone.trim().slice(0, 24),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: trackingId,
      trackingId,
      ownerUserId: input.ownerUid,
      applicantName: input.applicantName.trim().slice(0, 80),
      applicantEmail: input.applicantEmail.trim().slice(0, 160),
      applicantPhone: input.applicantPhone.trim().slice(0, 24),
      province: input.province.trim().slice(0, 48),
      city: input.city.trim().slice(0, 60),
      category: input.category.trim().slice(0, 60),
      schemeTitle: input.schemeTitle.trim().slice(0, 120),
      tier,
      requestedAmount: cleanAmount,
      tenureYears: cleanTenure,
      bankPartner: input.bankPartner.trim().slice(0, 80),
      status: 'Submitted',
      officerNote:
        'Pre-qualification dossier received. Proceed to submit final documents on the official Apply Now portal.',
      timeline: [timelineEvent],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateApplicationStatusByAdmin(
  app: LoanApplication,
  status: ApplicationStatus,
  officerNote: string
): Promise<LoanApplication> {
  const path = `applications/${app.trackingId}`;
  const noteClean = officerNote.trim().slice(0, 280) || `Status updated to ${status}.`;
  const nextTimeline = [
    ...app.timeline.slice(-23),
    {
      status,
      note: noteClean,
      updatedAt: new Date().toISOString(),
    },
  ];
  try {
    await updateDoc(doc(db, 'applications', app.trackingId), {
      status,
      officerNote: noteClean,
      timeline: nextTimeline,
      updatedAt: serverTimestamp(),
    });
    return {
      ...app,
      status,
      officerNote: noteClean,
      timeline: nextTimeline,
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function seedSampleApplicationsByAdmin(adminUid: string): Promise<number> {
  const samples = [
    {
      trackingId: 'DYH-2026-8412',
      applicantName: 'Bilal Ahmed',
      email: 'bilal.sample@dyh-finance.pk',
      phone: '0300-5551244',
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
    },
    {
      trackingId: 'DYH-2026-7904',
      applicantName: 'Ayesha Siddiqui',
      email: 'ayesha.sample@dyh-finance.pk',
      phone: '0321-5558820',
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
    },
    {
      trackingId: 'DYH-2026-6351',
      applicantName: 'Usman Khan',
      email: 'usman.sample@dyh-finance.pk',
      phone: '0333-5554410',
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
    },
  ];

  let added = 0;
  for (const s of samples) {
    const existing = await getDoc(doc(db, 'applications', s.trackingId));
    if (existing.exists()) continue;
    const nowIso = new Date().toISOString();
    const batch = writeBatch(db);
    batch.set(doc(db, 'applications', s.trackingId), {
      trackingId: s.trackingId,
      ownerUid: adminUid,
      applicantName: s.applicantName,
      province: s.province,
      city: s.city,
      category: s.category,
      schemeTitle: s.schemeTitle,
      tier: s.tier,
      requestedAmount: s.requestedAmount,
      tenureYears: s.tenureYears,
      bankPartner: s.bankPartner,
      status: s.status,
      officerNote: s.officerNote,
      timeline: [
        { status: 'Submitted', note: 'Initial application dossier received.', updatedAt: nowIso },
        { status: s.status, note: s.officerNote, updatedAt: nowIso },
      ],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'applications', s.trackingId, 'private', 'contact'), {
      ownerUid: adminUid,
      applicantEmail: s.email,
      applicantPhone: s.phone,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    added += 1;
  }
  return added;
}
