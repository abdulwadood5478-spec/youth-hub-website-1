import { ArrowRight } from 'lucide-react';
import { SystemSettings } from '../types';

interface GlassPanelsShowcaseProps {
  settings: SystemSettings;
  onApplyNow: () => void;
  onOpenCalculator: () => void;
  onJumpTo: (id: string) => void;
}

export function GlassPanelsShowcase({
  settings,
  onApplyNow,
  onOpenCalculator,
  onJumpTo,
}: GlassPanelsShowcaseProps) {
  return (
    <section
      aria-label="Financing Overview Showcase"
      className="bg-[#F6F2EC] py-10 sm:py-16 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2
            className="font-display text-3xl sm:text-5xl font-medium text-[#1D1F22] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Every tier, every harvest, at a glance
          </h2>
          <p className="mt-3 text-[15px] text-[#52565E]">
            A transparent financing view tailored for Pakistan’s young entrepreneurs, shopkeepers, and farmers.
          </p>
        </div>

        {/* 5-Panel Stepped Dark Glass Showcase */}
        <div className="no-scrollbar flex lg:justify-center items-center gap-3.5 lg:gap-0 overflow-x-auto pb-4 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory">
          {/* Panel 1: Markup Advantage (Amethyst Glass) */}
          <button
            type="button"
            onClick={onOpenCalculator}
            className="snap-center shrink-0 w-[235px] sm:w-[245px] lg:w-[215px] xl:w-[235px] h-[410px] rounded-[26px] p-5 text-left text-white flex flex-col justify-between transition-transform duration-300 hover:-translate-y-2 lg:-mr-4 z-10 cursor-pointer border border-white/10 shadow-[0_24px_50px_rgba(20,12,28,0.28)]"
            style={{
              background:
                'linear-gradient(175deg, #432856 0%, #211829 45%, #17151A 100%)',
            }}
          >
            <div>
              <div className="flex items-center justify-between text-[11.5px] text-white/70">
                <span>Markup Rate</span>
                <span className="font-mono">Fixed</span>
              </div>
              <p className="mt-4 font-display text-[22px] leading-tight text-white">
                Subsidized low rates
              </p>
              <svg viewBox="0 0 190 95" className="w-full mt-5 overflow-visible" aria-hidden="true">
                <line x1="0" y1="22" x2="190" y2="22" stroke="white" strokeOpacity="0.1" strokeDasharray="3 4" />
                <line x1="0" y1="52" x2="190" y2="52" stroke="white" strokeOpacity="0.1" strokeDasharray="3 4" />
                <line x1="0" y1="82" x2="190" y2="82" stroke="white" strokeOpacity="0.1" strokeDasharray="3 4" />
                <polyline
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="1.8"
                  points="6,26 42,24 78,44 114,52 150,74 184,78"
                />
                {[[6, 26], [42, 24], [78, 44], [114, 52], [150, 74], [184, 78]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="3" fill="#FFFFFF" />
                ))}
              </svg>
              <div className="mt-1 flex justify-between text-[10px] font-mono text-white/55">
                <span>Mkt</span>
                <span>T3</span>
                <span>T2</span>
                <span>T1</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-3.5 text-[12px]">
              <div className="flex justify-between text-white/80">
                <span>Tier 1 Micro</span>
                <span className="font-mono font-semibold text-white">{settings.tierRates.tier1Rate}%</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Tier 2 Small</span>
                <span className="font-mono font-semibold text-white">{settings.tierRates.tier2Rate}%</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Tier 3 SME</span>
                <span className="font-mono font-semibold text-white">{settings.tierRates.tier3Rate}%</span>
              </div>
            </div>
          </button>

          {/* Panel 2: Eligibility Radar (Warm Obsidian Bronze) */}
          <button
            type="button"
            onClick={() => onJumpTo('guidelines')}
            className="snap-center shrink-0 w-[245px] sm:w-[255px] lg:w-[228px] xl:w-[248px] h-[465px] rounded-[26px] p-5 text-left text-white flex flex-col justify-between transition-transform duration-300 hover:-translate-y-2 lg:-mr-5 z-20 cursor-pointer border border-white/10 shadow-[0_26px_55px_rgba(24,18,16,0.34)]"
            style={{
              background:
                'linear-gradient(175deg, #4E3C35 0%, #241F1E 48%, #161515 100%)',
            }}
          >
            <div>
              <div className="text-[11.5px] text-white/70 text-center">Eligibility Radar</div>
              <h3 className="mt-4 font-display text-[25px] leading-tight text-white">
                Inclusive by design
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-white/70">
                Pakistani CNIC holders aged 21–45, with 18–45 age relaxation for IT and e-commerce founders.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="mx-auto w-5 h-5 rounded-full bg-[#3A6A87] block" />
                  <span className="mt-1.5 block text-[10.5px] text-white/75">Tier 1</span>
                </div>
                <div>
                  <span className="mx-auto w-5 h-5 rounded-full bg-[#6B6D52] block" />
                  <span className="mt-1.5 block text-[10.5px] text-white/75">Tier 2</span>
                </div>
                <div>
                  <span className="mx-auto w-6 h-6 rounded-full bg-[#C98E76] ring-4 ring-[#C98E76]/25 block -mt-0.5" />
                  <span className="mt-1.5 block text-[10.5px] text-white font-medium">25% Women</span>
                </div>
              </div>

              <div className="mt-5 rounded-full border border-white/30 py-2 text-center text-[12px] font-medium text-white/95">
                View Official Criteria
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-white/55">Age Limit</span>
                <span className="font-mono text-[13px] font-semibold">18 – 45 yrs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-white/55">Equity T1</span>
                <span className="font-mono text-[13px] font-semibold text-[#E5B89E]">0% req.</span>
              </div>
            </div>
          </button>

          {/* Panel 3: CENTER TALL HERO — Financing Overview */}
          <div
            className="snap-center shrink-0 w-[280px] sm:w-[295px] lg:w-[275px] xl:w-[298px] h-[530px] rounded-[30px] p-6 text-white flex flex-col justify-between z-30 border border-white/15 shadow-[0_32px_75px_rgba(14,26,38,0.42)] relative overflow-hidden"
            style={{
              background:
                'linear-gradient(175deg, #436486 0%, #2C3E4A 38%, #2E3422 72%, #191B17 100%)',
            }}
          >
            {/* Subtle luminous hill scrim */}
            <div
              className="absolute inset-x-0 bottom-0 h-[55%] opacity-50 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 90% 60% at 50% 45%, rgba(196, 174, 102, 0.42), transparent 70%)',
              }}
              aria-hidden="true"
            />

            <div className="relative">
              <div className="flex items-center justify-between text-[12px] tracking-[0.2em] uppercase text-white/85">
                <span className="w-4" />
                <span className="font-mono">DYH · PAK</span>
                <span className="w-4" />
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                {[
                  { top: '500K', bot: 'Tier 1' },
                  { top: '1.5M', bot: 'Tier 2' },
                  { top: '7.5M', bot: 'Tier 3' },
                  { top: '25%', bot: 'Women' },
                ].map((stat) => (
                  <div key={stat.bot} className="flex flex-col items-center">
                    <div className="w-11 h-11 rounded-full border border-white/35 bg-white/10 backdrop-blur-sm flex items-center justify-center font-mono text-[11px] font-semibold">
                      {stat.top}
                    </div>
                    <span className="mt-1.5 text-[10.5px] text-white/75">{stat.bot}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative text-center my-auto pt-4">
              {/* Sweeping Radial Ceiling Arc */}
              <svg viewBox="0 0 220 72" className="w-[205px] mx-auto" aria-hidden="true">
                <path
                  d="M16 62 A105 90 0 0 1 204 62"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.22"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M16 62 A105 90 0 0 1 162 28"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/70 -mt-2">
                Financing Ceiling
              </p>
              <p className="mt-1 font-mono text-[32px] font-semibold tracking-tight tabular-nums leading-none">
                PKR 7.5M
              </p>
              <h3 className="mt-3 font-display text-[30px] leading-[1.08] font-medium">
                Making progress
              </h3>
              <p className="mt-2 text-[12.5px] text-white/75 max-w-[210px] mx-auto leading-relaxed">
                Flexible business, shopkeeper, and agricultural loans across Pakistan.
              </p>
            </div>

            <div className="relative flex justify-center">
              <button
                type="button"
                onClick={onApplyNow}
                className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-white/18 hover:bg-white text-white hover:text-[#1D1F22] border border-white/30 text-[13px] font-semibold backdrop-blur-md transition-colors cursor-pointer"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Panel 4: Tenure Curve (Deep Sapphire) */}
          <button
            type="button"
            onClick={onOpenCalculator}
            className="snap-center shrink-0 w-[245px] sm:w-[255px] lg:w-[228px] xl:w-[248px] h-[465px] rounded-[26px] p-5 text-left text-white flex flex-col justify-between transition-transform duration-300 hover:-translate-y-2 lg:-ml-5 z-20 cursor-pointer border border-white/10 shadow-[0_26px_55px_rgba(10,24,36,0.34)]"
            style={{
              background:
                'linear-gradient(175deg, #163649 0%, #0D1C26 52%, #0C1318 100%)',
            }}
          >
            <div>
              <div className="text-[11.5px] text-white/70 text-center">Tenure Planning</div>
              <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#59C3E1]">
                Flexible Horizon
              </p>
              <h3 className="mt-1.5 font-display text-[23px] leading-tight text-white">
                Balance tapers gently over 8 years.
              </h3>

              <svg viewBox="0 0 200 105" className="w-full mt-7" aria-hidden="true">
                <line x1="0" y1="28" x2="200" y2="28" stroke="white" strokeOpacity="0.1" />
                <line x1="0" y1="62" x2="200" y2="62" stroke="white" strokeOpacity="0.1" />
                <line x1="0" y1="92" x2="200" y2="92" stroke="white" strokeOpacity="0.1" />
                <path
                  d="M0 32 C65 32, 110 42, 150 68 C172 82, 188 90, 200 92"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <circle cx="150" cy="68" r="4" fill="#38BDF8" />
              </svg>
              <div className="mt-1 flex justify-between text-[10px] font-mono text-white/55">
                <span>Yr 1</span>
                <span>Yr 4</span>
                <span>Yr 8</span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3.5">
              <p className="text-[11px] uppercase tracking-wider text-white/55">Grace Period</p>
              <p className="mt-0.5 font-mono text-[15px] font-semibold text-white">
                Up to 12 <span className="text-[11px] text-[#59C3E1]">MONTHS</span>
              </p>
            </div>
          </button>

          {/* Panel 5: Harvest Cycles (Deep Pine) */}
          <button
            type="button"
            onClick={() => onJumpTo('schemes')}
            className="snap-center shrink-0 w-[235px] sm:w-[245px] lg:w-[215px] xl:w-[235px] h-[410px] rounded-[26px] p-5 text-left text-white flex flex-col justify-between transition-transform duration-300 hover:-translate-y-2 lg:-ml-4 z-10 cursor-pointer border border-white/10 shadow-[0_24px_50px_rgba(10,26,22,0.3)]"
            style={{
              background:
                'linear-gradient(175deg, #13443A 0%, #0E2320 48%, #0E1514 100%)',
            }}
          >
            <div>
              <div className="text-[11.5px] text-white/70 text-center">Harvest Cycles</div>
              <p className="mt-4 text-[11px] uppercase tracking-wider text-white/55">Repayment Window</p>
              <p className="mt-0.5 font-mono text-[24px] font-semibold tabular-nums">
                Rabi · Kharif
              </p>

              {/* Crisp stepped seasonal bar graphic echoing reference sleep stages */}
              <div className="mt-6 flex items-end justify-between gap-1.5 h-[108px] px-1">
                {[38, 86, 52, 96, 44, 78, 92, 56, 82].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md"
                    style={{
                      height: `${h}%`,
                      background:
                        i % 3 === 0
                          ? '#38BDF8'
                          : i % 3 === 1
                          ? '#2E9F8B'
                          : '#1E5F7A',
                    }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-mono text-white/55">
                <span>Apr</span>
                <span>Oct</span>
                <span>Apr</span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 text-[12px] text-white/80 flex items-center justify-between">
              <span>Agri Plans Table</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
