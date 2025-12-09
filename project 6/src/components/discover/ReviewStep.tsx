import { Home, RefreshCw, Calendar } from 'lucide-react';
import { Card } from '../ui/Card';
import {
  calculateRenovationBudget,
  calculateTotalHoldingCosts,
  calculateTotalInvestment,
  calculateSellStrategy,
  formatCurrency,
  getROIColor,
  RENOVATION_LABELS,
  type RenovationLevel
} from '../../lib/dealCalculations';

interface ReviewStepProps {
  formData: any;
}

export function ReviewStep({ formData }: ReviewStepProps) {
  const renovationBudget = calculateRenovationBudget(
    formData.sqft || 0,
    formData.renovation_level || 'mid',
    formData.renovation_rate_per_sqft
  );

  const holdingCosts = calculateTotalHoldingCosts(
    formData.annual_property_tax || 0,
    formData.monthly_insurance || 0,
    formData.monthly_hoa || 0,
    formData.construction_months || 6,
    formData.days_on_market || 30
  );

  const totalInvestment = calculateTotalInvestment(
    formData.purchase_price || 0,
    renovationBudget,
    holdingCosts
  );

  const sellCalcs = calculateSellStrategy(
    formData.arv_mid || 0,
    totalInvestment
  );

  const dataFields = [
    formData.address,
    formData.sqft,
    formData.beds,
    formData.baths,
    formData.purchase_price,
    formData.arv_mid,
    formData.renovation_level,
    formData.exit_strategy
  ];

  const filledFields = dataFields.filter(field => field && field !== 0).length;
  const completeness = Math.round((filledFields / dataFields.length) * 100);

  const exitStrategyIcons = {
    sell: Home,
    hold: RefreshCw,
    str: Calendar
  };

  const exitStrategyLabels = {
    sell: 'Traditional Flip',
    hold: 'Hold (BRRRR)',
    str: 'Short-Term Rental'
  };

  const exitStrategyDescriptions = {
    sell: 'Renovate and sell for profit',
    hold: 'Refinance and rent for income',
    str: 'Airbnb / VRBO strategy'
  };

  const ExitIcon = exitStrategyIcons[formData.exit_strategy as keyof typeof exitStrategyIcons] || Home;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Review & Confirm</h2>

        {formData.cover_image_url && (
          <div className="mb-4 rounded-xl overflow-hidden border border-[#E6E2DE]">
            <img
              src={formData.cover_image_url}
              alt="Property"
              className="w-full aspect-[16/9] object-cover"
            />
          </div>
        )}

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[#1C1917]">Data Completeness</span>
            <span className="text-sm font-medium text-[#7C9885]">{completeness}%</span>
          </div>
          <div className="w-full h-2 bg-[#E6E2DE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7C9885] transition-all"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card padding="md">
            <p className="text-xs text-[#A8A29E] mb-1">Property</p>
            <p className="text-sm font-medium text-[#1C1917] truncate mb-2">
              {formData.address || 'Not specified'}
            </p>
            <p className="text-xs text-[#A8A29E]">
              {formData.beds || 0} bed • {formData.baths || 0} bath • {formData.sqft || 0} sqft
            </p>
          </Card>

          <Card padding="md">
            <p className="text-xs text-[#A8A29E] mb-1">Purchase Price</p>
            <p className="text-sm font-medium text-[#1C1917]">
              {formatCurrency(formData.purchase_price || 0)}
            </p>
          </Card>

          <Card padding="md">
            <p className="text-xs text-[#A8A29E] mb-1">Renovation Budget</p>
            <p className="text-sm font-medium text-[#1C1917]">
              {formatCurrency(renovationBudget)}
            </p>
            <p className="text-xs text-[#A8A29E]">
              {RENOVATION_LABELS[(formData.renovation_level || 'mid') as RenovationLevel]}
            </p>
          </Card>

          <Card padding="md">
            <p className="text-xs text-[#A8A29E] mb-1">ARV (Mid)</p>
            <p className="text-sm font-medium text-[#1C1917]">
              {formatCurrency(formData.arv_mid || 0)}
            </p>
          </Card>
        </div>

        <Card padding="md" className="bg-[#C4745A]/5 border-[#C4745A]">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-[#C4745A] text-white">
              <ExitIcon size={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[#1C1917] mb-1">
                {exitStrategyLabels[formData.exit_strategy as keyof typeof exitStrategyLabels]}
              </p>
              <p className="text-xs text-[#A8A29E]">
                {exitStrategyDescriptions[formData.exit_strategy as keyof typeof exitStrategyDescriptions]}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card padding="md" className="bg-[#DCD7D1]/30">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#A8A29E]">Total Investment</span>
            <span className="text-sm font-medium text-[#1C1917]">
              {formatCurrency(totalInvestment)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#1C1917]">Estimated Profit</span>
            <span
              className="text-lg font-medium"
              style={{ color: sellCalcs.netProfit >= 0 ? '#7C9885' : '#C97564' }}
            >
              {formatCurrency(sellCalcs.netProfit)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#1C1917]">ROI</span>
            <span
              className="text-lg font-medium"
              style={{ color: getROIColor(sellCalcs.roiPercent) }}
            >
              {sellCalcs.roiPercent.toFixed(1)}%
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
