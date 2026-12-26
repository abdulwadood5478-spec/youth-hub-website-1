import { LanguageMode, SystemSettings } from '../types';
import { ELIGIBILITY_RULES, TIER_OVERVIEW } from '../data/schemes';

interface GuidelinesSectionProps {
  lang: LanguageMode;
  settings: SystemSettings;
}

export function GuidelinesSection({ lang, settings }: GuidelinesSectionProps) {
  return (
    <section id="guidelines" className="py-16 sm:py-20 bg-[#F6F2EC] border-t border-[#E6DED2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#52565E] mb-2">
            {lang === 'ur' ? 'سرکاری رہنما اصول اور اہلیت کا معیار' : 'Official Government Guidelines'}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#1D1F22] tracking-tight leading-[1.08]">
            {lang === 'ur'
              ? 'تین درجاتی مالیاتی ڈھانچہ اور شرائط'
              : '3-tier structure & eligibility rules'}
          </h2>
          <p className="mt-3 text-[15.5px] text-[#52565E]">
            Structured in accordance with Pakistan’s Youth Business &amp; Agriculture Loan Scheme framework supervised by participating banks.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIER_OVERVIEW.map((tier) => {
            const liveRate = settings.tierRates[tier.rateKey];
            return (
              <div
                key={tier.tier}
                className="bg-white border border-[#E5DDD0] rounded-3xl p-7 flex flex-col"
              >
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[#1D1F22]">{tier.tier}</span>
                  <span className="font-mono font-semibold text-[#0F5C4D] tabular-nums">
                    {liveRate === 0 ? '0% Markup' : `${liveRate}% Fixed`}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[28px] font-semibold text-[#1D1F22] leading-tight">
                  {tier.name}
                </h3>
                <p className="mt-1 font-mono text-[15px] font-semibold text-[#2563EB] tabular-nums">
                  {tier.range}
                </p>
                <p className="mt-3 text-[14px] text-[#52565E] leading-relaxed flex-1">
                  {tier.idealFor}
                </p>
                <dl className="mt-5 pt-4 border-t border-[#EFE9DF] space-y-2 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B6F76]">Tenure</dt>
                    <dd className="font-medium text-[#1D1F22]">{tier.tenure}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B6F76]">Grace Period</dt>
                    <dd className="font-medium text-[#1D1F22]">{tier.grace}</dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-[#6B6F76] text-[12px]">Security / Collateral</dt>
                    <dd className="text-[#3D4047] mt-0.5 leading-snug">{tier.security}</dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-[#6B6F76] text-[12px]">Equity Requirement</dt>
                    <dd className="text-[#3D4047] mt-0.5">{tier.equity}</dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        <div className="mt-14">
          <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1D1F22]">
            Official Eligibility Rules
          </h3>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-[#D8CFC2]">
            {ELIGIBILITY_RULES.map((rule, idx) => (
              <div
                key={rule.title}
                className="py-5 border-b border-[#D8CFC2] flex items-start gap-4"
              >
                <span className="font-mono text-[13px] font-semibold text-[#52565E] pt-0.5 tabular-nums shrink-0">
                  0{idx + 1}
                </span>
                <div>
                  <h4 className="font-display text-[21px] font-semibold text-[#1D1F22] leading-snug">
                    {rule.title}
                  </h4>
                  <p className="mt-1 text-[14px] text-[#52565E] leading-relaxed">
                    {rule.detail}
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium text-[#0F5C4D]">
                    {rule.tierNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
