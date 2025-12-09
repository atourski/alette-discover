import { Check } from 'lucide-react';

interface Step {
  label: string;
  number: number;
}

interface WizardStepIndicatorProps {
  currentStep: number;
  steps: Step[];
}

export function WizardStepIndicator({ currentStep, steps }: WizardStepIndicatorProps) {
  return (
    <div className="flex items-center justify-between px-4 py-6">
      {steps.map((step, index) => {
        const isCompleted = currentStep > step.number;
        const isCurrent = currentStep === step.number;
        const isFuture = currentStep < step.number;

        return (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm transition-all
                  ${isCompleted ? 'bg-[#4A6156] text-white' : ''}
                  ${isCurrent ? 'bg-[#4A6156] text-white' : ''}
                  ${isFuture ? 'bg-[#E6E2DE] text-[#A8A29E]' : ''}
                `}
              >
                {isCompleted ? <Check size={20} /> : step.number}
              </div>
              <span
                className={`text-xs font-medium mt-2 text-center transition-colors
                  ${isCurrent ? 'text-[#1C1917]' : 'text-[#A8A29E]'}
                `}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-2 transition-colors ${
                  currentStep > step.number ? 'bg-[#4A6156]' : 'bg-[#E6E2DE]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
