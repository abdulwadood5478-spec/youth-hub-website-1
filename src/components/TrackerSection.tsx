import { useEffect, useState } from 'react';
import { Search, CheckCircle2, Clock, PlusCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { ApplicationStatus, AuthUser, LanguageMode, LoanApplication, SystemSettings } from '../types';
import { CATEGORIES, PARTICIPATING_BANKS, PROVINCES } from '../data/schemes';
import {
  createApplicationInFirestore,
  listAllApplicationsForAdmin,
  listMyApplicationsFromFirestore,
  lookupApplicationById,
} from '../lib/firestoreStore';
import { formatPkr } from '../utils/finance';

export interface TrackingDraft {
  schemeTitle: string;
  category: string;
  requestedAmount: number;
  tenureYears: number;
}

interface TrackerSectionProps {
  lang: LanguageMode;
  user: AuthUser | null;
  draft: TrackingDraft | null;
  onClearDraft: () => void;
  applicationsOpen: boolean;
  tierRates: SystemSettings['tierRates'];
  onRequireSignIn: () => void;
}

const ORDERED_MILESTONES: ApplicationStatus[] = [
  'Submitted',
  'Bank Verification',
  'eCIB Check',
  'Field Appraisal',
  'Approved',
  'Disbursed',
];

const SAMPLE_PREVIEWS: Record<string, LoanApplication> = {
  'DYH-2026-8412': {
    id: 'preview-8412',
    trackingId: 'DYH-2026-8412',
    applicantName: 'Bilal Ahmed',
    applicantEmail: 'b***@example.pk',
    applicantPhone: '0300-***244',
    province: 'Punjab',
    city: 'Multan',
    category: 'Green & Solar Agri',
    schemeTitle: 'Solar Tube-Well & Drip Irrigation Finance',
    tier: 'Tier 2',
    requestedAmount: 1200000,
    tenureYears: 5,
    bankPartner: 'ZTBL (Zarai Taraqiati Bank)',
    status: 'Field Appraisal',
    officerNote: 'Sample preview record — site visit scheduled with regional agricultural officer.',
    timeline: [
      { status: 'Submitted', note: 'Initial application dossier received.', updatedAt: '2026-11-12T09:15:00.000Z' },
      { status: 'Bank Verification', note: 'CNIC and land passbook verified at Multan branch.', updatedAt: '2026-11-16T11:30:00.000Z' },
      { status: 'eCIB Check', note: 'Credit bureau report cleared.', updatedAt: '2026-11-19T14:20:00.000Z' },
      { status: 'Field Appraisal', note: 'Site inspection assigned to district agri-finance team.', updatedAt: '2026-11-23T10:05:00.000Z' },
    ],
    createdAt: '2026-11-12T09:15:00.000Z',
    updatedAt: '2026-11-23T10:05:00.000Z',
  },
  'DYH-2026-7904': {
    id: 'preview-7904',
    trackingId: 'DYH-2026-7904',
    applicantName: 'Ayesha Siddiqui',
    applicantEmail: 'a***@example.pk',
    applicantPhone: '0321-***820',
    province: 'Sindh',
    city: 'Karachi',
    category: 'Women Entrepreneurs',
    schemeTitle: 'Women-Led E-Commerce & Craft Studio Loan',
    tier: 'Tier 1',
    requestedAmount: 450000,
    tenureYears: 3,
    bankPartner: 'Bank Alfalah',
    status: 'Approved',
    officerNote: 'Sample preview record — approved under 25% reserved women quota at 0% markup.',
    timeline: [
      { status: 'Submitted', note: 'Application submitted with 1-page business plan.', updatedAt: '2026-10-28T08:45:00.000Z' },
      { status: 'Bank Verification', note: 'Identity verification complete.', updatedAt: '2026-11-02T12:10:00.000Z' },
      { status: 'eCIB Check', note: 'Clean eCIB report confirmed.', updatedAt: '2026-11-05T15:00:00.000Z' },
      { status: 'Approved', note: 'Sanction letter issued.', updatedAt: '2026-11-11T16:40:00.000Z' },
    ],
    createdAt: '2026-10-28T08:45:00.000Z',
    updatedAt: '2026-11-11T16:40:00.000Z',
  },
  'DYH-2026-6351': {
    id: 'preview-6351',
    trackingId: 'DYH-2026-6351',
    applicantName: 'Usman Khan',
    applicantEmail: 'u***@example.pk',
    applicantPhone: '0333-***410',
    province: 'Khyber Pakhtunkhwa',
    city: 'Peshawar',
    category: 'IT & Freelancing',
    schemeTitle: 'Digital Agency & Freelancing Equipment Loan',
    tier: 'Tier 2',
    requestedAmount: 950000,
    tenureYears: 4,
    bankPartner: 'Bank of Khyber',
    status: 'eCIB Check',
    officerNote: 'Sample preview record — awaiting eCIB report response.',
    timeline: [
      { status: 'Submitted', note: 'Received with IT diploma and vendor quotation.', updatedAt: '2026-11-18T10:00:00.000Z' },
      { status: 'Bank Verification', note: 'Documents verified at Peshawar branch.', updatedAt: '2026-11-21T13:15:00.000Z' },
      { status: 'eCIB Check', note: 'Queued for State Bank eCIB clearance.', updatedAt: '2026-11-24T09:50:00.000Z' },
    ],
    createdAt: '2026-11-18T10:00:00.000Z',
    updatedAt: '2026-11-24T09:50:00.000Z',
  },
};

export function TrackerSection({
  lang,
  user,
  draft,
  onClearDraft,
  applicationsOpen,
  tierRates,
  onRequireSignIn,
}: TrackerSectionProps) {
  const [trackingInput, setTrackingInput] = useState('DYH-2026-8412');
  const [tracked, setTracked] = useState<LoanApplication | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);

  const [myApps, setMyApps] = useState<LoanApplication[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [province, setProvince] = useState('Punjab');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('Youth Startups');
  const [schemeTitle, setSchemeTitle] = useState('First-Time Youth Business & Retail Startup');
  const [requestedAmount, setRequestedAmount] = useState(500000);
  const [tenureYears, setTenureYears] = useState(5);
  const [bankPartner, setBankPartner] = useState(PARTICIPATING_BANKS[0]);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<LoanApplication | null>(null);

  useEffect(() => {
    if (user) {
      setApplicantName(user.fullName);
      setApplicantEmail(user.email);
      setApplicantPhone(user.phone || '');
      if (user.province) setProvince(user.province);
      const loader =
        user.role === 'admin'
          ? listAllApplicationsForAdmin()
          : listMyApplicationsFromFirestore(user.id);
      loader
        .then((apps) => setMyApps(apps))
        .catch(() => setMyApps([]));
    } else {
      setMyApps([]);
    }
  }, [user]);

  useEffect(() => {
    if (draft) {
      setSchemeTitle(draft.schemeTitle);
      if (CATEGORIES.includes(draft.category as (typeof CATEGORIES)[number]) && draft.category !== 'All') {
        setCategory(draft.category);
      }
      setRequestedAmount(Math.min(7500000, Math.max(50000, draft.requestedAmount)));
      setTenureYears(Math.min(8, Math.max(1, draft.tenureYears)));
      setShowCreateForm(true);
      onClearDraft();
    }
  }, [draft, onClearDraft]);

  const handleLookup = async (idOverride?: string) => {
    const targetId = (idOverride ?? trackingInput).trim().toUpperCase();
    if (!targetId) return;
    setTrackingInput(targetId);
    setLookupBusy(true);
    setLookupError(null);
    try {
      const live = await lookupApplicationById(targetId, user?.role === 'admin');
      if (live) {
        setTracked(live);
      } else if (SAMPLE_PREVIEWS[targetId]) {
        setTracked(SAMPLE_PREVIEWS[targetId]);
      } else {
        setTracked(null);
        setLookupError('No application found with that tracking ID.');
      }
    } catch (err) {
      if (SAMPLE_PREVIEWS[targetId]) {
        setTracked(SAMPLE_PREVIEWS[targetId]);
      } else {
        setTracked(null);
        setLookupError(err instanceof Error ? err.message : 'Unable to locate tracking ID.');
      }
    } finally {
      setLookupBusy(false);
    }
  };

  useEffect(() => {
    handleLookup('DYH-2026-8412');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSubmitBusy(true);
    setSubmitError(null);
    setCreatedRecord(null);
    try {
      const created = await createApplicationInFirestore({
        ownerUid: user.id,
        applicantName,
        applicantEmail,
        applicantPhone,
        province,
        city,
        category,
        schemeTitle,
        requestedAmount: Number(requestedAmount),
        tenureYears: Number(tenureYears),
        bankPartner,
        tier1Max: tierRates.tier1Max,
        tier2Max: tierRates.tier2Max,
      });
      setCreatedRecord(created);
      setTracked(created);
      setTrackingInput(created.trackingId);
      setMyApps((prev) => [created, ...prev]);
      setShowCreateForm(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save tracking record.');
    } finally {
      setSubmitBusy(false);
    }
  };

  const activeStageIndex = tracked
    ? tracked.status === 'Needs Info'
      ? 1
      : Math.max(0, ORDERED_MILESTONES.indexOf(tracked.status))
    : -1;

  return (
    <section id="tracker" className="py-20 sm:py-24 bg-[#EDE7DD] border-t border-[#DFD6C7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium tracking-[0.06em] uppercase text-[#6B645C] mb-2">
              {lang === 'ur' ? 'آسان درخواست ٹریکنگ' : 'Application Status Tracking'}
            </p>
            <h2 className="font-display text-[36px] sm:text-[46px] font-normal text-[#1D1F22] tracking-[-0.02em] leading-[1.06]">
              {lang === 'ur'
                ? 'اپنی قرض درخواست کی صورتحال جانیں'
                : 'Track Your Financing Progress'}
            </h2>
            <p className="mt-3 text-[15px] text-[#565A5F] leading-relaxed">
              Every application is stored securely in the central cloud database so applicants and administrators always see live, synchronized status updates across every device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#1D1F22] hover:bg-[#32363B] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{showCreateForm ? 'Close Form' : 'New Tracking Record'}</span>
          </button>
        </div>

        {/* Success Notice when created */}
        {createdRecord && (
          <div className="mt-6 bg-[#FAF7F2] border border-[#0F5C4D]/35 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#0F5C4D]">
            <div>
              Tracking record saved to the shared cloud database. Reference ID:{' '}
              <span className="font-mono font-bold text-[#1D1F22]">{createdRecord.trackingId}</span>.
            </div>
            <span className="text-[12.5px] text-[#565A5F]">Visible to you and the administrator across all devices.</span>
          </div>
        )}

        {/* New Pre-Qualification / Tracking Dossier Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreate}
            className="mt-6 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 space-y-5"
          >
            {!user && (
              <div className="bg-[#FAF7F2] border border-[#C5A059]/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-[13.5px] text-[#3F4348]">
                  <ShieldCheck className="w-4 h-4 text-[#013D1C] shrink-0 mt-0.5" />
                  <span>Sign in with Google first to save your application permanently to the shared cloud database.</span>
                </div>
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="px-4 py-2 rounded-full bg-[#013D1C] hover:bg-[#012E14] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Continue with Google
                </button>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[26px] font-normal text-[#1D1F22] tracking-[-0.015em]">
                Create Pre-Qualification Tracking Record
              </h3>
              {!applicationsOpen && (
                <span className="text-[12.5px] font-semibold text-amber-800">
                  Submissions temporarily paused
                </span>
              )}
            </div>

            {submitError && (
              <div className="flex items-center gap-2 text-[13.5px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="e.g. Muhammad Ali"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="name@example.pk"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Province / Region</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                >
                  {PROVINCES.filter((p) => p !== 'All Pakistan').map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">City / District</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Faisalabad"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Selected Scheme / Purpose</label>
                <input
                  type="text"
                  required
                  value={schemeTitle}
                  onChange={(e) => setSchemeTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">Preferred Bank</label>
                <select
                  value={bankPartner}
                  onChange={(e) => setBankPartner(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                >
                  {PARTICIPATING_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">
                  Requested Amount (PKR)
                </label>
                <input
                  type="number"
                  min={50000}
                  max={7500000}
                  step={10000}
                  required
                  value={requestedAmount}
                  onChange={(e) => setRequestedAmount(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] font-mono text-[14px] text-[#1D1F22] tabular-nums focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#565A5F] mb-1">
                  Tenure (Years)
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  required
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] font-mono text-[14px] text-[#1D1F22] tabular-nums focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-5 py-2.5 rounded-full text-[13.5px] font-medium text-[#565A5F] hover:text-[#1D1F22] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitBusy || !applicationsOpen}
                className="px-6 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-[14px] font-semibold transition-colors cursor-pointer"
              >
                {submitBusy ? 'Saving...' : 'Generate Tracking ID'}
              </button>
            </div>
          </form>
        )}

        {/* Main Lookup Card */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-6">
              <label htmlFor="tracking-lookup" className="block text-[13.5px] font-semibold text-[#1D1F22] mb-2.5">
                Lookup by Tracking ID
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLookup();
                }}
                className="flex gap-2"
              >
                <input
                  id="tracking-lookup"
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value.toUpperCase())}
                  placeholder="DYH-2026-8412"
                  className="flex-1 h-11 px-4 rounded-full border border-[#DFD6C7] bg-[#FAF7F2] font-mono text-[13.5px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
                <button
                  type="submit"
                  disabled={lookupBusy}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#1D1F22] hover:bg-[#32363B] text-white cursor-pointer shrink-0 transition-colors"
                  aria-label="Search tracking ID"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-3.5 text-[12px] text-[#6B645C]">
                Sample IDs:{' '}
                {['DYH-2026-8412', 'DYH-2026-7904', 'DYH-2026-6351'].map((sample, i) => (
                  <span key={sample}>
                    {i > 0 && ' · '}
                    <button
                      type="button"
                      onClick={() => handleLookup(sample)}
                      className="font-mono text-[#2563EB] hover:underline cursor-pointer"
                    >
                      {sample}
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {user && myApps.length > 0 && (
              <div className="bg-white border border-[#E5DDD0] rounded-3xl p-6">
                <h3 className="font-display font-normal text-[22px] text-[#1D1F22] mb-3">
                  My Saved Applications ({myApps.length})
                </h3>
                <div className="divide-y divide-[#EDE7DD]">
                  {myApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setTracked(app);
                        setTrackingInput(app.trackingId);
                      }}
                      className="w-full py-3 text-left hover:text-[#2563EB] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-mono font-semibold text-[#1D1F22]">{app.trackingId}</span>
                        <span className="text-[12px] font-medium text-[#0F5C4D]">{app.status}</span>
                      </div>
                      <p className="text-[12px] text-[#6B645C] truncate">{app.schemeTitle}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8">
            {lookupError && (
              <div className="py-12 text-center text-[#565A5F]">
                <p className="font-display text-[24px] font-normal text-[#1D1F22]">{lookupError}</p>
                <p className="mt-1.5 text-[13.5px]">Double-check the format (example: DYH-2026-8412).</p>
              </div>
            )}

            {!lookupError && tracked && (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#EDE7DD]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#6B645C]">
                      <span className="font-mono font-semibold text-[#1D1F22]">{tracked.trackingId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tracked.tier}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tracked.city}, {tracked.province}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-[28px] sm:text-[32px] font-normal text-[#1D1F22] leading-[1.1] tracking-[-0.015em]">
                      {tracked.schemeTitle}
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[#565A5F]">
                      Applicant: {tracked.applicantName} · {tracked.bankPartner}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[11.5px] uppercase tracking-[0.06em] text-[#6B645C]">Current Stage</p>
                    <p className="font-display text-[26px] font-normal text-[#0F5C4D] leading-tight">
                      {tracked.status}
                    </p>
                    <p className="font-mono text-[13px] font-semibold text-[#1D1F22] tabular-nums mt-0.5">
                      {formatPkr(tracked.requestedAmount)} · {tracked.tenureYears} yrs
                    </p>
                  </div>
                </div>

                {/* Progress Milestones */}
                <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {ORDERED_MILESTONES.map((step, idx) => {
                    const completed = idx <= activeStageIndex;
                    return (
                      <div key={step} className="flex flex-col gap-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            completed ? 'bg-[#0F5C4D]' : 'bg-[#EDE7DD]'
                          }`}
                        />
                        <div className="flex items-center gap-1 text-[11.5px] leading-tight">
                          {completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5C4D] shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-[#B4ABA0] shrink-0" />
                          )}
                          <span className={completed ? 'font-semibold text-[#1D1F22]' : 'text-[#6B645C]'}>
                            {step}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Officer Note */}
                <div className="mt-6 bg-[#FAF7F2] border border-[#E5DDD0] rounded-2xl p-4 text-[13.5px] text-[#3F4348]">
                  <span className="font-semibold text-[#1D1F22]">Latest Officer Note: </span>
                  {tracked.officerNote}
                </div>

                {/* Chronological Log */}
                <div className="mt-5 divide-y divide-[#EDE7DD]">
                  {tracked.timeline.map((evt, idx) => (
                    <div key={`${evt.status}-${idx}`} className="py-3 flex flex-wrap justify-between gap-2 text-[13px]">
                      <div>
                        <span className="font-semibold text-[#1D1F22]">{evt.status}</span>
                        <span className="mx-2 text-[#C8BEB0]">·</span>
                        <span className="text-[#565A5F]">{evt.note}</span>
                      </div>
                      <span className="font-mono text-[12px] text-[#6B645C] tabular-nums">
                        {new Date(evt.updatedAt).toLocaleDateString('en-PK', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
