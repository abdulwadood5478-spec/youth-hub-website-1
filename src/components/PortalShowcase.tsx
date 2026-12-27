import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Hash,
  Landmark,
  Users,
  GraduationCap,
  Percent,
  Sprout,
  Building2,
  CalendarClock,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import { LanguageMode, SystemSettings } from '../types';
import {
  ACHIEVEMENTS,
  LEADERSHIP_OFFICES,
  SEO_HASHTAG_GROUPS,
  hashtagToSearchTerm,
} from '../data/schemes';
import { FlowWaves } from './FlowWaves';
import { PakistanFlag, PartnerLogosMarquee } from './BrandMarks';

interface PortalShowcaseProps {
  lang: LanguageMode;
  settings: SystemSettings;
  onApplyNow: () => void;
  onOpenAdminLogin: () => void;
  onSelectHashtag?: (query: string) => void;
}

const ACHIEVEMENT_ICONS = [
  Landmark,
  Users,
  GraduationCap,
  Percent,
  Sprout,
  Building2,
  CalendarClock,
  Briefcase,
];

export function PortalShowcase({
  lang,
  settings,
  onApplyNow,
  onOpenAdminLogin,
  onSelectHashtag,
}: PortalShowcaseProps) {
  const [showHashtags, setShowHashtags] = useState(false);
  const totalHashtags = SEO_HASHTAG_GROUPS.reduce((sum, g) => sum + g.tags.length, 0);

  return (
    <>
      {/* National Leadership & Institutional Oversight */}
      <section id="leadership" className="py-16 sm:py-20 bg-[#FAF7F2] border-t border-[#E6DED2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#52565E] mb-2">
                {lang === 'ur' ? 'قومی قیادت اور پالیسی نگرانی' : 'National Leadership & Oversight'}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#1D1F22] tracking-tight leading-[1.08]">
                Stewarding Pakistan’s youth &amp; agri finance
              </h2>
              <p className="mt-3 text-[15.5px] text-[#52565E]">
                Key federal offices and regulatory leadership overseeing subsidized credit frameworks and inclusive provincial outreach.
              </p>
            </div>
            <p className="text-[12px] text-[#6B6F76] max-w-xs md:text-right">
              Uses copyright-free institutional crests rather than third-party press portraits.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LEADERSHIP_OFFICES.map((leader) => (
              <div
                key={leader.code}
                className="bg-white border border-[#E5DDD0] rounded-3xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#1D1F22] flex items-center justify-center text-[#E5CFA9] font-mono font-semibold text-[12px] tracking-wider">
                    {leader.code}
                  </div>
                  <p className="mt-5 text-[12px] font-semibold text-[#52565E]">{leader.role}</p>
                  <h3 className="mt-1 font-display text-[24px] font-semibold text-[#1D1F22] leading-[1.15]">
                    {leader.incumbent}
                  </h3>
                  <p className="text-[13px] font-medium text-[#6B6F76] mt-0.5">{leader.office}</p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#52565E]">
                    {leader.mandate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Programme Indicators */}
      <section className="py-16 sm:py-20 bg-[#F6F2EC] border-t border-[#E6DED2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#52565E]">
              {lang === 'ur' ? 'ہماری کامیابیاں' : 'Programme Impact'}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-[#1D1F22] tracking-tight">
              Broad access across urban &amp; rural Pakistan
            </h2>
          </div>

          <div className="mt-10 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-11">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 text-center">
              {ACHIEVEMENTS.map((item, idx) => {
                const Icon = ACHIEVEMENT_ICONS[idx % ACHIEVEMENT_ICONS.length];
                return (
                  <div key={item.label} className="flex flex-col items-center">
                    <Icon className="w-7 h-7 text-[#1D1F22] mb-3" strokeWidth={1.35} />
                    <div className="font-display text-3xl sm:text-[38px] font-semibold text-[#1D1F22] tabular-nums tracking-tight leading-none">
                      {item.value}
                    </div>
                    <div className="mt-2 text-[14px] font-semibold text-[#1D1F22]">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#6B6F76]">{item.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Separate Right-to-Left Flowing Institutional Logos Marquee */}
      <PartnerLogosMarquee />

      {/* Final Apply Now Band with Live Flowing Silk Animation */}
      <section id="apply" className="relative overflow-hidden silk-canvas border-t border-[#E5DDD0] py-20 sm:py-24">
        <FlowWaves variant="section" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#52565E]">
            {settings.applicationsOpen ? 'Instant Portal Submission' : 'Applications Notice'}
          </p>
          <h2
            className="mt-3 font-display text-4xl sm:text-6xl font-medium text-[#1D1F22] tracking-tight leading-[1.05]"
            style={{ textWrap: 'balance' }}
          >
            Ready to submit your official application?
          </h2>
          <p className="mt-4 text-[16px] text-[#52565E] max-w-xl mx-auto leading-relaxed">
            Proceed directly to apply for youth business, shopkeeper, or agricultural financing on the official external portal.
          </p>

          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={onApplyNow}
              className="inline-flex items-center justify-center gap-2 h-13 px-10 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[16px] font-semibold transition-all shadow-[0_10px_26px_rgba(37,99,235,0.28)] cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'ur' ? 'ابھی درخواست دیں' : 'Apply Now'}</span>
              <ArrowUpRight className="w-5 h-5" strokeWidth={2.2} />
            </button>
          </div>
          <p className="mt-3.5 text-[12.5px] text-[#6B6F76]">
            {settings.applyPortalUrl
              ? `Redirects securely to ${settings.portalLinkLabel}`
              : 'External portal destination can be configured anytime in Admin System Settings.'}
          </p>
        </div>
      </section>

      {/* Collapsed / Hidden Separate Hashtags Section (expandable on demand; SEO tags remain active in page head) */}
      <section
        id="all-hashtags"
        aria-label="All loan, business loan, government loan, and agriculture scheme hashtags"
        className="bg-[#ECE6DC]/60 border-t border-[#DFD6C7]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setShowHashtags((prev) => !prev)}
            aria-expanded={showHashtags}
            aria-controls="hashtags-panel"
            className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
          >
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#52565E] group-hover:text-[#01411C] transition-colors">
              <Hash className="w-3.5 h-3.5 text-[#0F5C4D] shrink-0" />
              <span>
                {lang === 'ur'
                  ? `قرضہ اور کاروباری تلاش کے ٹیگز (${totalHashtags})`
                  : `Search Topics & Loan Hashtags (${totalHashtags})`}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F5C4D] shrink-0">
              <span>{showHashtags ? (lang === 'ur' ? 'چھپائیں' : 'Hide') : (lang === 'ur' ? 'دیکھیں' : 'Show')}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  showHashtags ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {showHashtags && (
            <div
              id="hashtags-panel"
              className="pb-8 pt-2 border-t border-[#DFD6C7]/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-5"
            >
              {SEO_HASHTAG_GROUPS.map((group) => (
                <div key={group.label} className="min-w-0">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#01411C]/65 mb-2">
                    {group.label}
                  </h3>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11.5px] leading-relaxed text-[#4B504D]/80">
                    {group.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectHashtag?.(hashtagToSearchTerm(tag))}
                        className="hover:text-[#01411C] hover:underline underline-offset-2 transition-colors text-left cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Deep Obsidian Luxury Footer */}
      <footer className="bg-[#15171A] text-white/80 py-11">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <PakistanFlag className="w-10 h-10 shrink-0" />
              <div>
                <p className="font-display text-xl font-semibold text-white leading-tight">
                  Digital Business Hub and Agriculture Finance Scheme
                </p>
                <p className="mt-0.5 text-[12.5px] text-white/60">
                  Helpline: <span className="font-mono text-white/90">{settings.helplinePhone}</span>
                  {' · '}
                  Email: <span className="text-white/90">{settings.helplineEmail}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/75">
              <a href="#shopkeepers" className="hover:text-white">Shop &amp; SME</a>
              <a href="#schemes" className="hover:text-white">Schemes</a>
              <a href="#calculator" className="hover:text-white">Calculator</a>
              <a href="#guidelines" className="hover:text-white">Guidelines</a>
              <a href="#tracker" className="hover:text-white">Track</a>
              <button
                type="button"
                onClick={onApplyNow}
                className="text-[#60A5FA] font-semibold hover:underline cursor-pointer"
              >
                Apply Now
              </button>
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-1 text-white/90 hover:text-[#E5CFA9] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
