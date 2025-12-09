import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOpportunities } from '../hooks/useOpportunities';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { formatCurrency, getROIColor } from '../lib/dealCalculations';
import { MapPin, TrendingUp, Home as HomeIcon } from 'lucide-react';

interface DealsProps {
  userId: string;
}

type StatusFilter = 'all' | 'new' | 'analyzing' | 'pursue' | 'pass';

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'analyzing', label: 'Analyzing' },
  { value: 'pursue', label: 'Pursue' },
  { value: 'pass', label: 'Pass' }
];

const statusBadgeStyles = {
  new: 'bg-[#E6E2DE] text-[#1C1917]',
  analyzing: 'bg-[#E4A853]/20 text-[#E4A853]',
  pursue: 'bg-[#7C9885]/20 text-[#7C9885]',
  pass: 'bg-[#C97564]/20 text-[#C97564]',
  archived: 'bg-[#A8A29E]/20 text-[#A8A29E]'
};

export function Deals({ userId }: DealsProps) {
  const navigate = useNavigate();
  const { opportunities, loading } = useOpportunities(userId);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredOpportunities = opportunities.filter(opp => {
    if (statusFilter === 'all') return true;
    return opp.status === statusFilter;
  });

  const totalDeals = opportunities.length;
  const pursueCount = opportunities.filter(o => o.status === 'pursue').length;
  const avgROI = opportunities.length > 0
    ? opportunities.reduce((sum, o) => sum + o.sell_roi_percent, 0) / opportunities.length
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-[#A8A29E]">Loading deals...</p>
      </div>
    );
  }

  if (opportunities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <HomeIcon size={48} className="text-[#A8A29E]" strokeWidth={1.5} />
          </div>
          <h2 className="text-lg font-medium text-[#1C1917] mb-2">No deals yet</h2>
          <p className="text-sm text-[#A8A29E] mb-6">
            Add your first property to start analyzing
          </p>
          <Button onClick={() => navigate('/new')}>
            Add Deal
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card padding="md">
          <p className="text-xs text-[#A8A29E] uppercase tracking-wide mb-1">Deals</p>
          <p className="text-2xl font-medium text-[#1C1917]">{totalDeals}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[#A8A29E] uppercase tracking-wide mb-1">Pursue</p>
          <p className="text-2xl font-medium text-[#7C9885]">{pursueCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[#A8A29E] uppercase tracking-wide mb-1">Avg ROI</p>
          <p
            className="text-2xl font-medium"
            style={{ color: getROIColor(avgROI) }}
          >
            {avgROI.toFixed(0)}%
          </p>
        </Card>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {statusFilters.map(filter => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              statusFilter === filter.value
                ? 'bg-[#C4745A] text-white'
                : 'bg-white border border-[#E6E2DE] text-[#1C1917]'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredOpportunities.map((opportunity) => (
          <Card
            key={opportunity.id}
            padding="none"
            className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/opportunity/${opportunity.id}`)}
          >
            <div className="aspect-[16/9] bg-[#F5F4F2] flex items-center justify-center">
              {opportunity.cover_image_url ? (
                <img
                  src={opportunity.cover_image_url}
                  alt={opportunity.address}
                  className="w-full h-full object-cover"
                />
              ) : (
                <HomeIcon size={48} className="text-[#A8A29E]" strokeWidth={1.5} />
              )}
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-[#1C1917] truncate">
                    {opportunity.address || 'Untitled Property'}
                  </h3>
                  <p className="text-sm text-[#A8A29E]">
                    {opportunity.market_neighborhood || 'Location not specified'}
                  </p>
                </div>
                <span
                  className={`ml-2 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                    statusBadgeStyles[opportunity.status]
                  }`}
                >
                  {opportunity.status.charAt(0).toUpperCase() + opportunity.status.slice(1)}
                </span>
              </div>

              <div className="flex items-center gap-1 text-sm text-[#A8A29E] mb-4">
                <MapPin size={14} />
                <span>
                  {formatCurrency(opportunity.purchase_price)} purchase • {opportunity.sqft} sqft • {opportunity.beds}bd/{opportunity.baths}ba
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#FAF9F7] rounded-xl p-3">
                  <p className="text-xs text-[#A8A29E] mb-1">Profit</p>
                  <p
                    className="text-sm font-medium"
                    style={{
                      color: opportunity.sell_net_profit >= 0 ? '#7C9885' : '#C97564'
                    }}
                  >
                    {formatCurrency(opportunity.sell_net_profit)}
                  </p>
                </div>
                <div className="bg-[#FAF9F7] rounded-xl p-3">
                  <p className="text-xs text-[#A8A29E] mb-1 flex items-center gap-1">
                    <TrendingUp size={12} />
                    ROI
                  </p>
                  <p
                    className="text-sm font-medium"
                    style={{ color: getROIColor(opportunity.sell_roi_percent) }}
                  >
                    {opportunity.sell_roi_percent.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-[#FAF9F7] rounded-xl p-3">
                  <p className="text-xs text-[#A8A29E] mb-1">Strategy</p>
                  <p className="text-sm font-medium text-[#1C1917]">
                    {opportunity.exit_strategy === 'sell' ? 'Sell' : opportunity.exit_strategy === 'hold' ? 'Hold' : 'STR'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
