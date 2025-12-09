import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { WizardStepIndicator } from './WizardStepIndicator';
import { PropertyStep } from './PropertyStep';
import { FinancialsStep } from './FinancialsStep';
import { StrategyStep } from './StrategyStep';
import { ReviewStep } from './ReviewStep';
import { Button } from '../ui/Button';
import { useOpportunities } from '../../hooks/useOpportunities';

interface NewOpportunityWizardProps {
  userId: string;
}

const steps = [
  { number: 1, label: 'Property' },
  { number: 2, label: 'Financials' },
  { number: 3, label: 'Strategy' },
  { number: 4, label: 'Review' }
];

export function NewOpportunityWizard({ userId }: NewOpportunityWizardProps) {
  const navigate = useNavigate();
  const { createOpportunity } = useOpportunities(userId);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    address: '',
    sqft: 0,
    beds: 0,
    baths: 0,
    year_built: null as number | null,
    purchase_price: 0,
    arv_low: 0,
    arv_mid: 0,
    arv_high: 0,
    renovation_level: 'mid' as 'light' | 'mid' | 'full' | 'custom',
    renovation_rate_per_sqft: null as number | null,
    annual_property_tax: 0,
    monthly_insurance: 0,
    monthly_hoa: 0,
    construction_months: 6,
    days_on_market: 30,
    exit_strategy: 'sell' as 'sell' | 'hold' | 'str',
    deal_source: 'mls',
    market_neighborhood: '',
    notes: '',
    cover_image_url: null as string | null
  });

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const { error } = await createOpportunity(formData);
      if (error) {
        setSubmitError('Failed to create opportunity. Please try again.');
        return;
      }
      navigate('/');
    } catch (error) {
      console.error('Error creating opportunity:', error);
      setSubmitError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStep1Valid = formData.address && formData.sqft > 0 && formData.beds > 0 && formData.baths > 0 && formData.purchase_price > 0;
  const isStep2Valid = formData.arv_mid > 0;

  const canProceed = () => {
    if (currentStep === 1) return isStep1Valid;
    if (currentStep === 2) return isStep2Valid;
    return true;
  };

  return (
    <div className="fixed inset-0 bg-[#FAF9F7] z-50 overflow-y-auto">
      <div className="min-h-screen flex flex-col">
        <div
          className="sticky top-0 bg-white border-b border-[#E6E2DE] z-10"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          <div className="flex items-center justify-between px-4 h-14">
            <h1 className="text-lg font-medium text-[#1C1917]">New Opportunity</h1>
            <button
              onClick={handleCancel}
              className="p-2 -mr-2 text-[#1C1917] hover:bg-[#FAF9F7] rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <WizardStepIndicator currentStep={currentStep} steps={steps} />
        </div>

        <div className="flex-1 px-4 py-6">
          {currentStep === 1 && (
            <PropertyStep formData={formData} onChange={handleChange} userId={userId} />
          )}
          {currentStep === 2 && (
            <FinancialsStep formData={formData} onChange={handleChange} />
          )}
          {currentStep === 3 && (
            <StrategyStep formData={formData} onChange={handleChange} />
          )}
          {currentStep === 4 && (
            <ReviewStep formData={formData} />
          )}
        </div>

        <div
          className="sticky bottom-0 bg-white border-t border-[#E6E2DE] px-4 py-4"
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          {submitError && (
            <div className="mb-3 p-3 bg-[#C97564]/10 border border-[#C97564]/30 rounded-lg">
              <p className="text-sm text-[#C97564]">{submitError}</p>
            </div>
          )}
          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button
                variant="ghost"
                onClick={handleBack}
                className="flex-1"
              >
                Back
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={handleCancel}
              className={currentStep === 1 ? 'flex-1' : ''}
            >
              Cancel
            </Button>
            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex-1"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? 'Creating...' : 'Create Opportunity'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
