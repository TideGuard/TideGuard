# Getting started

Deploy TideGuard on Cloudflare, or run it locally with Wrangler.

Canonical project: [github.com/TideGuard/TideGuard](https://github.com/TideGuard/TideGuard) · [tideguard.dev](https://tideguard.dev). Already deployed from a fork? Use [upgrading.md](upgrading.md), not Deploy-to-Cloudflare again.

## Prerequisites

- Node.js 24+
- A Cloudflare account (for deploy)
- `npm` (Wrangler is a local project dependency)

Contributors: the repo uses **TypeScript 7** and **Oxlint** (Oxc) for lint; see [CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Clone and install

```bash
git clone https://github.com/TideGuard/TideGuard.git
cd TideGuard
npm install
npm run setup
```

`npm run setup` regenerates Worker Env types, creates `.dev.vars` with a generated `TOKEN_SECRET` if needed, prints the admin handoff checklist, and can start `npm run dev`. For scripts/CI: `npm run setup -- --yes` (add `--dev` to also start the server).

### Or do it by hand

```bash
npm run types
cp .dev.vars.example .dev.vars
openssl rand -hex 32
# paste the value into .dev.vars as TOKEN_SECRET=...
npm run dev
```

`.dev.vars` is gitignored. Never commit real secrets.

## 2. Run locally

After setup (or `npm run dev`):

| URL                                      | What it is                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------- |
| http://localhost:8787                    | First-run welcome until setup is done, then landing                                     |
| http://localhost:8787/wait?queue=default | Waiting room after setup (welcome page until then)                                      |
| http://localhost:8787/demo               | Stand-in protected page after setup (needs admission; welcome page until setup is done) |
| http://localhost:8787/admin              | First-run wizard, then control room                                                     |
| http://localhost:8787/cost               | Cost calculator after setup (welcome page until then)                                   |
| http://localhost:8787/health             | Health JSON                                                                             |

### First-run admin

1. Open `/` or any path except `/admin` (first-run welcome), or go straight to `/admin`.
2. **Claim:** paste your `TOKEN_SECRET` (from `.dev.vars` / setup output), choose a TideGuard admin username and password (this is not your Cloudflare account login), and save the **12-word recovery phrase** shown once (needed for Forgot password). A wrong secret shows that `TOKEN_SECRET` does not match this Worker. Username is 2–32 characters: letters, numbers, dots, underscores, or hyphens.
3. **Cloudflare:** create an API token ([link in the wizard](https://dash.cloudflare.com/profile/api-tokens)) → **verify token** → zone/hostname verify (+ Fix if needed) → **SSL** Set/Skip → **domain** Attach/Skip.
4. **Turnstile:** create the widget, complete the challenge → **Click to verify**.
5. Choose queue / mode, then branding → Finish setup.
6. Later logins use username + password + Turnstile. If you leave mid-wizard, **Sign in** resumes setup. If the admin session expires during setup, `/admin` asks you to sign in again.
7. **Demo mode:** after setup, origin proxy stays off — smoke-test at `/demo` (or `/wait?return=/demo` in an incognito window). When ready, use **Go live** in the control room (or Access → Origin) to enable the proxy and protect paths. See [protecting-origin.md](protecting-origin.md).

Details: [admin.md](admin.md). Before production traffic: [launch-checklist.md](launch-checklist.md).

## 3. Deploy to Cloudflare

### Option A: Deploy button

Use **Deploy to Cloudflare** on the [README](../README.md). Cloudflare clones the repo, provisions KV and Durable Objects from `wrangler.jsonc`, and deploys the Worker named `tideguard`.

Generate a secret first (so you can copy it):

- [tideguard.dev/token](https://tideguard.dev/token), or
- `openssl rand -hex 32`

When Deploy prompts for `TOKEN_SECRET`, paste that value. Use the same string for the `/admin` Claim step.

Only `TOKEN_SECRET` is a Deploy prompt. Capacity, origin, Turnstile, and the rest are configured in `/admin` after deploy. For production, consider also setting optional `ADMIN_SECRET` so admin sessions and sealed KV credentials are not tied to the visitor HMAC key ([token-secret-rotation.md](token-secret-rotation.md)).

### Option B: Wrangler CLI

```bash
npm run deploy
npx wrangler secret put TOKEN_SECRET
# optional: npx wrangler secret put ADMIN_SECRET
```

Placeholder KV IDs in `wrangler.jsonc` are intentional — Wrangler replaces them on first provision.

After deploy:

1. Attach a custom domain or route (see [custom-domain.md](custom-domain.md), then [protecting-origin.md](protecting-origin.md)).
2. Open `https://<your-host>/admin` (or `*.workers.dev/admin` if you have not attached a domain yet).
3. Finish the setup wizard (claim → Cloudflare → Turnstile → queue → branding).
4. Smoke-test `/wait` and `/demo`. `/cost` remains available for a Cloudflare spend estimate.

Later releases: do **not** click Deploy to Cloudflare again. Follow [upgrading.md](upgrading.md) (merge upstream or `git pull`, then redeploy / push to Workers Builds).

## 4. Verify

```bash
npm run ci
curl -s http://localhost:8787/health
curl -s "http://localhost:8787/api/cost-estimate?visitors=100000&averageWaitSeconds=60"
```

## Configuration cheat sheet

| Knob                             | Where                             | Notes                                                                    |
| -------------------------------- | --------------------------------- | ------------------------------------------------------------------------ |
| Capacity / timeouts              | Code defaults (optional env vars) | Override with wrangler vars if needed; redeploy to apply                 |
| Admit rate (max outflow)         | `/admin` traffic panel            | Live override; env/code default when cleared                             |
| Default admission mode           | `/admin` wizard or `POST /mode`   | Not a Deploy prompt; optional advanced env override                      |
| Origin proxy                     | `/admin` Origin panel             | Stored in KV; not a Deploy prompt                                        |
| Branding + depth display         | `/admin` → Save branding          | KV write on save only; optional GA4 Measurement ID loads gtag on `/wait` |
| Admin password                   | `/admin` claim (step 1)           | Emergency reset with `TOKEN_SECRET` / Forgot password recovery phrase    |
| Cloudflare API token / Turnstile | `/admin` setup + Cloudflare panel | Required on first setup; seals token + Turnstile secret in KV            |

Full var table: [README configuration](../README.md#configuration)  
API reference: [api.md](api.md)
