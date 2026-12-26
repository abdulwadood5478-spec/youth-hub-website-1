import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  AuthUser,
  FinanceScheme,
  LanguageMode,
  SchemeCategory,
  ShopkeeperOption,
  SystemSettings,
} from './types';
import { isSafeHttpUrl } from './utils/api';
import { auth, testConnection } from './lib/firebase';
import {
  DEFAULT_PORTAL_SETTINGS,
  fetchPublicSettingsFromFirestore,
  syncSignedInUserProfile,
} from './lib/firestoreStore';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { GlassPanelsShowcase } from './components/GlassPanelsShowcase';
import { ShopkeeperShowcase } from './components/ShopkeeperShowcase';
import { SchemeDirectory } from './components/SchemeDirectory';
import { CalculatorPreset, LoanCalculator } from './components/LoanCalculator';
import { GuidelinesSection } from './components/GuidelinesSection';
import { TrackerSection, TrackingDraft } from './components/TrackerSection';
import { PortalShowcase } from './components/PortalShowcase';
import { AuthModal } from './components/AuthModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { ApplyNoticeModal } from './components/ApplyNoticeModal';

export default function App() {
  const [lang, setLang] = useState<LanguageMode>('en');
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_PORTAL_SETTINGS);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SchemeCategory>('All');
  const [selectedProvince, setSelectedProvince] = useState('All Pakistan');

  const [calcPreset, setCalcPreset] = useState<CalculatorPreset | null>(null);
  const [trackingDraft, setTrackingDraft] = useState<TrackingDraft | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialView, setAuthInitialView] = useState<'login' | 'admin'>('login');
  const [adminOpen, setAdminOpen] = useState(false);
  const [applyNoticeOpen, setApplyNoticeOpen] = useState(false);

  useEffect(() => {
    testConnection();
    fetchPublicSettingsFromFirestore().then((remote) => {
      if (remote) setSettings(remote);
    });

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const synced = await syncSignedInUserProfile(
          fbUser.uid,
          fbUser.displayName ?? 'Applicant',
          fbUser.email ?? '',
          Boolean(fbUser.emailVerified)
        );
        setUser(synced);
      } catch {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenAuth = (mode: 'login' | 'admin' = 'login') => {
    setAuthInitialView(mode);
    setAuthOpen(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Clear local UI state even if network interrupted
    }
    setUser(null);
    setAdminOpen(false);
  };

  const handleApplyNow = () => {
    const url = settings.applyPortalUrl;
    if (isSafeHttpUrl(url)) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    setApplyNoticeOpen(true);
  };

  const handleSimulateShop = (option: ShopkeeperOption) => {
    const rate =
      option.tier === 'Tier 1'
        ? settings.tierRates.tier1Rate
        : option.tier === 'Tier 2'
        ? settings.tierRates.tier2Rate
        : settings.tierRates.tier3Rate;
    setCalcPreset({
      mode: 'business',
      amount: option.sampleAmount,
      rate,
      tenureYears: option.tenureYears,
      graceMonths: option.tier === 'Tier 3' ? 12 : 6,
      frequency: 'monthly',
      label: option.title,
    });
    scrollTo('calculator');
  };

  const handleLoadSchemeInCalculator = (scheme: FinanceScheme) => {
    const rate =
      scheme.tier === 'Tier 1'
        ? settings.tierRates.tier1Rate
        : scheme.tier === 'Tier 2'
        ? settings.tierRates.tier2Rate
        : scheme.tier === 'Tier 3'
        ? settings.tierRates.tier3Rate
        : settings.tierRates.tier2Rate;
    const isAgri =
      scheme.category === 'Agriculture Loans' || scheme.category === 'Green & Solar Agri';
    setCalcPreset({
      mode: isAgri ? 'agriculture' : 'business',
      amount: Math.min(
        7500000,
        Math.round((scheme.minAmountPkr + scheme.maxAmountPkr) / 2 / 50000) * 50000
      ),
      rate,
      tenureYears: scheme.tier === 'Tier 1' ? 3 : scheme.tier === 'Tier 3' ? 7 : 5,
      graceMonths: scheme.gracePeriodMonths,
      frequency:
        scheme.repaymentType === 'Semi-Annual (Harvest)'
          ? 'semi-annual'
          : scheme.repaymentType === 'Quarterly'
          ? 'quarterly'
          : 'monthly',
      label: scheme.title,
    });
    scrollTo('calculator');
  };

  const handleStartTracking = (scheme: FinanceScheme) => {
    setTrackingDraft({
      schemeTitle: scheme.title,
      category: scheme.category,
      requestedAmount: scheme.minAmountPkr,
      tenureYears: scheme.tier === 'Tier 1' ? 3 : 5,
    });
    scrollTo('tracker');
  };

  const handleStartTrackingWithAmount = (amount: number, tenureYears: number, label: string) => {
    setTrackingDraft({
      schemeTitle: label,
      category: label.toLowerCase().includes('agri') ? 'Agriculture Loans' : 'Youth Startups',
      requestedAmount: amount,
      tenureYears,
    });
    scrollTo('tracker');
  };

  return (
    <div className="min-h-screen bg-[#F6F2EC] text-[#1D1F22] flex flex-col">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
        user={user}
        onOpenAuth={handleOpenAuth}
        onOpenAdmin={() => setAdminOpen(true)}
        onLogout={handleLogout}
        onApplyNow={handleApplyNow}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedProvince={selectedProvince}
          onProvinceChange={setSelectedProvince}
          onExecuteSearch={() => scrollTo('schemes')}
          onApplyNow={handleApplyNow}
          onExploreCalculator={() => scrollTo('calculator')}
        />

        <GlassPanelsShowcase
          settings={settings}
          onApplyNow={handleApplyNow}
          onOpenCalculator={() => scrollTo('calculator')}
          onJumpTo={scrollTo}
        />

        <ShopkeeperShowcase
          lang={lang}
          settings={settings}
          onSimulateShop={handleSimulateShop}
          onApplyNow={handleApplyNow}
        />

        <SchemeDirectory
          lang={lang}
          settings={settings}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedProvince={selectedProvince}
          onProvinceChange={setSelectedProvince}
          onClearFilters={() => {
            setSearchQuery('');
            setSelectedCategory('All');
            setSelectedProvince('All Pakistan');
          }}
          onLoadInCalculator={handleLoadSchemeInCalculator}
          onStartTracking={handleStartTracking}
          onApplyNow={handleApplyNow}
        />

        <LoanCalculator
          lang={lang}
          settings={settings}
          preset={calcPreset}
          onClearPreset={() => setCalcPreset(null)}
          onApplyNow={handleApplyNow}
          onStartTrackingWithAmount={handleStartTrackingWithAmount}
        />

        <GuidelinesSection lang={lang} settings={settings} />

        <TrackerSection
          lang={lang}
          user={user}
          draft={trackingDraft}
          onClearDraft={() => setTrackingDraft(null)}
          applicationsOpen={settings.applicationsOpen}
          tierRates={settings.tierRates}
          onRequireSignIn={() => handleOpenAuth('login')}
        />

        <PortalShowcase
          lang={lang}
          settings={settings}
          onApplyNow={handleApplyNow}
          onOpenAdminLogin={() =>
            user?.role === 'admin' ? setAdminOpen(true) : handleOpenAuth('admin')
          }
          onSelectHashtag={(query) => {
            setSearchQuery(query);
            if (!query) setSelectedCategory('All');
            scrollTo('schemes');
          }}
        />
      </main>

      <AuthModal
        open={authOpen}
        initialView={authInitialView}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(authedUser) => {
          setUser(authedUser);
          if (authedUser.role === 'admin' && authInitialView === 'admin') {
            setAdminOpen(true);
          }
        }}
      />

      <AdminDashboardModal
        open={adminOpen}
        user={user}
        onClose={() => setAdminOpen(false)}
        settings={settings}
        onSettingsUpdated={(next) => setSettings(next)}
      />

      <ApplyNoticeModal
        open={applyNoticeOpen}
        user={user}
        onClose={() => setApplyNoticeOpen(false)}
        onOpenAdminSettings={() => setAdminOpen(true)}
        onOpenAdminLogin={() => handleOpenAuth('admin')}
      />
    </div>
  );
}
