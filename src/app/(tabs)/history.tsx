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
import { useLanguage } from '../../i18n/LanguageContext';
import { createStyles } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';

type Filter = 'all' | 'saved' | Assessment;

const FILTERS: Filter[] = ['all', 'saved', 'supported', 'contradicted', 'mixed', 'answered', 'insufficient'];

export default function HistoryScreen() {
  const styles = useStyles();
  const { t } = useLanguage();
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
    confirm(t('deleteTitle'), `${item.claim}\n\n${t('deleteText')}`, t('delete'), t('cancel'), () => {
      deleteInvestigation(db, item.id).then(reload).catch(showError);
    });
  }

  return (
    <Screen title={t('history')}>
      <Field label={t('search')} value={search} onChangeText={setSearch} />
      <View style={styles.filters}>
        {FILTERS.map((value) => (
          <Button key={value} label={t(value)} secondary={filter !== value} onPress={() => setFilter(value)} />
        ))}
      </View>

      {failed && (
        <Card icon="alert-circle" title={t('history')} description={t('failed')} />
      )}
      {items?.length === 0 && (
        <Card icon="file-tray" title={t('history')} description={t('none')} />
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
