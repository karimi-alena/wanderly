// POST /api/chat — the Rhea app sends the conversation and today's context; Rhea answers.
// The Anthropic API key lives only here, as the ANTHROPIC_API_KEY environment variable on Vercel.
import Anthropic from '@anthropic-ai/sdk';
import { json, knownApp, preflight } from '../lib/http.js';
import { askRhea, parseRequest } from '../lib/rhea.js';

const client = new Anthropic();

export function OPTIONS() {
  return preflight();
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: 'Rhea is not set up yet: add ANTHROPIC_API_KEY on Vercel.' });

  if (!knownApp(request)) return json(401, { error: 'Unknown app.' });

  let req;
  try {
    req = parseRequest(await request.json());
  } catch (e) {
    return json(400, { error: e instanceof Error ? e.message : 'Bad request.' });
  }

  try {
    return json(200, await askRhea(client, req));
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('Anthropic key missing or invalid');
      return json(503, { error: 'Rhea is not set up yet.' });
    }
    if (error instanceof Anthropic.RateLimitError) return json(429, { error: 'Rhea is busy, try again in a moment.' });
    if (error instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${error.status}: ${error.message}`);
      return json(502, { error: 'Rhea could not answer right now.' });
    }
    console.error(error);
    return json(500, { error: 'Something went wrong.' });
  }
}
