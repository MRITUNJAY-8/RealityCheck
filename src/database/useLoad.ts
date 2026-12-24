import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { Db } from './db';

// Reads from the database each time a screen is opened, or when reload() is called.
// data is undefined while loading. "load" must only change when its filters change.
export function useLoad<T>(load: (db: Db) => Promise<T>) {
  const db = useSQLiteContext();
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useFocusEffect(
    useCallback(() => {
      // Ignore an old, slow answer if a newer request has started.
      let outdated = false;
      load(db)
        .then((result) => {
          if (outdated) return;
          setData(() => result);
          setFailed(false);
        })
        .catch((error) => {
          console.error('Could not read the database', error);
          if (!outdated) setFailed(true);
        });
      return () => {
        outdated = true;
      };
    }, [db, load, version]),
  );

  return { data, failed, reload };
}
