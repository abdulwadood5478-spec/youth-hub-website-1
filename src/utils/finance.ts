export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function formatShortPkr(amount: number): string {
  if (amount >= 1000000) {
    const m = amount / 1000000;
    return `PKR ${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `PKR ${Math.round(amount / 1000)}K`;
  }
  return `PKR ${Math.round(amount)}`;
}

export interface AmortizationRow {
  installmentNo: number;
  label: string;
  phase: 'Grace' | 'Repayment';
  openingBalance: number;
  principalPaid: number;
  markupPaid: number;
  totalPayment: number;
  closingBalance: number;
}

export interface LoanCalculationResult {
  installmentPayment: number;
  periodsPerYear: number;
  totalPeriods: number;
  gracePeriods: number;
  repaymentPeriods: number;
  totalMarkup: number;
  totalPayable: number;
  schedule: AmortizationRow[];
}

export function calculateLoanSchedule(params: {
  principal: number;
  annualRatePercent: number;
  tenureYears: number;
  graceMonths: number;
  frequency: 'monthly' | 'quarterly' | 'semi-annual';
}): LoanCalculationResult {
  const principal = Math.max(50000, Math.min(7500000, params.principal));
  const annualRate = Math.max(0, Math.min(25, params.annualRatePercent)) / 100;
  const tenureYears = Math.max(1, Math.min(8, params.tenureYears));
  const periodsPerYear =
    params.frequency === 'monthly' ? 12 : params.frequency === 'quarterly' ? 4 : 2;
  const totalPeriods = Math.round(tenureYears * periodsPerYear);
  const monthsPerPeriod = 12 / periodsPerYear;
  const gracePeriods = Math.min(
    Math.floor(Math.max(0, params.graceMonths) / monthsPerPeriod),
    Math.max(0, totalPeriods - 1)
  );
  const repaymentPeriods = Math.max(1, totalPeriods - gracePeriods);
  const periodicRate = annualRate / periodsPerYear;

  let regularInstallment = 0;
  if (periodicRate === 0) {
    regularInstallment = principal / repaymentPeriods;
  } else {
    const factor = Math.pow(1 + periodicRate, repaymentPeriods);
    regularInstallment = (principal * periodicRate * factor) / (factor - 1);
  }

  let balance = principal;
  let totalMarkup = 0;
  let totalPayable = 0;
  const schedule: AmortizationRow[] = [];

  for (let i = 1; i <= totalPeriods; i++) {
    const isGrace = i <= gracePeriods;
    const openingBalance = balance;
    const markupPaid = openingBalance * periodicRate;
    let principalPaid = 0;
    let totalPayment = 0;

    if (isGrace) {
      // Grace period: markup-only servicing (0 for Tier 1 interest-free)
      principalPaid = 0;
      totalPayment = markupPaid;
    } else if (i === totalPeriods) {
      principalPaid = openingBalance;
      totalPayment = principalPaid + markupPaid;
    } else {
      totalPayment = regularInstallment;
      principalPaid = Math.min(openingBalance, Math.max(0, totalPayment - markupPaid));
    }

    balance = Math.max(0, openingBalance - principalPaid);
    totalMarkup += markupPaid;
    totalPayable += totalPayment;

    const unitPrefix =
      params.frequency === 'monthly'
        ? `Month ${i}`
        : params.frequency === 'quarterly'
        ? `Q${i} (Yr ${Math.ceil(i / 4)})`
        : `Harvest ${i} (Yr ${Math.ceil(i / 2)})`;

    schedule.push({
      installmentNo: i,
      label: unitPrefix,
      phase: isGrace ? 'Grace' : 'Repayment',
      openingBalance,
      principalPaid,
      markupPaid,
      totalPayment,
      closingBalance: balance,
    });
  }

  return {
    installmentPayment: regularInstallment,
    periodsPerYear,
    totalPeriods,
    gracePeriods,
    repaymentPeriods,
    totalMarkup,
    totalPayable,
    schedule,
  };
}

export function exportScheduleCsv(rows: AmortizationRow[], filename = 'dyh-loan-schedule.csv') {
  const header = [
    'Installment',
    'Period',
    'Phase',
    'Opening Balance (PKR)',
    'Principal (PKR)',
    'Markup (PKR)',
    'Total Payment (PKR)',
    'Closing Balance (PKR)',
  ];
  const lines = rows.map((r) => [
    r.installmentNo,
    `"${r.label}"`,
    r.phase,
    Math.round(r.openingBalance),
    Math.round(r.principalPaid),
    Math.round(r.markupPaid),
    Math.round(r.totalPayment),
    Math.round(r.closingBalance),
  ]);
  const csv = [header.join(','), ...lines.map((l) => l.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
