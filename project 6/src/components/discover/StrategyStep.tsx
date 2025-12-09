import { Info } from 'lucide-react';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { ExitStrategyPicker } from './ExitStrategyPicker';

interface StrategyStepProps {
  formData: any;
  onChange: (field: string, value: any) => void;
}

const dealSources = [
  'MLS',
  'Wholesaler',
  'Direct Mail',
  'Driving for Dollars',
  'Referral',
  'Other'
];

export function StrategyStep({ formData, onChange }: StrategyStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-1">Exit Strategy & Deal Context</h2>
        <p className="text-sm text-[#A8A29E] mb-4">How do you plan to exit this deal?</p>

        <ExitStrategyPicker
          value={formData.exit_strategy || 'sell'}
          onChange={(strategy) => onChange('exit_strategy', strategy)}
        />
      </div>

      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-1">
          Deal Context <span className="text-[#A8A29E] font-normal text-sm">(Optional)</span>
        </h2>

        <div className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-[#1C1917] mb-1.5">
              How did you find this?
            </label>
            <select
              value={formData.deal_source || 'mls'}
              onChange={(e) => onChange('deal_source', e.target.value)}
              className="w-full rounded-xl border border-[#E6E2DE] px-4 py-3 text-[#1C1917] focus:border-[#C4745A] focus:outline-none transition-colors"
            >
              {dealSources.map((source) => (
                <option key={source.toLowerCase().replace(/\s+/g, '_')} value={source.toLowerCase().replace(/\s+/g, '_')}>
                  {source}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Market/Neighborhood"
            placeholder="e.g., Highland Park, East Austin"
            value={formData.market_neighborhood || ''}
            onChange={(e) => onChange('market_neighborhood', e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-[#1C1917] mb-1.5">
              Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => onChange('notes', e.target.value)}
              placeholder="Add any additional notes about this deal..."
              rows={4}
              className="w-full rounded-xl border border-[#E6E2DE] px-4 py-3 text-[#1C1917] focus:border-[#C4745A] focus:outline-none transition-colors resize-none"
            />
          </div>
        </div>
      </div>

      <Card padding="md" className="bg-[#E4A853]/10 border-[#E4A853]/30">
        <div className="flex gap-3">
          <Info size={20} className="text-[#E4A853] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#1C1917] mb-1">Strategic Note</p>
            <p className="text-xs text-[#A8A29E]">
              Your exit strategy influences renovation decisions, ARV calculations, and financial modeling. You can change this later.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
