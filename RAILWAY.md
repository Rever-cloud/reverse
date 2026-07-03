# Deploying Reverse AI to Railway

Reverse AI is a fully portable **TanStack Start** app. It builds with Vite and runs on Node with no Lovable-only or Vercel-only features.

## 1. Prerequisites

- A Railway account (https://railway.app)
- A Supabase project (URL + publishable/anon key + service role key)
- ATOMESUS-compatible API keys (up to 7 for automatic rotation)

## 2. Environment Variables

Set these in **Railway → Project → Variables**. Never commit them.

| Variable | Required | Description |
| --- | --- | --- |
| `SUPABASE_URL` | ✅ | Your Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | ✅ | Publishable / anon key (server + client) |
| `SUPABASE_SERVICE_ROLE_KEY` | optional | Server-only, for admin tasks |
| `VITE_SUPABASE_URL` | ✅ | Same as `SUPABASE_URL`, exposed to the browser at build time |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | ✅ | Same as `SUPABASE_PUBLISHABLE_KEY` (browser) |
| `ATOMESUS_BASE_URL` | ✅ | e.g. `https://api.atomesus.example/v1` |
| `DEFAULT_MODEL` | ✅ | e.g. `gpt-4o-mini` |
| `ATOMESUS_API_KEY_1` … `ATOMESUS_API_KEY_7` | ✅ (≥1) | Rotated automatically on failure |
| `PORT` | auto | Railway sets this; the server honors it |

⚠️ API keys are **server-only**. They are read by `/api/chat` (`src/lib/atomesus.server.ts`) and never sent to the browser.

## 3. Build & Start

`package.json` already contains:

```json
"scripts": {
  "dev": "vite dev",
  "build": "vite build",
  "start": "node .output/server/index.mjs"
}
```

Railway auto-detects Node projects. Configure:

- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm run start`

`vite build` (TanStack Start / Nitro) emits a standalone Node server into `.output/server/index.mjs` that listens on `process.env.PORT`.

## 4. Supabase

- Enable email auth, and (optionally) email verification.
- Row Level Security is already enforced by the migrations shipped with this repo.
- Add your Railway domain to Supabase → Auth → URL Configuration → Site URL & Redirects.

## 5. Local development

```bash
cp .env.example .env       # fill in the values
npm install
npm run dev                # http://localhost:8080
```

## 6. Deploy checklist

- [ ] All env vars set in Railway
- [ ] Supabase redirect URLs include your Railway domain
- [ ] `npm run build` succeeds locally
- [ ] Health check: visit `/` — should render the landing page
- [ ] Sign up / log in / `/chat` streams tokens
