import { Home, RefreshCw, Calendar } from 'lucide-react';
import { Card } from '../ui/Card';

type ExitStrategy = 'sell' | 'hold' | 'str';

interface ExitStrategyPickerProps {
  value: ExitStrategy;
  onChange: (strategy: ExitStrategy) => void;
}

const strategies = [
  {
    value: 'sell' as ExitStrategy,
    icon: Home,
    title: 'Traditional Flip',
    description: 'Renovate and sell for profit'
  },
  {
    value: 'hold' as ExitStrategy,
    icon: RefreshCw,
    title: 'Hold (BRRRR)',
    description: 'Refinance and rent for income'
  },
  {
    value: 'str' as ExitStrategy,
    icon: Calendar,
    title: 'Short-Term Rental',
    description: 'Airbnb / VRBO strategy'
  }
];

export function ExitStrategyPicker({ value, onChange }: ExitStrategyPickerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {strategies.map((strategy) => {
        const Icon = strategy.icon;
        const isSelected = value === strategy.value;

        return (
          <button
            key={strategy.value}
            type="button"
            onClick={() => onChange(strategy.value)}
            className="text-left"
          >
            <Card
              padding="lg"
              className={`transition-all ${
                isSelected
                  ? 'border-[#4A6156] bg-[#4A6156]/5'
                  : 'hover:border-[#4A6156]/50'
              }`}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div
                  className={`p-3 rounded-full ${
                    isSelected ? 'bg-[#4A6156] text-white' : 'bg-[#E6E2DE] text-[#A8A29E]'
                  }`}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-medium text-[#1C1917] mb-1">{strategy.title}</h3>
                  <p className="text-xs text-[#A8A29E]">{strategy.description}</p>
                </div>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
