import { Calculator, FileText, ArrowUpRight, RotateCcw } from 'lucide-react';
import { FinanceScheme, LanguageMode, SchemeCategory, SystemSettings } from '../types';
import { CATEGORIES, FINANCE_SCHEMES, PROVINCES } from '../data/schemes';
import { formatShortPkr } from '../utils/finance';
import { SmartImage } from './SmartImage';

interface SchemeDirectoryProps {
  lang: LanguageMode;
  settings: SystemSettings;
  searchQuery: string;
  selectedCategory: SchemeCategory;
  onCategoryChange: (cat: SchemeCategory) => void;
  selectedProvince: string;
  onProvinceChange: (prov: string) => void;
  onClearFilters: () => void;
  onLoadInCalculator: (scheme: FinanceScheme) => void;
  onStartTracking: (scheme: FinanceScheme) => void;
  onApplyNow: () => void;
}

export function SchemeDirectory({
  lang,
  settings,
  searchQuery,
  selectedCategory,
  onCategoryChange,
  selectedProvince,
  onProvinceChange,
  onClearFilters,
  onLoadInCalculator,
  onStartTracking,
  onApplyNow,
}: SchemeDirectoryProps) {
  const query = searchQuery.trim().toLowerCase();

  const filtered = FINANCE_SCHEMES.filter((s) => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesProv =
      selectedProvince === 'All Pakistan' ||
      s.provinces.includes('All Pakistan') ||
      s.provinces.includes(selectedProvince);
    const haystack = [
      s.title,
      s.urduTitle,
      s.category,
      s.summary,
      s.eligibilityShort,
      s.collateral,
      ...s.banks,
      ...s.provinces,
    ]
      .join(' ')
      .toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesCat && matchesProv && matchesQuery;
  });

  const getTierDisplayRate = (scheme: FinanceScheme) => {
    if (scheme.tier === 'Tier 1') return `${settings.tierRates.tier1Rate}% Markup`;
    if (scheme.tier === 'Tier 2') return `${settings.tierRates.tier2Rate}% Markup`;
    if (scheme.tier === 'Tier 3') return `${settings.tierRates.tier3Rate}% Markup`;
    return `${settings.tierRates.tier1Rate}% – ${settings.tierRates.tier3Rate}% Markup`;
  };

  const hasFilters = Boolean(query) || selectedCategory !== 'All' || selectedProvince !== 'All Pakistan';

  return (
    <section
      id="schemes"
      className="relative overflow-hidden py-16 sm:py-20 pak-startup-bg border-t border-[#C5A059]/35"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/image_a1c9a587.png"
          alt=""
          className="w-full h-full object-cover object-center scale-[1.58] opacity-65"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(122deg, rgba(1,52,24,0.84) 0%, rgba(12,86,47,0.52) 45%, rgba(248,245,235,0.78) 100%)',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#F4E2B5] mb-2">
              {lang === 'ur' ? 'فنانسنگ پروگرام ڈائریکٹری' : 'Business & Startup Funding'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.08] drop-shadow-[0_2px_12px_rgba(0,0,0,0.22)]">
              {lang === 'ur'
                ? 'کاروباری اور زرعی قرضہ اسکیمیں'
                : 'Explore schemes by category & province'}
            </h2>
            <p className="mt-3 text-[15.5px] text-white/90">
              Compare official loan ceilings, fixed markup tiers, participating banks, and flexible repayment tenures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="directory-province" className="sr-only">
              Province filter
            </label>
            <select
              id="directory-province"
              value={selectedProvince}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="h-10 px-4 rounded-full border border-[#C5A059]/60 bg-white text-[13.5px] font-medium text-[#013D1C] focus:outline-none focus:border-[#01411C] cursor-pointer shadow-sm"
            >
              {PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-[13px] font-medium bg-white/85 text-[#013D1C] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Filter schemes by category"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat)}
                className={`px-4 py-2 text-[13px] font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#013B1A] text-[#F4E2B5] border border-[#C5A059]/65 shadow-sm'
                    : 'bg-white/90 border border-white/60 text-[#013D1C] hover:bg-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-3 text-[13px] font-medium text-white/90 tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]">
          Showing {filtered.length} of {FINANCE_SCHEMES.length} schemes
          {selectedProvince !== 'All Pakistan' ? ` · ${selectedProvince}` : ''}
          {query ? ` · Matching "${searchQuery.trim()}"` : ''}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 border border-[#E0D8CB] rounded-3xl bg-white p-10 text-center">
            <p className="font-display text-2xl font-medium text-[#1D1F22]">
              No matching finance schemes found
            </p>
            <p className="mt-1.5 text-[14px] text-[#52565E]">
              Try clearing your search term or selecting All Pakistan.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1D1F22] hover:bg-black text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Show All Schemes
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((scheme) => (
              <article
                key={scheme.id}
                className="flex flex-col bg-white border border-[#E5DDD0] rounded-3xl overflow-hidden hover:border-[#1D1F22]/40 transition-colors"
              >
                <div className="aspect-[16/10] bg-[#EAE3D8] overflow-hidden">
                  <SmartImage
                    src={scheme.image}
                    alt={scheme.imageAlt}
                    fallbackTitle={scheme.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col flex-1 p-6">
                  <div className="text-[12px] text-[#52565E] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-[#1D1F22]">{scheme.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{scheme.tier}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium">{getTierDisplayRate(scheme)}</span>
                  </div>

                  <h3 className="mt-2 font-display text-[24px] font-semibold text-[#1D1F22] leading-[1.15]">
                    {lang === 'ur' ? (
                      <span className="urdu-font text-[19px] leading-[1.8]">{scheme.urduTitle}</span>
                    ) : (
                      scheme.title
                    )}
                  </h3>

                  <p className="mt-2 text-[14px] leading-relaxed text-[#52565E] flex-1">
                    {scheme.summary}
                  </p>

                  <dl className="mt-4 pt-4 border-t border-[#EFE9DF] grid grid-cols-2 gap-3 text-[13px]">
                    <div>
                      <dt className="text-[#6B6F76] text-[12px]">Loan Ceiling</dt>
                      <dd className="font-mono font-semibold text-[#1D1F22] tabular-nums mt-0.5">
                        {formatShortPkr(scheme.maxAmountPkr)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B6F76] text-[12px]">Tenure</dt>
                      <dd className="font-medium text-[#1D1F22] mt-0.5">{scheme.tenureLabel}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[#6B6F76] text-[12px]">Repayment &amp; Banks</dt>
                      <dd className="text-[#3D4047] mt-0.5 truncate">
                        {scheme.repaymentType} · {scheme.banks.slice(0, 3).join(', ')}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 pt-4 border-t border-[#EFE9DF] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadInCalculator(scheme)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-[#F1ECE4] hover:bg-[#E4DCD0] text-[#1D1F22] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5" strokeWidth={1.9} />
                      <span>Calculate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartTracking(scheme)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full border border-[#D8CFC2] hover:border-[#1D1F22] text-[#3D4047] hover:text-[#1D1F22] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>Pre-Qualify</span>
                    </button>
                    <button
                      type="button"
                      onClick={onApplyNow}
                      title="Apply Now on External Portal"
                      aria-label={`Apply now for ${scheme.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors shrink-0 cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
