// Finds real articles. Both services are free and need no account or key.
import { AnalysisError } from './errors.ts';
import { fetchWithTimeout, type Fetch } from './http.ts';

export type FoundArticle = { title: string; source: string; url: string; text: string };

const HEADERS = { 'User-Agent': 'RealityCheck/1.0', 'Api-User-Agent': 'RealityCheck/1.0' };
const MAX_TEXT = 1500;
const MAX_ARTICLES = 12;

async function getJson(fetchFn: Fetch, url: string): Promise<any> {
  const response = await fetchWithTimeout(fetchFn, url, { headers: HEADERS }, 15000);
  if (!response.ok) throw new AnalysisError('A search service is unavailable. Try again shortly.');
  return response.json();
}

export async function searchWikipedia(fetchFn: Fetch, query: string): Promise<FoundArticle[]> {
  const url =
    'https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=3' +
    `&prop=extracts&exintro=1&explaintext=1&exlimit=3&gsrsearch=${encodeURIComponent(query)}`;
  const data = await getJson(fetchFn, url);
  const pages: any[] = Object.values(data.query?.pages ?? {});
  return pages
    .filter((page) => page.extract)
    .sort((a, b) => a.index - b.index)
    .map((page) => ({
      title: page.title,
      source: 'Wikipedia',
      url: `https://en.wikipedia.org/?curid=${page.pageid}`,
      text: String(page.extract).slice(0, MAX_TEXT),
    }));
}

// Europe PMC is a large free library of medical and life-science research.
export async function searchPapers(fetchFn: Fetch, query: string): Promise<FoundArticle[]> {
  const url =
    'https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&pageSize=4' +
    `&query=${encodeURIComponent(`(${query}) AND HAS_ABSTRACT:y`)}`;
  const data = await getJson(fetchFn, url);
  const results: any[] = data.resultList?.result ?? [];
  return results
    .filter((paper) => paper.abstractText)
    .map((paper) => ({
      title: String(paper.title).replace(/<[^>]+>/g, ''),
      source: [paper.journalInfo?.journal?.title ?? 'Research paper', paper.pubYear].filter(Boolean).join(', '),
      url: `https://europepmc.org/article/${paper.source}/${paper.id}`,
      // Conclusions are at the end of an abstract, so keep the end if it is long.
      text: String(paper.abstractText).replace(/<[^>]+>/g, ' ').slice(-MAX_TEXT),
    }));
}

// Runs every search. One failing service does not stop the others.
export async function searchAll(fetchFn: Fetch, queries: string[]): Promise<FoundArticle[]> {
  const searches = queries.flatMap((q) => [searchWikipedia(fetchFn, q), searchPapers(fetchFn, q)]);
  const settled = await Promise.allSettled(searches);
  if (settled.every((s) => s.status === 'rejected')) {
    throw new AnalysisError('Could not search. Check your internet connection and try again.');
  }
  const lists = settled.map((s) => (s.status === 'fulfilled' ? s.value : []));

  // Take one from each list in turn, so no single search fills all the places.
  const unique = new Map<string, FoundArticle>();
  for (let i = 0; i < 4; i++) {
    for (const list of lists) {
      if (list[i] && unique.size < MAX_ARTICLES) unique.set(list[i].url, list[i]);
    }
  }
  return [...unique.values()];
}
