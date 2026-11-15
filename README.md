# Resumind

A Next.js App Router app with one flow: upload a resume, analyse it, and read feedback. No sign-in, account, database, or Puter dependency.

## Run locally

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Upload a searchable PDF or plain text (`.txt`) resume up to 20 MB. PDFs are limited to 20 pages; extracted text must contain 100–60,000 characters. Scanned images need to be converted to searchable text first.

The app extracts text in the browser and sends it to `POST /api/analyze`. Files and feedback are kept only in page memory: this app does not save them or send them to Puter. Refreshing clears the current result.

## Analysis

Without environment variables, the app performs **automated text checks** for section headings, contact details, action language, measurable outcomes, and length. The UI labels these results clearly. Scores reflect these basic checks; they do not predict hiring results or measure proficiency, visual layout, or suitability for a specific job.

For AI feedback, copy `.env.example` to `.env.local` and set:

- `AI_GATEWAY_API_KEY`: your server-side Vercel AI Gateway key.
- `AI_GATEWAY_MODEL`: an exact text model ID supporting structured output from the [model catalog](https://ai-gateway.vercel.sh/v1/models).

Restart the development server after changing `.env.local`. For the standalone production server (`npm start`) or Docker, inject these variables into the runtime environment. On Vercel, a deployment's `VERCEL_OIDC_TOKEN` can authenticate instead of a key; the model still needs to be set. Credentials stay on the server. Visitors never need to sign in. In AI mode, extracted text is sent to the configured model through AI Gateway; provider data handling applies. Failed AI requests show a retryable error rather than silently changing analysis modes.

## Check and build

```sh
npm test
npm run typecheck
npm run build
npm start
```

The install script copies the worker from the installed PDF.js version into `public/` so the browser library and worker stay in sync. Docker uses Next.js standalone output and listens on port 3000.

Browser checks run against the production build with `npm run test:e2e`. Install Chromium once with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=msedge` to use an installed Microsoft Edge. The test server disables AI credentials to avoid making paid model calls.
