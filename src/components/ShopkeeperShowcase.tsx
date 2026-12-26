import { Calculator, ArrowUpRight } from 'lucide-react';
import { LanguageMode, ShopkeeperOption, SystemSettings } from '../types';
import { SHOPKEEPER_OPTIONS } from '../data/schemes';
import { SmartImage } from './SmartImage';

interface ShopkeeperShowcaseProps {
  lang: LanguageMode;
  settings: SystemSettings;
  onSimulateShop: (option: ShopkeeperOption) => void;
  onApplyNow: () => void;
}

export function ShopkeeperShowcase({
  lang,
  settings,
  onSimulateShop,
  onApplyNow,
}: ShopkeeperShowcaseProps) {
  const getRateLabel = (tier: ShopkeeperOption['tier']) => {
    const r =
      tier === 'Tier 1'
        ? settings.tierRates.tier1Rate
        : tier === 'Tier 2'
        ? settings.tierRates.tier2Rate
        : settings.tierRates.tier3Rate;
    return r === 0 ? '0% Markup' : `${r}% Fixed`;
  };

  return (
    <section
      id="shopkeepers"
      className="relative overflow-hidden py-16 sm:py-20 pak-startup-bg border-t border-[#C5A059]/35"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/image_a1c9a587.png"
          alt=""
          className="w-full h-full object-cover object-center scale-[1.58] opacity-70"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, rgba(1,52,24,0.82) 0%, rgba(11,88,48,0.52) 48%, rgba(247,244,234,0.72) 100%)',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#F4E2B5] mb-2">
              {lang === 'ur' ? 'دکاندار اور چھوٹے کاروباری قرضے' : 'Retail & Local Commerce Track'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.08] drop-shadow-[0_2px_12px_rgba(0,0,0,0.22)]">
              {lang === 'ur'
                ? 'دکانداروں، بیکری اور چھوٹے کاروبار کے لیے آسان فنانس'
                : 'Built for shopkeepers & everyday businesses'}
            </h2>
            <p className="mt-3 text-[15.5px] text-white/90">
              Working capital and equipment financing for grocery stores, mobile repair counters, bakeries, cafés, and community pharmacies.
            </p>
          </div>
          <button
            type="button"
            onClick={onApplyNow}
            className="inline-flex items-center gap-1.5 h-11 px-6 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer shadow-[0_6px_18px_rgba(37,99,235,0.35)]"
          >
            <span>Apply Now</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SHOPKEEPER_OPTIONS.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col bg-white border border-[#E5DDD0] rounded-3xl overflow-hidden hover:border-[#1D1F22]/40 transition-colors"
            >
              <div className="aspect-[4/3] bg-[#EAE3D8] overflow-hidden">
                <SmartImage
                  src={item.image}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>

              <div className="flex flex-col flex-1 p-5">
                <div className="text-[12px] text-[#52565E] flex items-center gap-1.5">
                  <span className="font-semibold text-[#1D1F22]">{item.tier}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium tabular-nums">{getRateLabel(item.tier)}</span>
                </div>

                <h3 className="mt-2 font-display font-semibold text-[22px] text-[#1D1F22] leading-[1.15]">
                  {lang === 'ur' ? (
                    <span className="urdu-font text-[18px] leading-[1.8]">{item.urduTitle}</span>
                  ) : (
                    item.title
                  )}
                </h3>

                <p className="mt-2 text-[13.5px] text-[#52565E] leading-relaxed flex-1">
                  {item.summary}
                </p>

                <div className="mt-4 pt-3.5 border-t border-[#EFE9DF]">
                  <div className="flex items-baseline justify-between text-[13px]">
                    <span className="text-[#6B6F76]">Range</span>
                    <span className="font-mono font-semibold text-[#1D1F22] tabular-nums">
                      {item.amountRange}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#6B6F76]">{item.highlights}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSimulateShop(item)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 h-10 rounded-full bg-[#F1ECE4] hover:bg-[#1D1F22] text-[#1D1F22] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Calculate Plan</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
