import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Field } from '../../components/Field';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Screen } from '../../components/Screen';
import type { Db } from '../../database/db';
import { deleteInvestigation, listInvestigations, setSaved } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import type { Assessment, InvestigationSummary } from '../../models/types';
import { createStyles } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';

type Filter = 'all' | 'saved' | Assessment;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'saved', label: 'Saved' },
  { value: 'supported', label: 'Supported' },
  { value: 'contradicted', label: 'Contradicted' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'insufficient', label: 'Insufficient' },
];

export default function HistoryScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  // A new "load" function is made when the search or filter changes, which reloads.
  const load = useCallback(
    (database: Db) =>
      listInvestigations(database, {
        search,
        savedOnly: filter === 'saved',
        assessment: filter === 'all' || filter === 'saved' ? undefined : filter,
      }),
    [search, filter],
  );
  const { data: items, failed, reload } = useLoad(load);

  function toggleSave(item: InvestigationSummary) {
    setSaved(db, item.id, !item.isSaved).then(reload).catch(showError);
  }

  function remove(item: InvestigationSummary) {
    confirm('Delete this report?', `"${item.claim}" will be permanently removed.`, 'Delete', () => {
      deleteInvestigation(db, item.id).then(reload).catch(showError);
    });
  }

  return (
    <Screen title="History" subtitle="Investigations stored on this phone.">
      <Field label="Search claims" placeholder="Type a word" value={search} onChangeText={setSearch} />
      <View style={styles.filters}>
        {FILTERS.map(({ value, label }) => (
          <Button key={value} label={label} secondary={filter !== value} onPress={() => setFilter(value)} />
        ))}
      </View>

      {failed && (
        <Card icon="alert-circle" title="Could not load history" description="Close the app and open it again." />
      )}
      {items?.length === 0 && (
        <Card icon="file-tray" title="Nothing found" description="Try another search or filter." />
      )}
      {items?.map((item) => (
        <InvestigationCard
          key={item.id}
          item={item}
          onToggleSave={() => toggleSave(item)}
          onDelete={() => remove(item)}
        />
      ))}
    </Screen>
  );
}

const useStyles = createStyles(() => ({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
