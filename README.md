# EMJIEM Hub

One website that connects every platform the company runs — the MGMG Command
Center and its bots, PULSE, OMAI, AIPRO, the company systems (SAP Business One,
1C, Billz, Verifix), AI and data services, lead sources, Garmin and the office
computers — and shows what state each one is in and how they connect.

The interface follows Apple's Human Interface Guidelines: a sidebar split view on
large screens and a tab bar on phones, grouped inset lists, an inspector panel /
bottom sheet, a ⌘K search palette, light and dark appearance, reduced motion and
reduced transparency. Uzbek (Cyrillic) is the default language; English and
Russian are one tap away. See [DESIGN.md](DESIGN.md) for the design system.

## Pages

| Page | What it shows |
|------|---------------|
| **Today** `/` | State of all platforms, what needs attention, what the system does next, figures from the system log |
| **Platforms** `/platforms` | Every platform by group, with search and a status filter (`?filter=attention`) |
| **Connections** `/map` | Sources → bridges → hub → products → people, as a diagram or a list |
| **Automations** `/automations` | The day's scheduled jobs on a timeline, repeating jobs, weekly and monthly jobs |
| **Access** `/access` | Who sees which system's data, and how access is granted and closed |
| **Settings** `/settings` | Appearance, language, live-check configuration |

Click any platform to open its inspector: what it does, how it connects, its
live check and the platforms it talks to.

## How status works

The catalog in `src/lib/platforms.ts` declares each platform and its known state
(as of the date in `CATALOG_AS_OF`). Live checks then adjust it:

- A health check (`GET <url>/health`) can only make a state **worse**, never hide
  a declared problem.
- Authoritative checks decide both ways: OMAI's `/health` reports how fresh the
  SAP, 1C and Billz data is; vendor status pages report Render and GitHub.
- A check that cannot be read changes nothing.

Checks are read-only GETs to addresses from the environment, with a 4 s timeout
and a 30 s cache. The Hub stores nothing and needs no keys for other systems.

## Configuration

Copy `.env.example` to `.env.local` and fill in what you have. Every variable is
optional.

| Variable | Purpose |
|----------|---------|
| `MGMG_API_URL` | MGMG API base URL — live check, PULSE and QR page links |
| `OMAI_API_URL` | OMAI API base URL — live check and SAP / 1C / Billz freshness |
| `AIPRO_API_URL` | AIPRO API base URL — live check |
| `OPS_BOT_USERNAME`, `ADMIN_BOT_USERNAME`, `OMAI_BOT_USERNAME` | Telegram bot usernames for "Open in Telegram" |
| `GARMIN_BOT_URL` | Garmin AI bot link |
| `HUB_PUBLIC_STATUS` | `off` skips the Render / GitHub status pages |
| `HUB_USERNAME`, `HUB_PASSWORD` | Optional HTTP Basic sign-in for the whole Hub (`/api/health` stays open) |

## Develop

Node 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run lint && npm run typecheck && npm run build
```

## Deploy

`render.yaml` describes a Render web service (`npm ci && npm run build`, then
`npm start`, health check `/api/health`). Set the variables above in the
service's environment.

## API

| Route | Returns |
|-------|---------|
| `GET /api/status` | Live check results and which connectors are configured (never their values). `?fresh=1` skips the cache |
| `GET /api/platforms` | The catalog as JSON |
| `GET /api/health` | `{ "status": "ok" }` |
