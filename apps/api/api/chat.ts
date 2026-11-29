// POST /api/chat — the Rhea app sends the conversation and today's context; Rhea answers.
// The Anthropic API key lives only here, as the ANTHROPIC_API_KEY environment variable on Vercel.
import Anthropic from '@anthropic-ai/sdk';
import { askRhea, parseRequest } from '../lib/rhea.js';

const client = new Anthropic();

// The app runs on phones (no CORS) and on the web during development (needs CORS).
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Rhea-App',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: 'Rhea is not set up yet: add ANTHROPIC_API_KEY on Vercel.' });

  // A light gate so random visitors can't spend the AI budget. The value ships inside the app, so
  // it is not a real secret: replace it with user accounts before a public launch.
  const appKey = process.env.RHEA_APP_KEY;
  if (appKey && request.headers.get('X-Rhea-App') !== appKey) return json(401, { error: 'Unknown app.' });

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
