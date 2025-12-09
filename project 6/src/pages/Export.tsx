import { useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOpportunities } from '../hooks/useOpportunities';
import { ExportPreview } from '../components/export/ExportPreview';
import { ExportFormatPicker } from '../components/export/ExportFormatPicker';
import { Button } from '../components/ui/Button';
import { generatePDFContent, downloadPDF, ExportFormat } from '../lib/pdfGenerator';
import { formatAsText, copyToClipboard } from '../lib/textFormatter';

export function Export() {
  const { user } = useAuth();
  const { opportunities, loading } = useOpportunities(user?.id);
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('full');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const selectedOpportunity = opportunities.find(opp => opp.id === selectedOpportunityId);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGeneratePDF = async () => {
    if (!selectedOpportunity) return;

    setIsGenerating(true);
    try {
      const html = generatePDFContent(selectedOpportunity, selectedFormat);
      const filename = `${selectedOpportunity.address.replace(/[^a-zA-Z0-9]/g, '_')}_Analysis.pdf`;
      downloadPDF(html, filename);
      showToast('PDF generated successfully', 'success');
    } catch (error) {
      console.error('PDF generation error:', error);
      showToast('Failed to generate PDF. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyAsText = async () => {
    if (!selectedOpportunity) return;

    setIsCopying(true);
    try {
      const text = formatAsText(selectedOpportunity);
      await copyToClipboard(text);
      showToast('Copied to clipboard', 'success');
    } catch (error) {
      console.error('Copy error:', error);
      showToast('Failed to copy to clipboard. Please try again.', 'error');
    } finally {
      setIsCopying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 size={32} className="text-[#4A6156] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-4">
      <div className="mb-6">
        <h1 className="text-2xl font-medium text-[#1C1917] mb-2">Export</h1>
        <p className="text-sm text-[#A8A29E]">
          Generate professional packages for lenders and partners
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-xs font-medium text-[#A8A29E] uppercase tracking-wide mb-2">
          Select Property
        </label>
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-full bg-white border border-[#E6E2DE] rounded-2xl px-4 py-4 text-left flex items-center justify-between"
          >
            <span className={selectedOpportunity ? 'text-[#1C1917]' : 'text-[#A8A29E]'}>
              {selectedOpportunity ? selectedOpportunity.address : 'Choose a property...'}
            </span>
            <ChevronDown
              size={20}
              className={`text-[#A8A29E] transition-transform ${showDropdown ? 'rotate-180' : ''}`}
            />
          </button>

          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E6E2DE] rounded-2xl shadow-lg overflow-hidden z-10">
              {opportunities.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#A8A29E]">
                  No properties available. Create an opportunity first.
                </div>
              ) : (
                opportunities.map(opp => (
                  <button
                    key={opp.id}
                    onClick={() => {
                      setSelectedOpportunityId(opp.id);
                      setShowDropdown(false);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-[#FAF9F7] transition-colors border-b border-[#E6E2DE] last:border-b-0"
                  >
                    <div className="text-sm font-medium text-[#1C1917]">
                      {opp.address}
                    </div>
                    <div className="text-xs text-[#A8A29E] mt-1">
                      {opp.exit_strategy === 'sell' ? 'Sell' : opp.exit_strategy === 'hold' ? 'Hold' : 'STR'}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {!selectedOpportunity ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <p className="text-sm text-[#A8A29E]">
            Select a property to generate export package
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <ExportPreview opportunity={selectedOpportunity} />

          <div>
            <h2 className="text-base font-medium text-[#1C1917] mb-4">
              Export Format
            </h2>
            <ExportFormatPicker
              selectedFormat={selectedFormat}
              onFormatChange={setSelectedFormat}
            />
          </div>

          <div className="space-y-3">
            <Button
              onClick={handleGeneratePDF}
              disabled={isGenerating}
              fullWidth
              className="py-4 text-base"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={20} className="animate-spin" />
                  Generating...
                </span>
              ) : (
                'Generate PDF'
              )}
            </Button>

            <Button
              onClick={handleCopyAsText}
              disabled={isCopying}
              variant="ghost"
              fullWidth
              className="py-4 text-base"
            >
              {isCopying ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={20} className="animate-spin" />
                  Copying...
                </span>
              ) : (
                'Copy as Text'
              )}
            </Button>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full shadow-lg ${
            toast.type === 'success'
              ? 'bg-[#7C9885] text-white'
              : 'bg-[#C97564] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
