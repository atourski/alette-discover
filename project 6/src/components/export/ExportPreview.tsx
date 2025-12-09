import { Check } from 'lucide-react';
import { Opportunity } from '../../lib/supabase';
import { formatCurrency } from '../../lib/dealCalculations';

interface ExportPreviewProps {
  opportunity: Opportunity;
}

export function ExportPreview({ opportunity }: ExportPreviewProps) {
  const getStrategyBadge = () => {
    const labels = {
      sell: 'Sell',
      hold: 'Hold',
      str: 'STR'
    };
    return labels[opportunity.exit_strategy];
  };

  const getReturnMetric = () => {
    if (opportunity.exit_strategy === 'sell') {
      return `${opportunity.sell_roi_percent.toFixed(1)}% ROI`;
    } else if (opportunity.exit_strategy === 'hold') {
      return `${opportunity.hold_cash_on_cash}% Cash-on-Cash`;
    } else {
      return `${opportunity.str_annual_roi.toFixed(1)}% Annual ROI`;
    }
  };

  const getTimeline = () => {
    if (opportunity.exit_strategy === 'sell') {
      return `${opportunity.construction_months} months`;
    } else if (opportunity.exit_strategy === 'hold') {
      return `${opportunity.construction_months} months`;
    } else {
      return `${opportunity.construction_months} months`;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E6E2DE] p-6">
      <div className="mb-4 pb-4 border-b border-[#E6E2DE]">
        <h3 className="text-xl font-medium text-[#1C1917] mb-2">
          {opportunity.address}
        </h3>
        <div className="inline-block bg-[#4A6156]/10 text-[#4A6156] rounded-full px-3 py-1 text-sm font-medium">
          {getStrategyBadge()}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-[#E6E2DE]">
        <div>
          <div className="text-xs text-[#A8A29E] mb-1">Total Investment</div>
          <div className="text-base font-semibold text-[#1C1917]">
            {formatCurrency(opportunity.total_investment)}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A8A29E] mb-1">Expected Return</div>
          <div className="text-base font-semibold text-[#1C1917]">
            {getReturnMetric()}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A8A29E] mb-1">Timeline</div>
          <div className="text-base font-semibold text-[#1C1917]">
            {getTimeline()}
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-[#1C1917] mb-3">
          Included Sections
        </h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Property Details</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Purchase & Acquisition</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Renovation Budget</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Financial Projections</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Exit Strategy Analysis</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#1C1917]">
            <Check size={16} className="text-[#7C9885]" />
            <span>Investment Summary</span>
          </div>
        </div>
      </div>
    </div>
  );
}
