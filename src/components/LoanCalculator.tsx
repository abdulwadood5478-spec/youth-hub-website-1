import { useEffect, useMemo, useState } from 'react';
import { Download, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LanguageMode, SystemSettings } from '../types';
import { calculateLoanSchedule, exportScheduleCsv, formatPkr } from '../utils/finance';

export interface CalculatorPreset {
  mode: 'business' | 'agriculture';
  amount: number;
  rate: number;
  tenureYears: number;
  graceMonths: number;
  frequency: 'monthly' | 'quarterly' | 'semi-annual';
  label: string;
}

interface LoanCalculatorProps {
  lang: LanguageMode;
  settings: SystemSettings;
  preset: CalculatorPreset | null;
  onClearPreset: () => void;
  onApplyNow: () => void;
  onStartTrackingWithAmount: (amount: number, tenureYears: number, label: string) => void;
}

const PAGE_SIZE = 8;

export function LoanCalculator({
  lang,
  settings,
  preset,
  onClearPreset,
  onApplyNow,
  onStartTrackingWithAmount,
}: LoanCalculatorProps) {
  const [mode, setMode] = useState<'business' | 'agriculture'>('business');
  const [amount, setAmount] = useState<number>(1000000);
  const [rate, setRate] = useState<number>(settings.tierRates.tier2Rate);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [graceMonths, setGraceMonths] = useState<number>(6);
  const [frequency, setFrequency] = useState<'monthly' | 'quarterly' | 'semi-annual'>('monthly');
  const [showSchedule, setShowSchedule] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (!preset) return;
    setMode(preset.mode);
    setAmount(preset.amount);
    setRate(preset.rate);
    setTenureYears(preset.tenureYears);
    setGraceMonths(preset.graceMonths);
    setFrequency(preset.frequency);
    setPage(0);
    onClearPreset();
  }, [preset, onClearPreset]);

  const selectTier = (tier: 1 | 2 | 3) => {
    if (tier === 1) {
      setAmount(Math.min(settings.tierRates.tier1Max, 500000));
      setRate(settings.tierRates.tier1Rate);
      setTenureYears(3);
      setGraceMonths(6);
    } else if (tier === 2) {
      setAmount(1200000);
      setRate(settings.tierRates.tier2Rate);
      setTenureYears(5);
      setGraceMonths(6);
    } else {
      setAmount(3500000);
      setRate(settings.tierRates.tier3Rate);
      setTenureYears(7);
      setGraceMonths(12);
    }
    setPage(0);
  };

  const handleModeSwitch = (nextMode: 'business' | 'agriculture') => {
    setMode(nextMode);
    if (nextMode === 'agriculture') {
      setFrequency('semi-annual');
      setGraceMonths(6);
    } else {
      setFrequency('monthly');
    }
    setPage(0);
  };

  const detectedTier =
    amount <= settings.tierRates.tier1Max
      ? 'Tier 1'
      : amount <= settings.tierRates.tier2Max
      ? 'Tier 2'
      : 'Tier 3';

  const result = useMemo(
    () =>
      calculateLoanSchedule({
        principal: amount,
        annualRatePercent: rate,
        tenureYears,
        graceMonths,
        frequency,
      }),
    [amount, rate, tenureYears, graceMonths, frequency]
  );

  const principalShare =
    result.totalPayable > 0 ? (amount / result.totalPayable) * 100 : 100;
  const markupShare = Math.max(0, 100 - principalShare);

  const totalPages = Math.ceil(result.schedule.length / PAGE_SIZE);
  const currentRows = result.schedule.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const frequencyLabel =
    frequency === 'monthly'
      ? 'Monthly Installment'
      : frequency === 'quarterly'
      ? 'Quarterly Installment'
      : 'Semi-Annual (Harvest) Installment';

  return (
    <section id="calculator" className="py-16 sm:py-20 bg-[#FAF7F2] border-t border-[#E6DED2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#52565E] mb-2">
            {lang === 'ur' ? 'انٹرایکٹو قرض کیلکولیٹر' : 'Interactive Repayment Planner'}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#1D1F22] tracking-tight leading-[1.08]">
            {lang === 'ur'
              ? 'کسانوں اور نوجوانوں کے لیے قرض کیلکولیٹر'
              : 'Loan calculator for farmers & youth'}
          </h2>
          <p className="mt-3 text-[15.5px] text-[#52565E]">
            Estimate monthly or harvest-linked installments with official 0%, 5%, and 7% fixed markup rates.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Controls Column */}
          <div className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex p-1 bg-[#F1ECE4] rounded-full">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('business')}
                  className={`px-4 py-2 text-[13.5px] font-semibold rounded-full transition-colors cursor-pointer ${
                    mode === 'business'
                      ? 'bg-[#1D1F22] text-white'
                      : 'text-[#52565E] hover:text-[#1D1F22]'
                  }`}
                >
                  Youth Business
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('agriculture')}
                  className={`px-4 py-2 text-[13.5px] font-semibold rounded-full transition-colors cursor-pointer ${
                    mode === 'agriculture'
                      ? 'bg-[#1D1F22] text-white'
                      : 'text-[#52565E] hover:text-[#1D1F22]'
                  }`}
                >
                  Farmer / Agri
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {([1, 2, 3] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => selectTier(tier)}
                    className={`px-3.5 py-1.5 text-[12px] font-semibold rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                      detectedTier === `Tier ${tier}`
                        ? 'border-[#1D1F22] bg-[#1D1F22] text-white'
                        : 'border-[#DDD4C6] text-[#52565E] hover:border-[#1D1F22]'
                    }`}
                  >
                    Tier {tier}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label htmlFor="calc-amount" className="text-[14px] font-semibold text-[#1D1F22]">
                  Financing Amount
                </label>
                <span className="font-mono text-[17px] font-semibold text-[#1D1F22] tabular-nums">
                  {formatPkr(amount)}
                </span>
              </div>
              <input
                id="calc-amount"
                type="range"
                min={50000}
                max={7500000}
                step={50000}
                value={amount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setAmount(val);
                  if (val <= settings.tierRates.tier1Max) setRate(settings.tierRates.tier1Rate);
                  else if (val <= settings.tierRates.tier2Max) setRate(settings.tierRates.tier2Rate);
                  else setRate(settings.tierRates.tier3Rate);
                  setPage(0);
                }}
                className="dyh-slider"
              />
              <div className="mt-2 flex justify-between text-[12px] text-[#6B6F76] font-mono tabular-nums">
                <span>PKR 50,000</span>
                <span>Tier 1: 500K · Tier 2: 1.5M</span>
                <span>PKR 7,500,000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <label htmlFor="calc-tenure" className="text-[14px] font-semibold text-[#1D1F22]">
                    Repayment Tenure
                  </label>
                  <span className="font-mono text-[15px] font-semibold text-[#1D1F22] tabular-nums">
                    {tenureYears} {tenureYears === 1 ? 'Year' : 'Years'}
                  </span>
                </div>
                <input
                  id="calc-tenure"
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => {
                    setTenureYears(Number(e.target.value));
                    setPage(0);
                  }}
                  className="dyh-slider"
                />
                <div className="mt-1.5 flex justify-between text-[12px] text-[#6B6F76] tabular-nums">
                  <span>1 Year</span>
                  <span>8 Years Max</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <label htmlFor="calc-rate" className="text-[14px] font-semibold text-[#1D1F22]">
                    Annual Markup Rate
                  </label>
                  <span className="font-mono text-[15px] font-semibold text-[#1D1F22] tabular-nums">
                    {rate}%
                  </span>
                </div>
                <input
                  id="calc-rate"
                  type="range"
                  min={0}
                  max={12}
                  step={0.5}
                  value={rate}
                  onChange={(e) => {
                    setRate(Number(e.target.value));
                    setPage(0);
                  }}
                  className="dyh-slider"
                />
                <div className="mt-1.5 flex justify-between text-[12px] text-[#6B6F76] tabular-nums">
                  <span>0%</span>
                  <span>5%</span>
                  <span>7%</span>
                  <span>12%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EFE9DF]">
              <div>
                <label htmlFor="calc-grace" className="block text-[13px] font-semibold text-[#3D4047] mb-1.5">
                  Grace Period
                </label>
                <select
                  id="calc-grace"
                  value={graceMonths}
                  onChange={(e) => {
                    setGraceMonths(Number(e.target.value));
                    setPage(0);
                  }}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DDD4C6] bg-[#FAF7F2] text-[13.5px] font-medium text-[#1D1F22] focus:outline-none focus:border-[#1D1F22] cursor-pointer"
                >
                  <option value={0}>0 Months (Immediate Repayment)</option>
                  <option value={6}>6 Months (Standard Grace)</option>
                  <option value={12}>12 Months (Harvest / Setup Grace)</option>
                </select>
              </div>
              <div>
                <label htmlFor="calc-freq" className="block text-[13px] font-semibold text-[#3D4047] mb-1.5">
                  Repayment Frequency
                </label>
                <select
                  id="calc-freq"
                  value={frequency}
                  onChange={(e) => {
                    setFrequency(e.target.value as 'monthly' | 'quarterly' | 'semi-annual');
                    setPage(0);
                  }}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DDD4C6] bg-[#FAF7F2] text-[13.5px] font-medium text-[#1D1F22] focus:outline-none focus:border-[#1D1F22] cursor-pointer"
                >
                  <option value="monthly">Monthly (Youth Business)</option>
                  <option value="quarterly">Quarterly (Dairy / Poultry)</option>
                  <option value="semi-annual">Semi-Annual (Harvest Cycle)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dark Obsidian Glass Results Panel echoing image_0fc4102e.png */}
          <div
            className="lg:col-span-5 rounded-3xl p-7 text-white flex flex-col justify-between shadow-[0_26px_60px_rgba(18,22,28,0.28)] border border-white/10"
            style={{
              background:
                'linear-gradient(165deg, #1E2B38 0%, #16181C 52%, #13241E 100%)',
            }}
          >
            <div>
              <div className="flex items-center justify-between text-[12px] text-white/70 font-medium">
                <span>
                  {detectedTier} · {mode === 'agriculture' ? 'Agricultural Plan' : 'Business Plan'}
                </span>
                <span className="tabular-nums font-mono">{result.repaymentPeriods} installments</span>
              </div>

              <div className="mt-6">
                <p className="text-[13px] text-white/70">{frequencyLabel}</p>
                <p className="mt-1 font-mono text-3xl sm:text-[42px] font-semibold text-white tabular-nums tracking-tight leading-tight">
                  {formatPkr(result.installmentPayment)}
                </p>
                {result.gracePeriods > 0 && (
                  <p className="mt-1.5 text-[12.5px] text-white/75">
                    During {graceMonths}-month grace period:{' '}
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {formatPkr(result.schedule[0]?.totalPayment ?? 0)}
                    </span>{' '}
                    per period.
                  </p>
                )}
              </div>

              <div className="mt-6">
                <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-white/15">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-300"
                    style={{ width: `${principalShare}%` }}
                  />
                  <div
                    className="h-full bg-[#C2A477] transition-all duration-300"
                    style={{ width: `${markupShare}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[12px] text-white/75">
                  <span className="tabular-nums">Principal: {principalShare.toFixed(1)}%</span>
                  <span className="tabular-nums text-[#E5CFA9]">Markup: {markupShare.toFixed(1)}%</span>
                </div>
              </div>

              <dl className="mt-6 pt-5 border-t border-white/12 space-y-2.5 text-[14px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-white/70">Principal Amount</dt>
                  <dd className="font-mono font-semibold text-white tabular-nums">
                    {formatPkr(amount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-white/70">Total Markup ({rate}% p.a.)</dt>
                  <dd className="font-mono font-semibold text-[#E5CFA9] tabular-nums">
                    {formatPkr(result.totalMarkup)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 pt-2.5 border-t border-white/12">
                  <dt className="font-semibold text-white">Total Payable</dt>
                  <dd className="font-mono font-bold text-[#38BDF8] tabular-nums">
                    {formatPkr(result.totalPayable)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onApplyNow}
                className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
              >
                <span>Apply Now</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onStartTrackingWithAmount(
                      amount,
                      tenureYears,
                      mode === 'agriculture' ? 'Agricultural Finance Plan' : 'Youth Business Finance Plan'
                    )
                  }
                  className="h-10 px-3 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Save to Tracker
                </button>
                <button
                  type="button"
                  onClick={() => exportScheduleCsv(result.schedule)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowSchedule((v) => !v)}
                className="mt-1 text-[13px] font-medium text-white/80 hover:text-white underline-offset-4 hover:underline text-center cursor-pointer"
              >
                {showSchedule ? 'Hide Amortization Schedule' : 'View Full Repayment Schedule'}
              </button>
            </div>
          </div>
        </div>

        {showSchedule && (
          <div className="mt-6 bg-white border border-[#E5DDD0] rounded-3xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#FAF7F2] border-b border-[#EAE3D8]">
              <h3 className="font-display text-xl font-semibold text-[#1D1F22]">
                Amortization Schedule ({result.schedule.length} Installments)
              </h3>
              <div className="flex items-center gap-2 text-[13px]">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#D8CFC2] bg-white disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-[#3D4047] tabular-nums">
                  {page + 1} / {Math.max(1, totalPages)}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#D8CFC2] bg-white disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#EAE3D8] text-[12px] font-semibold text-[#52565E]">
                    <th className="py-3 px-6">Period</th>
                    <th className="py-3 px-4">Phase</th>
                    <th className="py-3 px-4 text-right">Opening Balance</th>
                    <th className="py-3 px-4 text-right">Principal</th>
                    <th className="py-3 px-4 text-right">Markup</th>
                    <th className="py-3 px-4 text-right">Installment</th>
                    <th className="py-3 px-6 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE0] font-mono text-[13px] tabular-nums">
                  {currentRows.map((row) => (
                    <tr key={row.installmentNo} className={row.phase === 'Grace' ? 'bg-[#FAF7F2]' : ''}>
                      <td className="py-2.5 px-6 font-sans font-medium text-[#1D1F22]">{row.label}</td>
                      <td className="py-2.5 px-4 font-sans text-[12.5px] text-[#52565E]">{row.phase}</td>
                      <td className="py-2.5 px-4 text-right text-[#52565E]">{formatPkr(row.openingBalance)}</td>
                      <td className="py-2.5 px-4 text-right text-[#1D1F22]">{formatPkr(row.principalPaid)}</td>
                      <td className="py-2.5 px-4 text-right text-[#8A6D3B]">{formatPkr(row.markupPaid)}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#1D1F22]">{formatPkr(row.totalPayment)}</td>
                      <td className="py-2.5 px-6 text-right text-[#1D1F22]">{formatPkr(row.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
