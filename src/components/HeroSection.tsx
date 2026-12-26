import { useState } from 'react';
import { Search, MapPin, Layers, ArrowRight } from 'lucide-react';
import { LanguageMode, SchemeCategory } from '../types';
import {
  CATEGORIES,
  HERO_MARQUEE_ITEMS,
  PROVINCES,
  SEO_HASHTAGS,
  hashtagToSearchTerm,
} from '../data/schemes';
import { PakistanIdentityLockup } from './BrandMarks';

interface HeroSectionProps {
  lang: LanguageMode;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: SchemeCategory;
  onCategoryChange: (cat: SchemeCategory) => void;
  selectedProvince: string;
  onProvinceChange: (prov: string) => void;
  onExecuteSearch: () => void;
  onApplyNow: () => void;
  onExploreCalculator: () => void;
}

export function HeroSection({
  lang,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedProvince,
  onProvinceChange,
  onExecuteSearch,
  onApplyNow,
  onExploreCalculator,
}: HeroSectionProps) {
  const [showAllTags, setShowAllTags] = useState(false);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHashtagClick = (tag: string) => {
    const term = hashtagToSearchTerm(tag);
    onSearchChange(term);
    if (!term) onCategoryChange('All');
    onExecuteSearch();
  };

  const visibleTags = showAllTags ? SEO_HASHTAGS : SEO_HASHTAGS.slice(0, 10);
  const hiddenCount = SEO_HASHTAGS.length - 10;

  const trackItems = [...HERO_MARQUEE_ITEMS, ...HERO_MARQUEE_ITEMS];

  return (
    <section
      id="top"
      className="relative overflow-hidden pak-hero-bg pt-12 sm:pt-16 pb-16 sm:pb-20 border-b border-[#C5A059]/30"
    >
      {/* Attached Pakistan emerald-to-cream + map & wheat artwork (scaled cleanly to crop white bars) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/image_a1c9a587.png"
          alt=""
          className="w-full h-full object-cover object-center scale-[1.55] opacity-90"
        />
        {/* Balanced emerald readability veil keeping right-side Pakistan map & wheat crisp */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(1,52,24,0.88) 0%, rgba(4,68,32,0.74) 44%, rgba(6,78,39,0.34) 76%, rgba(250,246,234,0.12) 100%)',
          }}
        />
        {/* Soft vignette behind centered typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 48% at 50% 24%, rgba(1,44,20,0.48) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading in Pakistan National Emerald, White & Gold Theme */}
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-5 flex justify-center">
            <PakistanIdentityLockup tone="light" />
          </div>
          <div className="mx-auto mb-4 h-[2px] w-20 bg-gradient-to-r from-transparent via-[#E4C886] to-transparent" />
          <h1
            className="font-display font-semibold text-white tracking-[-0.02em] leading-[1.06] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]"
            style={{
              fontSize: 'clamp(2.45rem, 5.2vw, 4.75rem)',
              textWrap: 'balance',
            }}
          >
            {lang === 'ur' ? (
              <span className="urdu-font block leading-[1.65] text-[2rem] sm:text-[3.1rem] text-[#FBF6E9]">
                ڈیجیٹل بزنس ہب اور زرعی فنانس اسکیم
              </span>
            ) : (
              <>
                <span className="text-white">Digital Business Hub</span>
                <br className="hidden sm:inline" />{' '}
                <span className="text-[#F4E2B5]">and Agriculture Finance Scheme</span>
              </>
            )}
          </h1>

          <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed text-white/90 max-w-2xl mx-auto drop-shadow-[0_1px_10px_rgba(0,0,0,0.28)]">
            {lang === 'ur'
              ? 'نوجوان کاروباری افراد، دکانداروں اور کسانوں کے لیے 0% سے 7% منافع پر 75 لاکھ روپے تک کے آسان قرضے اور آن لائن درخواست رہنمائی۔'
              : 'Empowering Pakistan’s youth entrepreneurs, shopkeepers, and farmers with subsidized 0%–7% financing up to PKR 7.5M, flexible repayment schedules, and transparent application tracking.'}
          </p>

          {/* Primary Actions Centered */}
          <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-5 max-w-sm sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={onApplyNow}
              className="h-12 px-9 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white text-[15px] font-semibold tracking-tight transition-all duration-200 shadow-[0_8px_24px_rgba(37,99,235,0.38)] hover:shadow-[0_12px_30px_rgba(37,99,235,0.48)] cursor-pointer whitespace-nowrap"
            >
              {lang === 'ur' ? 'ابھی درخواست دیں' : 'Apply Now'}
            </button>
            <button
              type="button"
              onClick={onExploreCalculator}
              className="h-12 px-7 rounded-full border border-[#F4E2B5]/70 bg-[#013B1A]/45 backdrop-blur-sm text-[#F4E2B5] hover:bg-[#F4E2B5] hover:text-[#013B1A] active:scale-[0.98] text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {lang === 'ur' ? 'قسط کیلکولیٹر کھولیں' : 'Calculate installments'}
            </button>
          </div>
        </div>

        {/* Prominent Search & Location Filter Bar (directly below title & action buttons) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onExecuteSearch();
          }}
          className="mt-9 bg-white/95 backdrop-blur-md border border-[#C5A059]/40 rounded-2xl sm:rounded-full p-2 shadow-[0_18px_44px_rgba(1,44,20,0.18)] max-w-4xl mx-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <div className="md:col-span-5 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#F3F5F2] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#01411C]/25 transition-all">
              <Search className="w-4 h-4 text-[#01411C] shrink-0" strokeWidth={1.9} />
              <label htmlFor="hero-search-input" className="sr-only">
                Search schemes, shop loans, or crops
              </label>
              <input
                id="hero-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search solar tubewell, shopkeeper, dairy..."
                className="w-full bg-transparent text-[14px] text-[#1D1F22] placeholder:text-[#5B635E] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#F3F5F2] focus-within:bg-white transition-all">
              <Layers className="w-4 h-4 text-[#01411C] shrink-0" strokeWidth={1.7} />
              <label htmlFor="hero-category-select" className="sr-only">
                Filter by category
              </label>
              <select
                id="hero-category-select"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value as SchemeCategory)}
                className="w-full bg-transparent text-[13.5px] font-medium text-[#1D1F22] focus:outline-none cursor-pointer truncate"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#F3F5F2] focus-within:bg-white transition-all">
              <MapPin className="w-4 h-4 text-[#01411C] shrink-0" strokeWidth={1.7} />
              <label htmlFor="hero-province-select" className="sr-only">
                Filter by location
              </label>
              <select
                id="hero-province-select"
                value={selectedProvince}
                onChange={(e) => onProvinceChange(e.target.value)}
                className="w-full bg-transparent text-[13.5px] font-medium text-[#1D1F22] focus:outline-none cursor-pointer truncate"
              >
                {PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov === 'All Pakistan' ? 'Pakistan' : prov}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="md:col-span-2 h-11 rounded-full bg-[#01411C] hover:bg-[#012E14] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Searchable Loan, Business Loan, Govt Loan & Agriculture Hashtags Row */}
        <div
          className="mt-4 max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[12.5px] font-medium text-[#F4E2B5]/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]"
          aria-label="Popular loan and scheme search hashtags"
        >
          {visibleTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleHashtagClick(tag)}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAllTags((prev) => !prev)}
              className="text-white/90 hover:text-white underline underline-offset-2 font-semibold transition-colors cursor-pointer"
            >
              {showAllTags ? 'Show fewer' : `+${hiddenCount} more hashtags`}
            </button>
          )}
        </div>
      </div>

      {/* Full-Bleed Continuous Left-to-Right Moving Relevant Photo Strip */}
      <div
        className="hero-marquee-wrapper relative mt-10 sm:mt-12 w-full overflow-hidden"
        aria-label="Featured business, startup, shopkeeper, and agriculture financing highlights"
      >
        <div className="hero-marquee-track gap-5 px-2.5">
          {trackItems.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => jumpTo(item.target)}
              className="group relative w-[290px] sm:w-[360px] aspect-[4/3] rounded-[24px] overflow-hidden shrink-0 text-left bg-[#013B1A]/40 border border-white/25 shadow-[0_16px_38px_rgba(0,0,0,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E2B5]"
              tabIndex={idx >= HERO_MARQUEE_ITEMS.length ? -1 : 0}
              aria-hidden={idx >= HERO_MARQUEE_ITEMS.length ? true : undefined}
            >
              <img
                src={item.image}
                alt={idx < HERO_MARQUEE_ITEMS.length ? item.alt : ''}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                loading={idx < 4 ? 'eager' : 'lazy'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#012912]/88 via-[#012912]/18 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-display text-[23px] font-medium text-white leading-tight">
                    {item.title}
                  </p>
                  <p className="text-[12.5px] text-[#F4E2B5] mt-0.5">{item.subtitle}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-white text-[#013D1C] inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" strokeWidth={1.9} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
