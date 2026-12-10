// Shared bits for the API's endpoints.

// The app runs on phones (no CORS) and on the web during development (needs CORS).
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Rhea-App',
};

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

export const preflight = () => new Response(null, { status: 204, headers: CORS });

/** A light gate so random visitors can't spend the AI budget. The value ships inside the app, so
 * it is not a real secret: replace it with user accounts before a public launch. */
export const knownApp = (request: Request) => {
  const appKey = process.env.RHEA_APP_KEY;
  return !appKey || request.headers.get('X-Rhea-App') === appKey;
};
