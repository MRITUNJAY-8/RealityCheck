// The few database operations we use. The phone's SQLite (expo-sqlite) has all
// of these, and the tests provide the same ones on the Mac.
export type DbValue = string | number | null;

export type Db = {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: DbValue[]): Promise<{ lastInsertRowId: number; changes: number }>;
  getFirstAsync<T>(sql: string, params: DbValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params: DbValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
};
