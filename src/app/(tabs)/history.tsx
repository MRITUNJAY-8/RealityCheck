import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { Card } from '../../components/Card';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Screen } from '../../components/Screen';
import { listInvestigations } from '../../database/investigationRepository';
import type { InvestigationSummary } from '../../models/types';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  // "State": when it changes, the screen redraws. null = still loading.
  const [items, setItems] = useState<InvestigationSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Reload every time this tab is opened.
  useFocusEffect(
    useCallback(() => {
      listInvestigations(db)
        .then((rows) => {
          setItems(rows);
          setFailed(false);
        })
        .catch((error) => {
          console.error('Could not load history', error);
          setFailed(true);
        });
    }, [db]),
  );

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
