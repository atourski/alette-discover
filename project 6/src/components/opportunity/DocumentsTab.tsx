import { Inbox, BarChart3 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export function DocumentsTab() {
  return (
    <div className="px-4 py-6 space-y-6">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-medium text-[#1C1917]">Captured Items</h2>
            <p className="text-xs text-[#A8A29E]">From SMS, email, and uploads</p>
          </div>
        </div>
        <Card padding="lg">
          <div className="flex flex-col items-center text-center py-8">
            <Inbox size={48} className="text-[#A8A29E] mb-4" strokeWidth={1.5} />
            <h3 className="text-base font-medium text-[#1C1917] mb-2">
              No captured items yet
            </h3>
            <p className="text-sm text-[#A8A29E]">
              Items from SMS, email, and uploads will appear here
            </p>
          </div>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-medium text-[#1C1917]">Comparable Sales</h2>
          </div>
          <Button variant="primary" className="text-sm">
            + Add Comp
          </Button>
        </div>
        <Card padding="lg">
          <div className="flex flex-col items-center text-center py-8">
            <BarChart3 size={48} className="text-[#A8A29E] mb-4" strokeWidth={1.5} />
            <h3 className="text-base font-medium text-[#1C1917] mb-2">
              No comparable sales added yet
            </h3>
            <p className="text-sm text-[#A8A29E]">
              Add comps to validate your ARV estimates
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
