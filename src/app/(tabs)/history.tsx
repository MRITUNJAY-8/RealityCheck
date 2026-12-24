import { Card } from '../../components/Card';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Screen } from '../../components/Screen';
import { listInvestigations } from '../../database/investigationRepository';
import type { Db } from '../../database/db';
import { useLoad } from '../../database/useLoad';

const loadAll = (db: Db) => listInvestigations(db);

export default function HistoryScreen() {
  const { data: items, failed } = useLoad(loadAll);

  return (
    <Screen title="History" subtitle="Investigations stored on this phone.">
      {failed && (
        <Card icon="alert-circle" title="Could not load history" description="Close the app and open it again." />
      )}
      {items?.length === 0 && (
        <Card icon="file-tray" title="Nothing here yet" description="Your investigations will appear here." />
      )}
      {items?.map((item) => <InvestigationCard key={item.id} item={item} />)}
    </Screen>
  );
}
