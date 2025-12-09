import { RenovationLevel, RENOVATION_RATES, RENOVATION_LABELS, RENOVATION_DESCRIPTIONS } from '../../lib/dealCalculations';
import { Card } from '../ui/Card';

interface RenovationLevelPickerProps {
  value: RenovationLevel;
  onChange: (level: RenovationLevel) => void;
}

export function RenovationLevelPicker({ value, onChange }: RenovationLevelPickerProps) {
  const levels: RenovationLevel[] = ['light', 'mid', 'full', 'custom'];

  return (
    <div className="grid grid-cols-2 gap-3">
      {levels.map((level) => {
        const isSelected = value === level;
        const rate = level !== 'custom' ? RENOVATION_RATES[level] : null;

        return (
          <button
            key={level}
            type="button"
            onClick={() => onChange(level)}
            className="text-left"
          >
            <Card
              padding="md"
              className={`transition-all ${
                isSelected
                  ? 'border-[#4A6156] bg-[#4A6156]/5'
                  : 'hover:border-[#4A6156]/50'
              }`}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#1C1917]">{RENOVATION_LABELS[level]}</span>
                  {rate && <span className="text-sm text-[#A8A29E]">${rate}/sqft</span>}
                </div>
                <p className="text-xs text-[#A8A29E]">{RENOVATION_DESCRIPTIONS[level]}</p>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
