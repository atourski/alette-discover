import { Opportunity } from './supabase';
import {
  formatCurrency,
  calculateSellStrategy,
  calculateHoldStrategy,
  calculateSTRStrategy,
  RENOVATION_LABELS
} from './dealCalculations';

export type ExportFormat = 'full' | 'summary' | 'overview';

export function generatePDFContent(opportunity: Opportunity, format: ExportFormat): string {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Investment Property Analysis - ${opportunity.address}</title>
  <style>
    @page {
      size: letter;
      margin: 0.5in;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif;
      font-size: 11pt;
      line-height: 1.5;
      color: #1C1917;
    }
    .page {
      page-break-after: always;
      padding: 0.5in;
    }
    .page:last-child {
      page-break-after: auto;
    }
    .cover {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      min-height: 9in;
    }
    .logo {
      font-family: 'Playfair Display', serif;
      font-size: 72pt;
      font-weight: 400;
      color: #C4745A;
      margin-bottom: 1in;
    }
    h1 {
      font-size: 24pt;
      font-weight: 600;
      color: #1C1917;
      margin-bottom: 0.5in;
    }
    h2 {
      font-size: 18pt;
      font-weight: 600;
      color: #C4745A;
      margin-bottom: 0.3in;
      padding-bottom: 0.1in;
      border-bottom: 2px solid #E6E2DE;
    }
    h3 {
      font-size: 14pt;
      font-weight: 600;
      color: #1C1917;
      margin-top: 0.25in;
      margin-bottom: 0.15in;
    }
    .subtitle {
      font-size: 14pt;
      color: #A8A29E;
      margin-bottom: 0.1in;
    }
    .date {
      font-size: 11pt;
      color: #A8A29E;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0.2in 0;
    }
    th {
      background-color: #FAF9F7;
      padding: 0.1in;
      text-align: left;
      font-weight: 600;
      border: 1px solid #E6E2DE;
    }
    td {
      padding: 0.1in;
      border: 1px solid #E6E2DE;
    }
    tr:nth-child(even) td {
      background-color: #FAF9F7;
    }
    .highlight-box {
      background-color: #C4745A10;
      border-left: 4px solid #C4745A;
      padding: 0.2in;
      margin: 0.2in 0;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.2in;
    }
    .metric-row {
      display: flex;
      justify-content: space-between;
      padding: 0.05in 0;
    }
    .metric-label {
      color: #A8A29E;
    }
    .metric-value {
      font-weight: 600;
    }
    .text-right {
      text-align: right;
    }
    .text-center {
      text-align: center;
    }
    .mb-small { margin-bottom: 0.1in; }
    .mb-medium { margin-bottom: 0.2in; }
    .mt-small { margin-top: 0.1in; }
    .section-divider {
      border-top: 1px solid #E6E2DE;
      margin: 0.2in 0;
    }
    .badge {
      display: inline-block;
      padding: 0.05in 0.15in;
      background-color: #C4745A10;
      color: #C4745A;
      border-radius: 0.2in;
      font-size: 10pt;
      font-weight: 600;
    }
  </style>
</head>
<body>
  ${generateCoverPage(opportunity, today)}
  ${generateExecutiveSummary(opportunity)}
  ${format !== 'overview' ? generateAcquisitionDetails(opportunity) : ''}
  ${format !== 'overview' ? generateRenovationScope(opportunity) : ''}
  ${format === 'full' ? generateFinancialProjections(opportunity) : ''}
  ${format === 'full' ? generateExitAnalysis(opportunity) : ''}
  ${format === 'full' && opportunity.exit_strategy !== 'sell' ? generateStrategySpecificPages(opportunity) : ''}
</body>
</html>
  `;

  return html;
}

function generateCoverPage(opportunity: Opportunity, today: string): string {
  return `
<div class="page cover">
  <div class="logo">A</div>
  <h1>Investment Property Analysis</h1>
  <div class="subtitle">${opportunity.address}</div>
  <div class="date">Prepared ${today}</div>
</div>
  `;
}

function generateExecutiveSummary(opportunity: Opportunity): string {
  const sellCalcs = calculateSellStrategy(opportunity.arv_mid, opportunity.total_investment);
  const strategyLabel = opportunity.exit_strategy === 'sell' ? 'Sell' :
                        opportunity.exit_strategy === 'hold' ? 'Hold' : 'STR';

  let returnMetric = '';
  let timelineText = '';

  if (opportunity.exit_strategy === 'sell') {
    returnMetric = `${sellCalcs.roiPercent.toFixed(1)}% ROI`;
    timelineText = `${opportunity.construction_months} months construction + ${opportunity.days_on_market} days marketing`;
  } else if (opportunity.exit_strategy === 'hold') {
    returnMetric = `${opportunity.hold_cash_on_cash}% Cash-on-Cash`;
    timelineText = `${opportunity.construction_months} months to stabilization`;
  } else {
    returnMetric = `${opportunity.str_annual_roi.toFixed(1)}% Annual ROI`;
    timelineText = `${opportunity.construction_months} months setup + furnishing`;
  }

  return `
<div class="page">
  <h2>Executive Summary</h2>

  <h3>Property Overview</h3>
  <table>
    <tr>
      <td class="metric-label">Address</td>
      <td class="metric-value">${opportunity.address}</td>
    </tr>
    <tr>
      <td class="metric-label">Bedrooms / Bathrooms</td>
      <td class="metric-value">${opportunity.beds} bed / ${opportunity.baths} bath</td>
    </tr>
    <tr>
      <td class="metric-label">Square Footage</td>
      <td class="metric-value">${opportunity.sqft.toLocaleString()} sqft</td>
    </tr>
    ${opportunity.year_built ? `
    <tr>
      <td class="metric-label">Year Built</td>
      <td class="metric-value">${opportunity.year_built}</td>
    </tr>
    ` : ''}
    <tr>
      <td class="metric-label">Renovation Level</td>
      <td class="metric-value">${RENOVATION_LABELS[opportunity.renovation_level]} (${formatCurrency(opportunity.renovation_rate_per_sqft)}/sqft)</td>
    </tr>
  </table>

  <h3>Investment Highlights</h3>
  <div class="highlight-box">
    <div class="metric-row">
      <span class="metric-label">Purchase Price:</span>
      <span class="metric-value">${formatCurrency(opportunity.purchase_price)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Renovation Budget:</span>
      <span class="metric-value">${formatCurrency(opportunity.est_renovation_budget)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Holding Costs:</span>
      <span class="metric-value">${formatCurrency(opportunity.total_holding_costs)}</span>
    </div>
    <div class="section-divider"></div>
    <div class="metric-row">
      <span class="metric-label"><strong>Total Investment:</strong></span>
      <span class="metric-value"><strong>${formatCurrency(opportunity.total_investment)}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label">After Repair Value (ARV):</span>
      <span class="metric-value">${formatCurrency(opportunity.arv_mid)}</span>
    </div>
    <div class="section-divider"></div>
    <div class="metric-row">
      <span class="metric-label"><strong>Exit Strategy:</strong></span>
      <span class="metric-value"><strong>${strategyLabel}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Expected Return:</strong></span>
      <span class="metric-value"><strong>${returnMetric}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Timeline:</span>
      <span class="metric-value">${timelineText}</span>
    </div>
  </div>
</div>
  `;
}

function generateAcquisitionDetails(opportunity: Opportunity): string {
  return `
<div class="page">
  <h2>Acquisition Details</h2>

  <h3>Purchase Information</h3>
  <table>
    <tr>
      <td class="metric-label">Purchase Price</td>
      <td class="metric-value text-right">${formatCurrency(opportunity.purchase_price)}</td>
    </tr>
    <tr>
      <td class="metric-label">Deal Source</td>
      <td class="metric-value">${opportunity.deal_source || 'Not specified'}</td>
    </tr>
    <tr>
      <td class="metric-label">Market/Neighborhood</td>
      <td class="metric-value">${opportunity.market_neighborhood || 'Not specified'}</td>
    </tr>
  </table>

  <h3>Market Analysis</h3>
  <table>
    <tr>
      <th>Valuation Range</th>
      <th class="text-right">Value</th>
    </tr>
    <tr>
      <td>ARV - Low Estimate</td>
      <td class="text-right">${formatCurrency(opportunity.arv_low)}</td>
    </tr>
    <tr>
      <td>ARV - Mid Estimate (Target)</td>
      <td class="text-right">${formatCurrency(opportunity.arv_mid)}</td>
    </tr>
    <tr>
      <td>ARV - High Estimate</td>
      <td class="text-right">${formatCurrency(opportunity.arv_high)}</td>
    </tr>
  </table>

  ${opportunity.notes ? `
    <h3>Additional Notes</h3>
    <p>${opportunity.notes}</p>
  ` : ''}
</div>
  `;
}

function generateRenovationScope(opportunity: Opportunity): string {
  const costPerSqft = opportunity.renovation_rate_per_sqft;

  return `
<div class="page">
  <h2>Renovation Scope</h2>

  <h3>Renovation Overview</h3>
  <table>
    <tr>
      <td class="metric-label">Renovation Level</td>
      <td class="metric-value">${RENOVATION_LABELS[opportunity.renovation_level]}</td>
    </tr>
    <tr>
      <td class="metric-label">Cost per Square Foot</td>
      <td class="metric-value">${formatCurrency(costPerSqft)}/sqft</td>
    </tr>
    <tr>
      <td class="metric-label">Total Square Footage</td>
      <td class="metric-value">${opportunity.sqft.toLocaleString()} sqft</td>
    </tr>
    <tr>
      <td class="metric-label"><strong>Total Renovation Budget</strong></td>
      <td class="metric-value"><strong>${formatCurrency(opportunity.est_renovation_budget)}</strong></td>
    </tr>
    <tr>
      <td class="metric-label">Construction Timeline</td>
      <td class="metric-value">${opportunity.construction_months} months</td>
    </tr>
  </table>

  <h3>Estimated Budget Allocation</h3>
  <table>
    <tr>
      <th>Category</th>
      <th class="text-right">Percentage</th>
      <th class="text-right">Amount</th>
    </tr>
    <tr>
      <td>Structural & Foundation</td>
      <td class="text-right">15%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.15)}</td>
    </tr>
    <tr>
      <td>Kitchen</td>
      <td class="text-right">20%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.20)}</td>
    </tr>
    <tr>
      <td>Bathrooms</td>
      <td class="text-right">15%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.15)}</td>
    </tr>
    <tr>
      <td>Flooring</td>
      <td class="text-right">12%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.12)}</td>
    </tr>
    <tr>
      <td>Paint & Finishes</td>
      <td class="text-right">10%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.10)}</td>
    </tr>
    <tr>
      <td>Exterior & Landscaping</td>
      <td class="text-right">8%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.08)}</td>
    </tr>
    <tr>
      <td>Systems (HVAC, Plumbing, Electrical)</td>
      <td class="text-right">10%</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget * 0.10)}</td>
    </tr>
    <tr>
      <td><strong>Contingency Reserve</strong></td>
      <td class="text-right"><strong>10%</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.est_renovation_budget * 0.10)}</strong></td>
    </tr>
  </table>
