// Sends one question to Google's Gemini and gets the answer back as data.
import { PROXY_URL } from '../config.ts';
import { AnalysisError } from './errors.ts';
import { fetchWithTimeout, type Fetch } from './http.ts';

const URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';

// Free-tier models, fastest first. "thinking_level" is how long a model reasons
// before answering. If one is slow, busy or over its limit, the next is tried.
const MODELS = [
  { model: 'gemini-3.5-flash-lite', thinking_level: 'minimal' },
  { model: 'gemini-3.1-flash-lite', thinking_level: 'minimal' },
  { model: 'gemini-3.8-flash', thinking_level: 'low' },
];
const WAIT_MS = 25000;

export async function askGemini(
  fetchFn: Fetch,
  apiKey: string,
  instructions: string | object[], // text, or text with a picture
  schema: object,
): Promise<any> {
  let status = 0;
  for (const { model, thinking_level } of MODELS) {
    const response = await fetchWithTimeout(
      fetchFn,
      PROXY_URL || URL,
      {
        method: 'POST',
        // The key goes in a header, never in the web address. The middleman adds its own.
        headers: {
          'Content-Type': 'application/json',
          'Api-Revision': '2026-05-20',
          ...(PROXY_URL ? {} : { 'x-goog-api-key': apiKey }),
        },
        body: JSON.stringify({
          model,
          input: instructions,
          store: false,
          generation_config: { thinking_level },
          response_format: { type: 'text', mime_type: 'application/json', schema },
        }),
      },
      WAIT_MS,
    ).catch(() => null);
    if (!response) continue; // no answer in time: try the next model

    if (response.ok) {
      const data: any = await response.json();
      const text = (data.steps ?? [])
        .filter((step: any) => step.type === 'model_output')
        .flatMap((step: any) => step.content ?? [])
        .map((part: any) => part.text ?? '')
        .join('');
      try {
        return JSON.parse(text);
      } catch {
        throw new AnalysisError('errAi', 'unreadable answer');
      }
    }

    status = response.status;
    const body = await response.text().catch(() => '');
    if (status === 401 || status === 403 || /api.?key/i.test(body)) {
      throw new AnalysisError('errKey');
    }
  }

  if (status === 429) throw new AnalysisError('errLimit');
  throw new AnalysisError('errAi', `AI service error ${status}`);
}
