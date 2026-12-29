import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { type ErrorRequestHandler } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { join } from 'node:path';
import { cleanRequestPath } from './app/core/request-path';
import { DEFAULT_SEASON } from './app/core/season';
const browserDistFolder = join(import.meta.dirname, '../browser');
/** Where Spring runs: localhost:8080 on your PC, stats-api:8080 inside Docker. */
const apiUrl = process.env['API_URL'] ?? 'http://localhost:8080';
const app = express();
const angularApp = new AngularNodeAppEngine();

app.set('trust proxy', true);
app.use((req, _res, next) => {
  const viewerProtocol = req.get('cloudfront-forwarded-proto');
  if (viewerProtocol === 'https' || viewerProtocol === 'http') {
    req.headers['x-forwarded-proto'] = viewerProtocol;
  }
  next();
});

/** Bots send broken addresses. Answer them properly (400 or 404) instead of crashing (500). */
app.use((req, res, next) => {
  const url = cleanRequestPath(req.url);
  if (url === null) {
    res.status(400).type('text/plain').send('Bad request');
    return;
  }
  req.url = url;
  req.originalUrl = url; // Angular reads this one
  next();
});

/**
 * /api goes straight to Spring. The browser calls it, and so does Angular while it
 * renders a page here on the server. This replaces nginx's proxy_pass.
 */
app.use(createProxyMiddleware({ target: apiUrl, changeOrigin: true, pathFilter: '/api' }));
/** Tells crawlers they may read everything, and where the sitemap is. */
app.get('/robots.txt', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});
/** Every page worth finding: the main pages, 30 teams and this season's players. */
let sitemap: { xml: string; builtAt: number } | null = null;
const HOUR = 60 * 60 * 1000;
app.get('/sitemap.xml', async (req, res, next) => {
  try {
    if (!sitemap || Date.now() - sitemap.builtAt > HOUR) {
      sitemap = {
        xml: await buildSitemap(`${req.protocol}://${req.get('host')}`),
        builtAt: Date.now(),
      };
    }
    res.type('application/xml').send(sitemap.xml);
  } catch (error) {
    next(error);
  }
});
async function buildSitemap(origin: string): Promise<string> {
  const teams = (await getJson(`/api/v1/teams`)) as { id: number }[];
  const players = (await getJson(`/api/v1/players?season=${DEFAULT_SEASON}&size=1000`)) as {
    content: { id: number }[];
  };
  const paths = [
    '/',
    '/games',
    '/leaders',
    '/leaders/table',
    '/players',
    '/teams',
    ...teams.map((t) => `/teams/${t.id}`),
    ...players.content.map((p) => `/players/${p.id}`),
  ];
  const urls = paths.map((p) => ` <url><loc>${origin}${p}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
async function getJson(path: string): Promise<unknown> {
  const response = await fetch(apiUrl + path);
  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}`);
  }
  return response.json();
}
/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);
/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});
/**
 * Anything that fails above lands here: log the full address (query string included) so
 * the error can be found in CloudWatch, then answer with a plain 500.
 */
const logErrors: ErrorRequestHandler = (error, req, res, next) => {
  console.error(`Unexpected error on ${req.method} ${req.originalUrl}:`, error);
  if (res.headersSent) {
    next(error); // too late for a 500: Express closes the connection
    return;
  }
  res.status(500).type('text/plain').send('Something went wrong');
};
app.use(logErrors);
/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}
/**
* Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud
Functions.
*/
export const reqHandler = createNodeRequestHandler(app);