</div>
  `;
}

function generateFinancialProjections(opportunity: Opportunity): string {
  const monthlyTax = opportunity.annual_property_tax / 12;
  const totalHoldMonths = opportunity.construction_months + (opportunity.days_on_market / 30);
  const monthlyHoldingCost = monthlyTax + opportunity.monthly_insurance + opportunity.monthly_hoa;

  return `
<div class="page">
  <h2>Financial Projections</h2>

  <h3>Sources & Uses of Funds</h3>
  <table>
    <tr>
      <th colspan="2" style="background-color: #C4745A; color: white;">SOURCES</th>
    </tr>
    <tr>
      <td>Cash/Equity Required</td>
      <td class="text-right">${formatCurrency(opportunity.total_investment * 0.25)}</td>
    </tr>
    <tr>
      <td>Loan Amount (Estimated 75% LTC)</td>
      <td class="text-right">${formatCurrency(opportunity.total_investment * 0.75)}</td>
    </tr>
    <tr>
      <td><strong>Total Sources</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.total_investment)}</strong></td>
    </tr>
    <tr>
      <th colspan="2" style="background-color: #C4745A; color: white;">USES</th>
    </tr>
    <tr>
      <td>Purchase Price</td>
      <td class="text-right">${formatCurrency(opportunity.purchase_price)}</td>
    </tr>
    <tr>
      <td>Renovation Budget</td>
      <td class="text-right">${formatCurrency(opportunity.est_renovation_budget)}</td>
    </tr>
    <tr>
      <td>Holding Costs</td>
      <td class="text-right">${formatCurrency(opportunity.total_holding_costs)}</td>
    </tr>
    <tr>
      <td><strong>Total Uses</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.total_investment)}</strong></td>
    </tr>
  </table>

  <h3>Holding Costs Breakdown</h3>
  <table>
    <tr>
      <td class="metric-label">Property Taxes (monthly)</td>
      <td class="text-right">${formatCurrency(monthlyTax)}</td>
    </tr>
    <tr>
      <td class="metric-label">Insurance (monthly)</td>
      <td class="text-right">${formatCurrency(opportunity.monthly_insurance)}</td>
    </tr>
    <tr>
      <td class="metric-label">HOA (monthly)</td>
      <td class="text-right">${formatCurrency(opportunity.monthly_hoa)}</td>
    </tr>
    <tr>
      <td class="metric-label"><strong>Total Monthly Holding Cost</strong></td>
      <td class="text-right"><strong>${formatCurrency(monthlyHoldingCost)}</strong></td>
    </tr>
    <tr>
      <td class="metric-label">Construction Period</td>
      <td class="text-right">${opportunity.construction_months} months</td>
    </tr>
    <tr>
      <td class="metric-label">Marketing Period</td>
      <td class="text-right">${opportunity.days_on_market} days</td>
    </tr>
    <tr>
      <td class="metric-label"><strong>Total Holding Period</strong></td>
      <td class="text-right"><strong>${totalHoldMonths.toFixed(1)} months</strong></td>
    </tr>
    <tr>
      <td class="metric-label"><strong>Total Holding Costs</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.total_holding_costs)}</strong></td>
    </tr>
  </table>
