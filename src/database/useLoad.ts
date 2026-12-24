import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { Db } from './db';

// Reads from the database each time a screen is opened.
// data is undefined while loading. Give a "load" function that does not change.
export function useLoad<T>(load: (db: Db) => Promise<T>) {
  const db = useSQLiteContext();
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);

  useFocusEffect(
    useCallback(() => {
      load(db)
        .then((result) => {
          setData(() => result);
          setFailed(false);
        })
        .catch((error) => {
          console.error('Could not read the database', error);
          setFailed(true);
        });
    }, [db, load]),
  );

  return { data, failed };
}
