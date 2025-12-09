export const RENOVATION_RATES = {
  light: 35,
  mid: 75,
  full: 150
} as const;

export type RenovationLevel = 'light' | 'mid' | 'full' | 'custom';

export const RENOVATION_LABELS: Record<RenovationLevel, string> = {
  light: 'Light',
  mid: 'Mid',
  full: 'Full',
  custom: 'Custom'
};

export const RENOVATION_DESCRIPTIONS: Record<RenovationLevel, string> = {
  light: 'Cosmetic updates, paint, fixtures',
  mid: 'Kitchen, bath updates, flooring',
  full: 'Complete renovation, structural',
  custom: 'Enter your own renovation budget'
};

export function calculateRenovationBudget(sqft: number, level: RenovationLevel, customRate?: number): number {
  if (level === 'custom' && customRate) {
    return Math.round(sqft * customRate);
  }
  const rate = RENOVATION_RATES[level as keyof typeof RENOVATION_RATES] || 75;
  return Math.round(sqft * rate);
}

export function calculateTotalHoldingCosts(
  annualPropertyTax: number,
  monthlyInsurance: number,
  monthlyHoa: number,
  constructionMonths: number,
  daysOnMarket: number
): number {
  const totalMonths = constructionMonths + (daysOnMarket / 30);
  const monthlyTax = annualPropertyTax / 12;
  return Math.round((monthlyTax + monthlyInsurance + monthlyHoa) * totalMonths);
}

export function calculateTotalInvestment(
  purchasePrice: number,
  renovationBudget: number,
  holdingCosts: number
): number {
  return purchasePrice + renovationBudget + holdingCosts;
}

export function calculateSellStrategy(
  arvMid: number,
  totalInvestment: number,
  realtorCommissionPct: number = 6,
  closingCostsPct: number = 2,
  stagingCost: number = 0
) {
  const realtorCommission = arvMid * (realtorCommissionPct / 100);
  const closingCosts = arvMid * (closingCostsPct / 100);
  const totalSellCosts = realtorCommission + closingCosts + stagingCost;
  const saleProceeds = arvMid - totalSellCosts;
  const netProfit = saleProceeds - totalInvestment;
  const roiPercent = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;

  return {
    realtorCommission: Math.round(realtorCommission),
    closingCosts: Math.round(closingCosts),
    totalSellCosts: Math.round(totalSellCosts),
    saleProceeds: Math.round(saleProceeds),
    netProfit: Math.round(netProfit),
    roiPercent: Math.round(roiPercent * 10) / 10
  };
}

export function calculateHoldStrategy(
  arvMid: number,
  totalInvestment: number,
  ltvTarget: number = 75,
  monthlyRent: number,
  monthlyMortgage: number,
  monthlyPropertyTax: number,
  monthlyInsurance: number,
  monthlyHoa: number,
  monthlyMaintenance: number = 100,
  vacancyReserve: number = 0
) {
  const maxLoan = arvMid * (ltvTarget / 100);
  const cashRecovered = maxLoan - totalInvestment;
  const equityPosition = arvMid - maxLoan;

  const totalMonthlyExpenses = monthlyMortgage + monthlyPropertyTax + monthlyInsurance + monthlyHoa + monthlyMaintenance + vacancyReserve;
  const monthlyCashflow = monthlyRent - totalMonthlyExpenses;
  const annualCashflow = monthlyCashflow * 12;

  const cashInDeal = Math.max(0, totalInvestment - maxLoan);
  const cashOnCash = cashInDeal > 0 ? (annualCashflow / cashInDeal) * 100 : Infinity;

  const noi = (monthlyRent * 12) - ((totalMonthlyExpenses - monthlyMortgage) * 12);
  const capRate = arvMid > 0 ? (noi / arvMid) * 100 : 0;

  return {
    maxLoan: Math.round(maxLoan),
    cashRecovered: Math.round(cashRecovered),
    equityPosition: Math.round(equityPosition),
    totalMonthlyExpenses: Math.round(totalMonthlyExpenses),
    monthlyCashflow: Math.round(monthlyCashflow),
    annualCashflow: Math.round(annualCashflow),
    cashOnCash: cashOnCash === Infinity ? 'Infinite' : Math.round(cashOnCash * 10) / 10,
    capRate: Math.round(capRate * 100) / 100,
    cashInDeal: Math.round(cashInDeal)
  };
}

export function calculateSTRStrategy(
  totalInvestment: number,
  nightlyRate: number,
  occupancyRate: number = 65,
  furnishingBudget: number = 15000,
  monthlyMortgage: number,
  monthlyPropertyTax: number,
  monthlyInsurance: number,
  monthlyUtilities: number = 150,
  monthlyInternet: number = 100,
  monthlySupplies: number = 200,
  cleaningFeePerStay: number = 100,
  managementFeePct: number = 20,
  platformFeePct: number = 3
) {
  const occupiedNightsPerMonth = 30 * (occupancyRate / 100);
  const avgStaysPerMonth = occupiedNightsPerMonth / 3;
  const grossMonthlyRevenue = nightlyRate * occupiedNightsPerMonth;

  const platformFees = grossMonthlyRevenue * (platformFeePct / 100);
  const managementFees = grossMonthlyRevenue * (managementFeePct / 100);
  const cleaningCosts = cleaningFeePerStay * avgStaysPerMonth;

  const fixedExpenses = monthlyMortgage + monthlyPropertyTax + monthlyInsurance + monthlyUtilities + monthlyInternet + monthlySupplies;

  const totalMonthlyExpenses = platformFees + managementFees + cleaningCosts + fixedExpenses;
  const monthlyNetIncome = grossMonthlyRevenue - totalMonthlyExpenses;
  const annualNetIncome = monthlyNetIncome * 12;

  const totalSTRInvestment = totalInvestment + furnishingBudget;
  const annualROI = totalSTRInvestment > 0 ? (annualNetIncome / totalSTRInvestment) * 100 : 0;

  return {
    occupiedNightsPerMonth: Math.round(occupiedNightsPerMonth),
    grossMonthlyRevenue: Math.round(grossMonthlyRevenue),
    platformFees: Math.round(platformFees),
    managementFees: Math.round(managementFees),
    cleaningCosts: Math.round(cleaningCosts),
    fixedExpenses: Math.round(fixedExpenses),
    totalMonthlyExpenses: Math.round(totalMonthlyExpenses),
    monthlyNetIncome: Math.round(monthlyNetIncome),
    annualNetIncome: Math.round(annualNetIncome),
    annualROI: Math.round(annualROI * 10) / 10,
    totalSTRInvestment: Math.round(totalSTRInvestment)
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

export function getROIColor(roi: number): string {
  if (roi >= 25) return '#7C9885';
  if (roi >= 15) return '#E4A853';
  return '#C97564';
}

export function calculateDataCompleteness(opportunity: any): number {
  const requiredFields = [
    'address', 'sqft', 'beds', 'baths', 'purchase_price',
    'arv_mid', 'renovation_level', 'exit_strategy'
  ];
  const filledFields = requiredFields.filter(field => {
    const value = opportunity[field];
    return value !== null && value !== undefined && value !== '' && value !== 0;
  });
  return Math.round((filledFields.length / requiredFields.length) * 100);
}