</div>
  `;
}

function generateExitAnalysis(opportunity: Opportunity): string {
  if (opportunity.exit_strategy === 'sell') {
    return generateSellExitAnalysis(opportunity);
  } else if (opportunity.exit_strategy === 'hold') {
    return generateHoldExitAnalysis(opportunity);
  } else {
    return generateSTRExitAnalysis(opportunity);
  }
}

function generateSellExitAnalysis(opportunity: Opportunity): string {
  const sellCalcs = calculateSellStrategy(opportunity.arv_mid, opportunity.total_investment);
  const totalMonths = opportunity.construction_months + (opportunity.days_on_market / 30);
  const annualizedROI = (sellCalcs.roiPercent / totalMonths) * 12;

  return `
<div class="page">
  <h2>Exit Strategy: Traditional Sale</h2>

  <h3>Sale Projections</h3>
  <table>
    <tr>
      <td>Expected Sale Price (ARV)</td>
      <td class="text-right">${formatCurrency(opportunity.arv_mid)}</td>
    </tr>
    <tr>
      <td>Less: Realtor Commission (6%)</td>
      <td class="text-right">-${formatCurrency(sellCalcs.realtorCommission)}</td>
    </tr>
    <tr>
      <td>Less: Closing Costs (2%)</td>
      <td class="text-right">-${formatCurrency(sellCalcs.closingCosts)}</td>
    </tr>
    <tr>
      <td><strong>Net Sale Proceeds</strong></td>
      <td class="text-right"><strong>${formatCurrency(sellCalcs.saleProceeds)}</strong></td>
    </tr>
  </table>

  <h3>Profit Analysis</h3>
  <div class="highlight-box">
    <div class="metric-row">
      <span class="metric-label">Net Sale Proceeds:</span>
      <span class="metric-value">${formatCurrency(sellCalcs.saleProceeds)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Less: Total Investment:</span>
      <span class="metric-value">-${formatCurrency(opportunity.total_investment)}</span>
    </div>
    <div class="section-divider"></div>
    <div class="metric-row">
      <span class="metric-label"><strong>Net Profit:</strong></span>
      <span class="metric-value"><strong>${formatCurrency(sellCalcs.netProfit)}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Return on Investment (ROI):</strong></span>
      <span class="metric-value"><strong>${sellCalcs.roiPercent.toFixed(1)}%</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Project Timeline:</span>
      <span class="metric-value">${totalMonths.toFixed(1)} months</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Annualized ROI:</span>
      <span class="metric-value">${annualizedROI.toFixed(1)}%</span>
    </div>
  </div>
</div>
  `;
}

function generateHoldExitAnalysis(opportunity: Opportunity): string {
  return `
<div class="page">
  <h2>Exit Strategy: Hold (BRRRR)</h2>

  <h3>Refinance Analysis</h3>
  <table>
    <tr>
      <td>After Repair Value (ARV)</td>
      <td class="text-right">${formatCurrency(opportunity.arv_mid)}</td>
    </tr>
    <tr>
      <td>Target LTV</td>
      <td class="text-right">${opportunity.hold_ltv_target}%</td>
    </tr>
    <tr>
      <td><strong>Maximum Loan Amount</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.hold_max_loan)}</strong></td>
    </tr>
  </table>

  <h3>Cash Position After Refinance</h3>
  <div class="highlight-box">
    <div class="metric-row">
      <span class="metric-label">Total Cash Invested:</span>
      <span class="metric-value">${formatCurrency(opportunity.total_investment)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Cash Out at Refinance:</span>
      <span class="metric-value">${formatCurrency(opportunity.hold_cash_recovered)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Cash Remaining in Deal:</span>
      <span class="metric-value">${formatCurrency(Math.max(0, opportunity.total_investment - opportunity.hold_max_loan))}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Equity Position:</strong></span>
      <span class="metric-value"><strong>${formatCurrency(opportunity.hold_equity_position)}</strong></span>
    </div>
  </div>
</div>
  `;
}

function generateSTRExitAnalysis(opportunity: Opportunity): string {
  return `
<div class="page">
  <h2>Exit Strategy: Short-Term Rental</h2>

  <h3>Revenue Projections</h3>
  <table>
    <tr>
      <td>Average Nightly Rate</td>
      <td class="text-right">${formatCurrency(opportunity.str_nightly_rate)}</td>
    </tr>
    <tr>
      <td>Target Occupancy Rate</td>
      <td class="text-right">${opportunity.str_occupancy_rate}%</td>
    </tr>
    <tr>
      <td><strong>Gross Monthly Revenue</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.str_monthly_revenue)}</strong></td>
    </tr>
    <tr>
      <td><strong>Annual Gross Revenue</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.str_monthly_revenue * 12)}</strong></td>
    </tr>
  </table>

  <h3>Setup Costs</h3>
  <table>
    <tr>
      <td>Furnishing & Setup Budget</td>
      <td class="text-right">${formatCurrency(opportunity.str_furnishing_budget)}</td>
    </tr>
    <tr>
      <td><strong>Total STR Investment</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.total_investment + opportunity.str_furnishing_budget)}</strong></td>
    </tr>
  </table>
