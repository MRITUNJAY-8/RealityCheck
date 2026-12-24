import { AnalysisError } from './errors.ts';

export type Fetch = typeof fetch;

// fetch, but it gives up after a while instead of waiting forever.
export async function fetchWithTimeout(fetchFn: Fetch, url: string, options: RequestInit, ms: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } catch {
    throw new AnalysisError('Could not connect. Check your internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}
