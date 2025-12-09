import { useState } from 'react';
import { Home, RefreshCw, Calendar, ChevronDown, Check } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import {
  formatCurrency,
  getROIColor,
  calculateRenovationBudget,
  calculateTotalHoldingCosts,
  calculateTotalInvestment,
  calculateSellStrategy,
  calculateHoldStrategy,
  calculateSTRStrategy
} from '../../lib/dealCalculations';
import type { Opportunity } from '../../lib/supabase';

interface ExitStrategyTabProps {
  opportunity: Opportunity;
  onUpdate: (updates: Partial<Opportunity>) => void;
}

type ExpandedStrategy = 'sell' | 'hold' | 'str' | null;

export function ExitStrategyTab({ opportunity, onUpdate }: ExitStrategyTabProps) {
  const [expanded, setExpanded] = useState<ExpandedStrategy>('sell');
  const [sellParams, setSellParams] = useState({
    realtorCommission: 6,
    closingCosts: 2,
    stagingCost: 0,
    minROITarget: 20
  });
  const [holdParams, setHoldParams] = useState({
    ltvTarget: 75,
    monthlyRent: opportunity.hold_monthly_rent || 0,
    monthlyMortgage: 0,
    monthlyMaintenance: 100,
    vacancyReserve: 0
  });
  const [strParams, setSTRParams] = useState({
    nightlyRate: opportunity.str_nightly_rate || 0,
    occupancyRate: 65,
    furnishingBudget: 15000,
    monthlyUtilities: 150,
    monthlyInternet: 100,
    monthlySupplies: 200,
    cleaningFeePerStay: 100,
    managementFee: 20,
    platformFee: 3
  });

  const renovationBudget = calculateRenovationBudget(
    opportunity.sqft,
    opportunity.renovation_level,
    opportunity.renovation_rate_per_sqft
  );

  const holdingCosts = calculateTotalHoldingCosts(
    opportunity.annual_property_tax,
    opportunity.monthly_insurance,
    opportunity.monthly_hoa,
    opportunity.construction_months,
    opportunity.days_on_market
  );

  const totalInvestment = calculateTotalInvestment(
    opportunity.purchase_price,
    renovationBudget,
    holdingCosts
  );

  const sellCalcs = calculateSellStrategy(
    opportunity.arv_mid,
    totalInvestment,
    sellParams.realtorCommission,
    sellParams.closingCosts,
    sellParams.stagingCost
  );

  const holdCalcs = calculateHoldStrategy(
    opportunity.arv_mid,
    totalInvestment,
    holdParams.ltvTarget,
    holdParams.monthlyRent,
    holdParams.monthlyMortgage,
    opportunity.annual_property_tax / 12,
    opportunity.monthly_insurance,
    opportunity.monthly_hoa,
    holdParams.monthlyMaintenance,
    holdParams.vacancyReserve
  );

  const strCalcs = calculateSTRStrategy(
    totalInvestment,
    strParams.nightlyRate,
    strParams.occupancyRate,
    strParams.furnishingBudget,
    0,
    opportunity.annual_property_tax / 12,
    opportunity.monthly_insurance,
    strParams.monthlyUtilities,
    strParams.monthlyInternet,
    strParams.monthlySupplies,
    strParams.cleaningFeePerStay,
    strParams.managementFee,
    strParams.platformFee
  );

  const toggleStrategy = (strategy: ExpandedStrategy) => {
    setExpanded(expanded === strategy ? null : strategy);
  };

  const selectStrategy = (strategy: 'sell' | 'hold' | 'str') => {
    onUpdate({ exit_strategy: strategy });
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 bg-[#FAF9F7] p-4 border-b border-[#E6E2DE] z-10">
        <h3 className="text-sm font-medium text-[#1C1917] mb-2">Property Overview</h3>
        <div className="text-xs text-[#A8A29E] space-x-4">
          <span>
            <span className="text-[#A8A29E]">Purchase:</span>{' '}
            <span className="text-[#1C1917] font-medium">
              {formatCurrency(opportunity.purchase_price)}
            </span>
          </span>
          <span>
            <span className="text-[#A8A29E]">ARV:</span>{' '}
            <span className="text-[#1C1917] font-medium">
              {formatCurrency(opportunity.arv_mid)}
            </span>
          </span>
          <span>
            <span className="text-[#A8A29E]">Renovation:</span>{' '}
            <span className="text-[#1C1917] font-medium">
              {formatCurrency(renovationBudget)}
            </span>
          </span>
          <span>
            <span className="text-[#A8A29E]">Size:</span>{' '}
            <span className="text-[#1C1917] font-medium">
              {opportunity.beds}bed/{opportunity.baths}bath
            </span>
          </span>
        </div>
      </div>

      <div className="px-4 pb-6 space-y-4">
        <Card padding="none">
          <button
            onClick={() => toggleStrategy('sell')}
            className="w-full p-4 flex items-center gap-3 text-left"
          >
            <div className="bg-[#C4745A]/10 rounded-xl p-2">
              <Home className="text-[#C4745A]" size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-medium text-[#1C1917]">Sell (Traditional Flip)</h3>
              <p className="text-sm text-[#A8A29E]">Renovate and sell for maximum profit</p>
            </div>
            <div className="text-right">
              <p className="text-base font-medium text-[#1C1917]">
                {formatCurrency(sellCalcs.netProfit)}
              </p>
              <p
                className="text-sm font-medium"
                style={{ color: getROIColor(sellCalcs.roiPercent) }}
              >
                {sellCalcs.roiPercent.toFixed(1)}% ROI
              </p>
            </div>
            <ChevronDown
              className={`text-[#A8A29E] transition-transform ${
                expanded === 'sell' ? 'rotate-180' : ''
              }`}
              size={20}
            />
          </button>

          {expanded === 'sell' && (
            <div className="px-4 pb-4 border-t border-[#E6E2DE] pt-4 space-y-4">
              {sellCalcs.roiPercent >= sellParams.minROITarget ? (
                <div className="bg-[#7C9885]/10 border border-[#7C9885]/20 rounded-xl p-4 flex gap-3">
                  <Check className="text-[#7C9885] flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm font-medium text-[#1C1917] mb-1">Meets ROI Target</p>
                    <p className="text-xs text-[#A8A29E]">
                      Your projected ROI of {sellCalcs.roiPercent.toFixed(1)}% exceeds your target
                      of {sellParams.minROITarget}%.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#E4A853]/10 border border-[#E4A853]/20 rounded-xl p-4 flex gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#1C1917] mb-1">Below ROI Target</p>
                    <p className="text-xs text-[#A8A29E]">
                      Your projected ROI of {sellCalcs.roiPercent.toFixed(1)}% is below your target
                      of {sellParams.minROITarget}%.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Exit Analysis Summary</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">All-In Cost</p>
                    <p className="text-base font-medium text-[#1C1917]">
                      {formatCurrency(totalInvestment)}
                    </p>
                    <p className="text-xs text-[#A8A29E] mt-1">Purchase + Renovation</p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Net Profit</p>
                    <p
                      className="text-base font-medium"
                      style={{ color: sellCalcs.netProfit >= 0 ? '#7C9885' : '#C97564' }}
                    >
                      {formatCurrency(sellCalcs.netProfit)}
                    </p>
                    <p className="text-xs text-[#A8A29E] mt-1">After all exit costs</p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Return on Investment</p>
                    <p
                      className="text-base font-medium"
                      style={{ color: getROIColor(sellCalcs.roiPercent) }}
                    >
                      {sellCalcs.roiPercent.toFixed(1)}%
                    </p>
                    <p className="text-xs text-[#A8A29E] mt-1">Target: {sellParams.minROITarget}%</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Market Inputs</h4>
                <div className="space-y-3">
                  <Input
                    label="After-Repair Value (ARV)"
                    type="number"
                    value={opportunity.arv_mid}
                    onChange={(e) => onUpdate({ arv_mid: parseFloat(e.target.value) || 0 })}
                    helperText="Expected sale price after renovations"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Realtor Commission %"
                      type="number"
                      value={sellParams.realtorCommission}
                      onChange={(e) =>
                        setSellParams({
                          ...sellParams,
                          realtorCommission: parseFloat(e.target.value) || 6
                        })
                      }
                      helperText="Typical: 5-6%"
                    />
                    <Input
                      label="Closing Costs %"
                      type="number"
                      value={sellParams.closingCosts}
                      onChange={(e) =>
                        setSellParams({
                          ...sellParams,
                          closingCosts: parseFloat(e.target.value) || 2
                        })
                      }
                      helperText="Typical: 1-3%"
                    />
                  </div>
                  <Input
                    label="Staging Cost (Optional)"
                    type="number"
                    value={sellParams.stagingCost}
                    onChange={(e) =>
                      setSellParams({ ...sellParams, stagingCost: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Your Investment Goals</h4>
                <Input
                  label="Minimum ROI Target %"
                  type="number"
                  value={sellParams.minROITarget}
                  onChange={(e) =>
                    setSellParams({ ...sellParams, minROITarget: parseFloat(e.target.value) || 20 })
                  }
                  helperText="Your acceptable return threshold"
                />
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Cost Breakdown</h4>
                <Card padding="md" className="bg-[#FAF9F7]">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Purchase Price</span>
                      <span className="text-[#1C1917]">
                        {formatCurrency(opportunity.purchase_price)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Renovation Cost</span>
                      <span className="text-[#1C1917]">{formatCurrency(renovationBudget)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">
                        Realtor Commission ({sellParams.realtorCommission}%)
                      </span>
                      <span className="text-[#1C1917]">
                        {formatCurrency(sellCalcs.realtorCommission)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">
                        Closing Costs ({sellParams.closingCosts}%)
                      </span>
                      <span className="text-[#1C1917]">{formatCurrency(sellCalcs.closingCosts)}</span>
                    </div>
                    <div className="flex justify-between pt-2 mt-2 border-t border-[#E6E2DE] font-medium">
                      <span className="text-[#1C1917]">Net Profit</span>
                      <span style={{ color: sellCalcs.netProfit >= 0 ? '#7C9885' : '#C97564' }}>
                        {formatCurrency(sellCalcs.netProfit)}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" fullWidth>
                  Save Analysis
                </Button>
                <Button fullWidth onClick={() => selectStrategy('sell')}>
                  Select This Strategy
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card padding="none">
          <button
            onClick={() => toggleStrategy('hold')}
            className="w-full p-4 flex items-center gap-3 text-left"
          >
            <div className="bg-[#C4745A]/10 rounded-xl p-2">
              <RefreshCw className="text-[#C4745A]" size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-medium text-[#1C1917]">Hold (BRRRR)</h3>
              <p className="text-sm text-[#A8A29E]">Refinance and rent for income</p>
            </div>
            <div className="text-right">
              <p className="text-base font-medium text-[#1C1917]">
                {formatCurrency(holdCalcs.monthlyCashflow)}/mo
              </p>
              <p className="text-sm font-medium text-[#7C9885]">
                {typeof holdCalcs.cashOnCash === 'string'
                  ? holdCalcs.cashOnCash
                  : `${holdCalcs.cashOnCash.toFixed(1)}%`}{' '}
                CoC
              </p>
            </div>
            <ChevronDown
              className={`text-[#A8A29E] transition-transform ${
                expanded === 'hold' ? 'rotate-180' : ''
              }`}
              size={20}
            />
          </button>

          {expanded === 'hold' && (
            <div className="px-4 pb-4 border-t border-[#E6E2DE] pt-4 space-y-4">
              {holdCalcs.cashRecovered >= totalInvestment * 0.8 ? (
                <div className="bg-[#7C9885]/10 border border-[#7C9885]/20 rounded-xl p-4 flex gap-3">
                  <Check className="text-[#7C9885] flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm font-medium text-[#1C1917] mb-1">Strong BRRRR Deal</p>
                    <p className="text-xs text-[#A8A29E]">
                      You'll recover {formatCurrency(holdCalcs.cashRecovered)} through refinance.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#E4A853]/10 border border-[#E4A853]/20 rounded-xl p-4">
                  <p className="text-sm font-medium text-[#1C1917] mb-1">Moderate Cash Recovery</p>
                  <p className="text-xs text-[#A8A29E]">
                    You'll recover {formatCurrency(holdCalcs.cashRecovered)} through refinance.
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Refinance Analysis</h4>
                <div className="grid grid-cols-4 gap-2">
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">All-In Cost</p>
                    <p className="text-sm font-medium text-[#1C1917]">
                      {formatCurrency(totalInvestment)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Max Loan</p>
                    <p className="text-sm font-medium text-[#1C1917]">
                      {formatCurrency(holdCalcs.maxLoan)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Cash Recovered</p>
                    <p className="text-sm font-medium text-[#7C9885]">
                      {formatCurrency(holdCalcs.cashRecovered)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Equity Position</p>
                    <p className="text-sm font-medium text-[#1C1917]">
                      {formatCurrency(holdCalcs.equityPosition)}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">
                  Rental Cash Flow Analysis
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Monthly Rent</p>
                    <p className="text-sm font-medium text-[#1C1917]">
                      {formatCurrency(holdParams.monthlyRent)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Total Expenses</p>
                    <p className="text-sm font-medium text-[#1C1917]">
                      {formatCurrency(holdCalcs.totalMonthlyExpenses)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Monthly Cash Flow</p>
                    <p
                      className="text-sm font-medium"
                      style={{
                        color: holdCalcs.monthlyCashflow >= 0 ? '#7C9885' : '#C97564'
                      }}
                    >
                      {formatCurrency(holdCalcs.monthlyCashflow)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Cash-on-Cash</p>
                    <p className="text-sm font-medium text-[#7C9885]">
                      {typeof holdCalcs.cashOnCash === 'string'
                        ? holdCalcs.cashOnCash
                        : `${holdCalcs.cashOnCash.toFixed(1)}%`}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Refinance Parameters</h4>
                <div className="space-y-3">
                  <Input
                    label="After-Repair Value (ARV)"
                    type="number"
                    value={opportunity.arv_mid}
                    onChange={(e) => onUpdate({ arv_mid: parseFloat(e.target.value) || 0 })}
                  />
                  <Input
                    label="LTV Target %"
                    type="number"
                    value={holdParams.ltvTarget}
                    onChange={(e) =>
                      setHoldParams({ ...holdParams, ltvTarget: parseFloat(e.target.value) || 75 })
                    }
                    helperText="Loan-to-value ratio for refinance"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">
                  Rental Income & Expenses
                </h4>
                <div className="space-y-3">
                  <Input
                    label="Market Rent (Monthly)"
                    type="number"
                    value={holdParams.monthlyRent}
                    onChange={(e) =>
                      setHoldParams({ ...holdParams, monthlyRent: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <Input
                    label="Mortgage Payment (P&I)"
                    type="number"
                    value={holdParams.monthlyMortgage}
                    onChange={(e) =>
                      setHoldParams({
                        ...holdParams,
                        monthlyMortgage: parseFloat(e.target.value) || 0
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Maintenance Reserve"
                      type="number"
                      value={holdParams.monthlyMaintenance}
                      onChange={(e) =>
                        setHoldParams({
                          ...holdParams,
                          monthlyMaintenance: parseFloat(e.target.value) || 100
                        })
                      }
                    />
                    <Input
                      label="Vacancy Reserve"
                      type="number"
                      value={holdParams.vacancyReserve}
                      onChange={(e) =>
                        setHoldParams({
                          ...holdParams,
                          vacancyReserve: parseFloat(e.target.value) || 0
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" fullWidth>
                  Save Analysis
                </Button>
                <Button fullWidth onClick={() => selectStrategy('hold')}>
                  Select This Strategy
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card padding="none">
          <button
            onClick={() => toggleStrategy('str')}
            className="w-full p-4 flex items-center gap-3 text-left"
          >
            <div className="bg-[#C4745A]/10 rounded-xl p-2">
              <Calendar className="text-[#C4745A]" size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-medium text-[#1C1917]">Short-Term Rental</h3>
              <p className="text-sm text-[#A8A29E]">Airbnb / VRBO strategy</p>
            </div>
            <div className="text-right">
              <p className="text-base font-medium text-[#1C1917]">
                {formatCurrency(strCalcs.monthlyNetIncome)}/mo
              </p>
              <p
                className="text-sm font-medium"
                style={{ color: getROIColor(strCalcs.annualROI) }}
              >
                {strCalcs.annualROI.toFixed(1)}% ROI
              </p>
            </div>
            <ChevronDown
              className={`text-[#A8A29E] transition-transform ${
                expanded === 'str' ? 'rotate-180' : ''
              }`}
              size={20}
            />
          </button>

          {expanded === 'str' && (
            <div className="px-4 pb-4 border-t border-[#E6E2DE] pt-4 space-y-4">
              {strCalcs.monthlyNetIncome > 0 ? (
                <div className="bg-[#7C9885]/10 border border-[#7C9885]/20 rounded-xl p-4 flex gap-3">
                  <Check className="text-[#7C9885] flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm font-medium text-[#1C1917] mb-1">Positive Cash Flow</p>
                    <p className="text-xs text-[#A8A29E]">
                      This property generates {formatCurrency(strCalcs.monthlyNetIncome)} per month.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#C97564]/10 border border-[#C97564]/20 rounded-xl p-4">
                  <p className="text-sm font-medium text-[#1C1917] mb-1">Negative Cash Flow</p>
                  <p className="text-xs text-[#A8A29E]">
                    This property loses {formatCurrency(Math.abs(strCalcs.monthlyNetIncome))} per
                    month.
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Revenue Summary</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Monthly Revenue</p>
                    <p className="text-base font-medium text-[#1C1917]">
                      {formatCurrency(strCalcs.grossMonthlyRevenue)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Monthly Net Income</p>
                    <p
                      className="text-base font-medium"
                      style={{
                        color: strCalcs.monthlyNetIncome >= 0 ? '#7C9885' : '#C97564'
                      }}
                    >
                      {formatCurrency(strCalcs.monthlyNetIncome)}
                    </p>
                  </div>
                  <div className="bg-[#FAF9F7] rounded-xl p-3">
                    <p className="text-xs text-[#A8A29E] mb-1">Annual ROI</p>
                    <p
                      className="text-base font-medium"
                      style={{ color: getROIColor(strCalcs.annualROI) }}
                    >
                      {strCalcs.annualROI.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Revenue Projections</h4>
                <div className="space-y-3">
                  <Input
                    label="Average Nightly Rate"
                    type="number"
                    value={strParams.nightlyRate}
                    onChange={(e) =>
                      setSTRParams({ ...strParams, nightlyRate: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <Input
                    label="Occupancy Rate %"
                    type="number"
                    value={strParams.occupancyRate}
                    onChange={(e) =>
                      setSTRParams({ ...strParams, occupancyRate: parseFloat(e.target.value) || 65 })
                    }
                    helperText={`${strCalcs.occupiedNightsPerMonth} nights booked per month`}
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">One-Time Setup Costs</h4>
                <Input
                  label="Furnishing Budget"
                  type="number"
                  value={strParams.furnishingBudget}
                  onChange={(e) =>
                    setSTRParams({ ...strParams, furnishingBudget: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">Monthly Operating Expenses</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Utilities"
                      type="number"
                      value={strParams.monthlyUtilities}
                      onChange={(e) =>
                        setSTRParams({
                          ...strParams,
                          monthlyUtilities: parseFloat(e.target.value) || 150
                        })
                      }
                    />
                    <Input
                      label="Internet & Cable"
                      type="number"
                      value={strParams.monthlyInternet}
                      onChange={(e) =>
                        setSTRParams({
                          ...strParams,
                          monthlyInternet: parseFloat(e.target.value) || 100
                        })
                      }
                    />
                  </div>
                  <Input
                    label="Supplies & Amenities"
                    type="number"
                    value={strParams.monthlySupplies}
                    onChange={(e) =>
                      setSTRParams({
                        ...strParams,
                        monthlySupplies: parseFloat(e.target.value) || 200
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">STR-Specific Costs</h4>
                <div className="space-y-3">
                  <Input
                    label="Cleaning Fee (Per Stay)"
                    type="number"
                    value={strParams.cleaningFeePerStay}
                    onChange={(e) =>
                      setSTRParams({
                        ...strParams,
                        cleaningFeePerStay: parseFloat(e.target.value) || 100
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Management Fee %"
                      type="number"
                      value={strParams.managementFee}
                      onChange={(e) =>
                        setSTRParams({
                          ...strParams,
                          managementFee: parseFloat(e.target.value) || 20
                        })
                      }
                    />
                    <Input
                      label="Platform Fee %"
                      type="number"
                      value={strParams.platformFee}
                      onChange={(e) =>
                        setSTRParams({ ...strParams, platformFee: parseFloat(e.target.value) || 3 })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-[#1C1917] mb-3">
                  Monthly Financial Breakdown
                </h4>
                <Card padding="md" className="bg-[#FAF9F7]">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Gross Revenue</span>
                      <span className="text-[#1C1917]">
                        {formatCurrency(strCalcs.grossMonthlyRevenue)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Platform Fees</span>
                      <span className="text-[#1C1917]">{formatCurrency(strCalcs.platformFees)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Management Fees</span>
                      <span className="text-[#1C1917]">
                        {formatCurrency(strCalcs.managementFees)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Cleaning Costs</span>
                      <span className="text-[#1C1917]">{formatCurrency(strCalcs.cleaningCosts)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A8A29E]">Fixed Expenses</span>
                      <span className="text-[#1C1917]">{formatCurrency(strCalcs.fixedExpenses)}</span>
                    </div>
                    <div className="flex justify-between pt-2 mt-2 border-t border-[#E6E2DE] font-medium">
                      <span className="text-[#1C1917]">Monthly Net Income</span>
                      <span
                        style={{
                          color: strCalcs.monthlyNetIncome >= 0 ? '#7C9885' : '#C97564'
                        }}
                      >
                        {formatCurrency(strCalcs.monthlyNetIncome)}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" fullWidth>
                  Save Analysis
                </Button>
                <Button fullWidth onClick={() => selectStrategy('str')}>
                  Select This Strategy
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