</div>
  `;
}

function generateStrategySpecificPages(opportunity: Opportunity): string {
  if (opportunity.exit_strategy === 'hold') {
    return generateHoldAdditionalPages(opportunity);
  } else if (opportunity.exit_strategy === 'str') {
    return generateSTRAdditionalPages(opportunity);
  }
  return '';
}

function generateHoldAdditionalPages(opportunity: Opportunity): string {
  const monthlyTax = opportunity.annual_property_tax / 12;

  return `
<div class="page">
  <h2>Rental Income Analysis</h2>

  <h3>Rental Projections</h3>
  <table>
    <tr>
      <td>Market Rent (Monthly)</td>
      <td class="text-right">${formatCurrency(opportunity.hold_monthly_rent)}</td>
    </tr>
    <tr>
      <td><strong>Annual Rental Income</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.hold_monthly_rent * 12)}</strong></td>
    </tr>
  </table>

  <h3>Operating Expenses (Monthly)</h3>
  <table>
    <tr>
      <td>Property Management (10%)</td>
      <td class="text-right">${formatCurrency(opportunity.hold_monthly_rent * 0.10)}</td>
    </tr>
    <tr>
      <td>Property Taxes</td>
      <td class="text-right">${formatCurrency(monthlyTax)}</td>
    </tr>
    <tr>
      <td>Insurance</td>
      <td class="text-right">${formatCurrency(opportunity.monthly_insurance)}</td>
    </tr>
    <tr>
      <td>Maintenance Reserve</td>
      <td class="text-right">${formatCurrency(100)}</td>
    </tr>
    <tr>
      <td>HOA</td>
      <td class="text-right">${formatCurrency(opportunity.monthly_hoa)}</td>
    </tr>
  </table>

  <h3>Investment Returns</h3>
  <div class="highlight-box">
    <div class="metric-row">
      <span class="metric-label">Monthly Cash Flow:</span>
      <span class="metric-value">${formatCurrency(opportunity.hold_monthly_cashflow)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Annual Cash Flow:</span>
      <span class="metric-value">${formatCurrency(opportunity.hold_monthly_cashflow * 12)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Cash-on-Cash Return:</strong></span>
      <span class="metric-value"><strong>${opportunity.hold_cash_on_cash}%</strong></span>
    </div>
  </div>
</div>
  `;
}

function generateSTRAdditionalPages(opportunity: Opportunity): string {
  const monthlyTax = opportunity.annual_property_tax / 12;

  return `
<div class="page">
  <h2>Short-Term Rental Operations</h2>

  <h3>Monthly Operating Expenses</h3>
  <table>
    <tr>
      <td>Property Taxes</td>
      <td class="text-right">${formatCurrency(monthlyTax)}</td>
    </tr>
    <tr>
      <td>Insurance</td>
      <td class="text-right">${formatCurrency(opportunity.monthly_insurance)}</td>
    </tr>
    <tr>
      <td>Utilities</td>
      <td class="text-right">${formatCurrency(150)}</td>
    </tr>
    <tr>
      <td>Internet/Cable</td>
      <td class="text-right">${formatCurrency(100)}</td>
    </tr>
    <tr>
      <td>Supplies & Amenities</td>
      <td class="text-right">${formatCurrency(200)}</td>
    </tr>
    <tr>
      <td>Cleaning Costs</td>
      <td class="text-right">${formatCurrency(400)}</td>
    </tr>
    <tr>
      <td>Management Fee (20%)</td>
      <td class="text-right">${formatCurrency(opportunity.str_monthly_revenue * 0.20)}</td>
    </tr>
    <tr>
      <td>Platform Fees (3%)</td>
      <td class="text-right">${formatCurrency(opportunity.str_monthly_revenue * 0.03)}</td>
    </tr>
    <tr>
      <td><strong>Total Monthly Expenses</strong></td>
      <td class="text-right"><strong>${formatCurrency(opportunity.str_monthly_expenses)}</strong></td>
    </tr>
  </table>

  <h3>Profitability Analysis</h3>
  <div class="highlight-box">
    <div class="metric-row">
      <span class="metric-label">Gross Monthly Revenue:</span>
      <span class="metric-value">${formatCurrency(opportunity.str_monthly_revenue)}</span>
    </div>
    <div class="metric-row">
      <span class="metric-label">Less: Operating Expenses:</span>
      <span class="metric-value">-${formatCurrency(opportunity.str_monthly_expenses)}</span>
    </div>
    <div class="section-divider"></div>
    <div class="metric-row">
      <span class="metric-label"><strong>Net Monthly Income:</strong></span>
      <span class="metric-value"><strong>${formatCurrency(opportunity.str_monthly_net_income)}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Annual Net Income:</strong></span>
      <span class="metric-value"><strong>${formatCurrency(opportunity.str_monthly_net_income * 12)}</strong></span>
    </div>
    <div class="metric-row">
      <span class="metric-label"><strong>Annual ROI:</strong></span>
      <span class="metric-value"><strong>${opportunity.str_annual_roi.toFixed(1)}%</strong></span>
    </div>
  </div>
</div>
  `;
}

export function downloadPDF(html: string, filename: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.top = '-9999px';
  iframe.style.left = '-9999px';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';

  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    throw new Error('Could not create print preview. Please try again.');
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  iframe.onload = () => {
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();

        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      } catch (error) {
        document.body.removeChild(iframe);
        throw error;
      }
    }, 250);
  };
}
