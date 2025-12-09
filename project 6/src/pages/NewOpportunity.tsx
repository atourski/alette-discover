import { NewOpportunityWizard } from '../components/discover/NewOpportunityWizard';

interface NewOpportunityProps {
  userId: string;
}

export function NewOpportunity({ userId }: NewOpportunityProps) {
  return <NewOpportunityWizard userId={userId} />;
}
