import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { RenovationLevelPicker } from './RenovationLevelPicker';
import { calculateRenovationBudget, formatCurrency, RENOVATION_LABELS, type RenovationLevel } from '../../lib/dealCalculations';

interface FinancialsStepProps {
  formData: any;
  onChange: (field: string, value: any) => void;
}

export function FinancialsStep({ formData, onChange }: FinancialsStepProps) {
  const renovationBudget = calculateRenovationBudget(
    formData.sqft || 0,
    formData.renovation_level || 'mid',
    formData.renovation_rate_per_sqft
  );

  const handleRenovationLevelChange = (level: RenovationLevel) => {
    onChange('renovation_level', level);
    if (level !== 'custom') {
      onChange('renovation_rate_per_sqft', null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Financial Analysis</h2>

        <div className="space-y-4">
          <Input
            label="After Repair Value (ARV) - Mid Estimate"
            type="number"
            placeholder="0"
            value={formData.arv_mid || ''}
            onChange={(e) => onChange('arv_mid', parseFloat(e.target.value) || 0)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="ARV - Low Estimate"
              type="number"
              placeholder="0"
              value={formData.arv_low || ''}
              onChange={(e) => onChange('arv_low', parseFloat(e.target.value) || 0)}
            />
            <Input
              label="ARV - High Estimate"
              type="number"
              placeholder="0"
              value={formData.arv_high || ''}
              onChange={(e) => onChange('arv_high', parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Renovation Level</h2>
        <RenovationLevelPicker
          value={formData.renovation_level || 'mid'}
          onChange={handleRenovationLevelChange}
        />

        {formData.renovation_level === 'custom' && (
          <div className="mt-4">
            <Input
              label="Custom Rate per Sqft"
              type="number"
              placeholder="75"
              value={formData.renovation_rate_per_sqft || ''}
              onChange={(e) => onChange('renovation_rate_per_sqft', parseFloat(e.target.value) || 0)}
            />
          </div>
        )}

        {formData.sqft > 0 && (
          <Card padding="md" className="mt-4 bg-[#DCD7D1]/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-medium text-[#1C1917]">
                  {formatCurrency(renovationBudget)}
                </p>
                <p className="text-xs text-[#A8A29E] mt-1">
                  {RENOVATION_LABELS[(formData.renovation_level || 'mid') as RenovationLevel]} renovation • $
                  {formData.renovation_level === 'custom' && formData.renovation_rate_per_sqft
                    ? formData.renovation_rate_per_sqft
                    : formData.renovation_level === 'light' ? 35
                    : formData.renovation_level === 'full' ? 150
                    : 75}
                  /sqft × {formData.sqft} sqft
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Holding Costs</h2>
        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Annual Property Tax"
            type="number"
            placeholder="0"
            value={formData.annual_property_tax || ''}
            onChange={(e) => onChange('annual_property_tax', parseFloat(e.target.value) || 0)}
          />
          <Input
            label="Monthly Insurance"
            type="number"
            placeholder="0"
            value={formData.monthly_insurance || ''}
            onChange={(e) => onChange('monthly_insurance', parseFloat(e.target.value) || 0)}
          />
          <Input
            label="Monthly HOA"
            type="number"
            placeholder="0"
            value={formData.monthly_hoa || ''}
            onChange={(e) => onChange('monthly_hoa', parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Timeline Estimates</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Construction (Months)"
            type="number"
            placeholder="6"
            value={formData.construction_months || ''}
            onChange={(e) => onChange('construction_months', parseInt(e.target.value) || 6)}
          />
          <Input
            label="Days on Market"
            type="number"
            placeholder="30"
            value={formData.days_on_market || ''}
            onChange={(e) => onChange('days_on_market', parseInt(e.target.value) || 30)}
          />
        </div>
      </div>
    </div>
  );
}
