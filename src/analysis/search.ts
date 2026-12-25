// Finds real articles. Both services are free and need no account or key.
import { AnalysisError } from './errors.ts';
import { fetchWithTimeout, type Fetch } from './http.ts';
import { keywords } from './text.ts';

export type FoundArticle = { title: string; source: string; url: string; text: string };

const HEADERS = { 'User-Agent': 'RealityCheck/1.0', 'Api-User-Agent': 'RealityCheck/1.0' };
const MAX_TEXT = 1500;
const MAX_ARTICLES = 12;
const MAX_PASSAGES = 3000;
const FULL_ARTICLES = 3; // how many encyclopedia articles are read in full

async function getJson(fetchFn: Fetch, url: string): Promise<any> {
  const response = await fetchWithTimeout(fetchFn, url, { headers: HEADERS }, 3000); // a slow search is skipped
  if (!response.ok) throw new AnalysisError('errNetwork', 'search service unavailable');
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

// The answer is often far below the introduction. This keeps the opening and the
// paragraphs that mention the claim's words; rare words count for more.
export function bestPassages(full: string, words: string[]): string {
  const [opening = '', ...rest] = full.split(/\n+/).filter((line) => line.length > 60);
  const stems = words.map((word) => word.slice(0, 5)); // "cracking" also matches "cracks"
  const lower = rest.map((line) => line.toLowerCase());
  const rarity = stems.map((stem) => 1 / (1 + lower.filter((line) => line.includes(stem)).length));
  const scored = lower
    .map((line, at) => ({ at, score: stems.reduce((sum, s, i) => sum + (line.includes(s) ? rarity[i] : 0), 0) }))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score);

  const chosen: number[] = [];
  let length = Math.min(opening.length, 600);
  for (const { at } of scored) {
    if (length + rest[at].length > MAX_PASSAGES) continue;
    length += rest[at].length;
    chosen.push(at);
  }
  return [opening.slice(0, 600), ...chosen.sort((a, b) => a - b).map((at) => rest[at])].join('\n');
}

// Replaces an introduction with the useful parts of the whole article.
async function readFully(fetchFn: Fetch, article: FoundArticle, words: string[]): Promise<void> {
  const id = article.url.split('curid=')[1];
  try {
    const data = await getJson(
      fetchFn,
      `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&pageids=${id}`,
    );
    const full = data.query?.pages?.[id]?.extract;
    if (full) article.text = bestPassages(String(full), words);
  } catch {
    // Too slow or unavailable: the introduction we already have is still used.
  }
}

// Runs every search. One failing service does not stop the others.
export async function searchAll(fetchFn: Fetch, queries: string[], claim = ''): Promise<FoundArticle[]> {
  const searches = queries.flatMap((q) => [searchWikipedia(fetchFn, q), searchPapers(fetchFn, q)]);
  const settled = await Promise.allSettled(searches);
  if (settled.every((s) => s.status === 'rejected')) {
    throw new AnalysisError('errNetwork');
  }
  const lists = settled.map((s) => (s.status === 'fulfilled' ? s.value : []));

  // Take one from each list in turn, so no single search fills all the places.
  const unique = new Map<string, FoundArticle>();
  for (let i = 0; i < 4; i++) {
    for (const list of lists) {
      if (list[i] && unique.size < MAX_ARTICLES) unique.set(list[i].url, list[i]);
    }
  }
  const words = keywords([claim, ...queries].join(' '));
  // Drop research papers that only share one word with the claim. Encyclopedia results
  // are kept: their opening often uses other words than the claim does.
  const relevant = [...unique.values()].filter((article) => {
    if (article.source === 'Wikipedia') return true;
    const text = `${article.title} ${article.text}`.toLowerCase();
    return words.filter((word) => text.includes(word.slice(0, 5))).length >= 2;
  });
  const found = relevant.length ? relevant : [...unique.values()];
  const full = found.filter((a) => a.source === 'Wikipedia').slice(0, FULL_ARTICLES);
  await Promise.all(full.map((article) => readFully(fetchFn, article, words)));
  return found;
}
