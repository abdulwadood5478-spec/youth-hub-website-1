export type UserRole = 'user' | 'partner' | 'admin';

export type LanguageMode = 'en' | 'ur';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  province: string;
  cnicLast4: string;
  role: UserRole;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt: string | null;
}

export interface SystemSettings {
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

export type ApplicationStatus =
  | 'Submitted'
  | 'Bank Verification'
  | 'eCIB Check'
  | 'Field Appraisal'
  | 'Approved'
  | 'Disbursed'
  | 'Needs Info';

export interface ApplicationTimelineEvent {
  status: ApplicationStatus;
  note: string;
  updatedAt: string;
}

export interface LoanApplication {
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

export type SchemeCategory =
  | 'All'
  | 'Agriculture Loans'
  | 'Youth Startups'
  | 'Small Business / SME'
  | 'Women Entrepreneurs'
  | 'Green & Solar Agri'
  | 'IT & Freelancing';

export interface FinanceScheme {
  id: string;
  title: string;
  urduTitle: string;
  category: Exclude<SchemeCategory, 'All'>;
  provinces: string[];
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Tier 1 – Tier 3';
  maxAmountPkr: number;
  minAmountPkr: number;
  markupRateLabel: string;
  defaultRatePercent: number;
  tenureLabel: string;
  gracePeriodMonths: number;
  repaymentType: 'Monthly' | 'Semi-Annual (Harvest)' | 'Quarterly';
  image: string;
  imageAlt: string;
  summary: string;
  eligibilityShort: string;
  collateral: string;
  banks: string[];
}

export interface ShopkeeperOption {
  id: string;
  title: string;
  urduTitle: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  amountRange: string;
  sampleAmount: number;
  ratePercent: number;
  tenureYears: number;
  image: string;
  imageAlt: string;
  summary: string;
  highlights: string;
}

export interface AgriLoanRow {
  id: string;
  program: string;
  purpose: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  limitMinPkr: number;
  limitMaxPkr: number;
  markupRate: number;
  tenureYears: number;
  graceMonths: number;
  repaymentSchedule: string;
  collateral: string;
  provinces: string[];
  notes: string;
}

export interface EligibilityRule {
  title: string;
  detail: string;
  tierNote: string;
}

export interface AuthStatusInfo {
  needsAdminSetup: boolean;
  adminEnvOverride: boolean;
}
