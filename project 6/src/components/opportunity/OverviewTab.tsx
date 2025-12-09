import { Card } from '../ui/Card';
import {
  formatCurrency,
  getROIColor,
  calculateRenovationBudget,
  calculateTotalHoldingCosts,
  calculateTotalInvestment,
  calculateSellStrategy
} from '../../lib/dealCalculations';
import type { Opportunity } from '../../lib/supabase';

interface OverviewTabProps {
  opportunity: Opportunity;
  onUpdate: (updates: Partial<Opportunity>) => void;
}

export function OverviewTab({ opportunity, onUpdate }: OverviewTabProps) {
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

  const sellCalcs = calculateSellStrategy(opportunity.arv_mid, totalInvestment);

  const getDealQuality = (roi: number): { label: string; color: string } => {
    if (roi >= 25) return { label: 'Excellent Deal', color: '#7C9885' };
    if (roi >= 20) return { label: 'Good Deal', color: '#7C9885' };
    if (roi >= 15) return { label: 'Marginal Deal', color: '#E4A853' };
    return { label: 'Poor Deal', color: '#C97564' };
  };

  const dealQuality = getDealQuality(sellCalcs.roiPercent);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-[#E6E2DE] p-3">
          <p className="text-[10px] text-[#A8A29E] mb-0.5">Total Investment</p>
          <p className="text-base font-semibold text-[#1C1917]">
            {formatCurrency(totalInvestment)}
          </p>
          <p className="text-[10px] text-[#A8A29E] mt-1 leading-tight">
            Purchase + Renovation + Holding
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E6E2DE] p-3">
          <p className="text-[10px] text-[#A8A29E] mb-0.5">Expected Profit</p>
          <p
            className="text-base font-semibold"
            style={{ color: sellCalcs.netProfit >= 0 ? '#7C9885' : '#C97564' }}
          >
            {formatCurrency(sellCalcs.netProfit)}
          </p>
          <p className="text-[10px] text-[#A8A29E] mt-1 leading-tight">Based on mid ARV estimate</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E6E2DE] p-3">
          <p className="text-[10px] text-[#A8A29E] mb-0.5">Expected ROI</p>
          <p
            className="text-base font-semibold"
            style={{ color: getROIColor(sellCalcs.roiPercent) }}
          >
            {sellCalcs.roiPercent.toFixed(1)}%
          </p>
          <p className="text-[10px] text-[#A8A29E] mt-1 leading-tight">Return on total investment</p>
        </div>
      </div>

      <Card padding="md">
        <h2 className="text-base font-medium text-[#1C1917] mb-4">Investment Breakdown</h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#A8A29E]">Purchase Price</span>
            <span className="text-[#1C1917]">{formatCurrency(opportunity.purchase_price)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#A8A29E]">Renovation Budget</span>
            <span className="text-[#1C1917]">{formatCurrency(renovationBudget)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#A8A29E]">Holding Costs</span>
            <span className="text-[#1C1917]">{formatCurrency(holdingCosts)}</span>
          </div>
          <div className="flex justify-between text-sm pt-3 mt-3 border-t border-[#E6E2DE] font-medium">
            <span className="text-[#1C1917]">Total Investment</span>
            <span className="text-[#1C1917]">{formatCurrency(totalInvestment)}</span>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-base font-medium text-[#1C1917] mb-3">Property Details</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Market/Neighborhood
            </label>
            <input
              type="text"
              value={opportunity.market_neighborhood}
              onChange={(e) => onUpdate({ market_neighborhood: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                Bedrooms
              </label>
              <input
                type="number"
                value={opportunity.beds}
                onChange={(e) => onUpdate({ beds: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                Bathrooms
              </label>
              <input
                type="number"
                step="0.5"
                value={opportunity.baths}
                onChange={(e) => onUpdate({ baths: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                Year Built
              </label>
              <input
                type="number"
                value={opportunity.year_built || ''}
                onChange={(e) => onUpdate({ year_built: parseInt(e.target.value) || null })}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Square Footage
            </label>
            <input
              type="number"
              value={opportunity.sqft}
              onChange={(e) => onUpdate({ sqft: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Renovation Level
            </label>
            <select
              value={opportunity.renovation_level}
              onChange={(e) => onUpdate({ renovation_level: e.target.value as any })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            >
              <option value="light">Light</option>
              <option value="mid">Mid</option>
              <option value="full">Full</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-base font-medium text-[#1C1917] mb-3">Purchase & Renovation</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Purchase Price
            </label>
            <input
              type="number"
              value={opportunity.purchase_price}
              onChange={(e) => onUpdate({ purchase_price: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Renovation Budget
            </label>
            <input
              type="number"
              value={renovationBudget}
              disabled
              className="w-full px-3 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#A8A29E]">Calculated based on square footage and renovation level</p>
          </div>
          <div className="pt-3 border-t border-[#E6E2DE]">
            <h3 className="text-sm font-medium text-[#1C1917] mb-3">Holding Costs</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                  Annual Property Tax
                </label>
                <input
                  type="number"
                  value={opportunity.annual_property_tax}
                  onChange={(e) => onUpdate({ annual_property_tax: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                    Monthly Insurance
                  </label>
                  <input
                    type="number"
                    value={opportunity.monthly_insurance}
                    onChange={(e) => onUpdate({ monthly_insurance: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                    Monthly HOA
                  </label>
                  <input
                    type="number"
                    value={opportunity.monthly_hoa}
                    onChange={(e) => onUpdate({ monthly_hoa: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                  Construction Timeline (Months)
                </label>
                <input
                  type="number"
                  value={opportunity.construction_months}
                  onChange={(e) => onUpdate({ construction_months: parseInt(e.target.value) || 6 })}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E6E2DE]">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-[#A8A29E]">Total Holding Costs</span>
              <span className="text-[#1C1917] font-medium">{formatCurrency(holdingCosts)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base font-medium text-[#1C1917]">Total Investment</span>
              <span className="text-lg font-medium text-[#C4745A]">
                {formatCurrency(totalInvestment)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-base font-medium text-[#1C1917] mb-3">Market Value (ARV)</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
              Mid Estimate
            </label>
            <input
              type="number"
              value={opportunity.arv_mid}
              onChange={(e) => onUpdate({ arv_mid: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                Low Estimate
              </label>
              <input
                type="number"
                value={opportunity.arv_low}
                onChange={(e) => onUpdate({ arv_low: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#A8A29E] mb-1 block">
                High Estimate
              </label>
              <input
                type="number"
                value={opportunity.arv_high}
                onChange={(e) => onUpdate({ arv_high: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DE] rounded-xl focus:border-[#C1B8AE] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-base font-medium text-[#1C1917] mb-4">Deal Quality</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[#A8A29E] mb-2">Rating</p>
            <p className="text-lg font-medium" style={{ color: dealQuality.color }}>
              {dealQuality.label}
            </p>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[#1C1917]">Data Completeness</span>
              <span className="text-sm font-medium text-[#7C9885]">
                {opportunity.data_completeness}%
              </span>
            </div>
            <div className="w-full h-2 bg-[#E6E2DE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#7C9885] transition-all"
                style={{ width: `${opportunity.data_completeness}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
