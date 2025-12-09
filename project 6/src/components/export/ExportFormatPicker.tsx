import { FileText, BarChart3, ClipboardList } from 'lucide-react';
import { ExportFormat } from '../../lib/pdfGenerator';

interface ExportFormatPickerProps {
  selectedFormat: ExportFormat;
  onFormatChange: (format: ExportFormat) => void;
}

export function ExportFormatPicker({ selectedFormat, onFormatChange }: ExportFormatPickerProps) {
  const formats: Array<{
    id: ExportFormat;
    icon: typeof FileText;
    title: string;
    description: string;
    bestFor: string;
  }> = [
    {
      id: 'full',
      icon: FileText,
      title: 'Full Lender Package',
      description: 'Complete analysis with all financial details',
      bestFor: 'Bank loans, hard money lenders'
    },
    {
      id: 'summary',
      icon: BarChart3,
      title: 'Investment Summary',
      description: 'Key metrics and ROI projections only',
      bestFor: 'Partners, quick reviews'
    },
    {
      id: 'overview',
      icon: ClipboardList,
      title: 'Property Overview',
      description: 'Basic property and purchase details',
      bestFor: 'Initial inquiries'
    }
  ];

  return (
    <div className="space-y-3">
      {formats.map((format) => {
        const Icon = format.icon;
        const isSelected = selectedFormat === format.id;

        return (
          <button
            key={format.id}
            onClick={() => onFormatChange(format.id)}
            className={`w-full bg-white rounded-2xl border p-4 text-left transition-all ${
              isSelected
                ? 'border-[#4A6156] bg-[#4A6156]/5'
                : 'border-[#E6E2DE] hover:border-[#4A6156]/30'
            }`}
          >
            <div className="flex items-start gap-3">
              <Icon
                size={20}
                className={isSelected ? 'text-[#4A6156]' : 'text-[#A8A29E]'}
              />
              <div className="flex-1">
                <div
                  className={`text-base font-medium mb-1 ${
                    isSelected ? 'text-[#4A6156]' : 'text-[#1C1917]'
                  }`}
                >
                  {format.title}
                </div>
                <div className="text-sm text-[#A8A29E] mb-1">
                  {format.description}
                </div>
                <div className="text-xs text-[#A8A29E]">
                  Best for: {format.bestFor}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
