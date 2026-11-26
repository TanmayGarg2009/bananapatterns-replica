# BananaPatterns Replica

A full-stack React + TypeScript + Express implementation inspired by BananaPatterns (`bananapatterns.com`), designed with clean public vs. member authentication boundaries and self-contained sample Indian equity datasets.

## Setup Instructions

```bash
npm install
cp .env.example .env
# Development (Vite client on :5173 + Express API on :4000)
npm run dev
```

Or build and serve the production bundle from Express:

```bash
npm run build
npm start
```

## Environment Variables (`.env.example`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Express server port | `4000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `VITE_API_BASE_URL` | Optional API origin override for frontend | `""` |
| `AUTH_SECRET` | HMAC-SHA256 signing secret for local session cookies | *(set your own random string)* |
| `AUTH_OTP_TTL_SECONDS` | Expiration window for local 6-digit login codes | `300` |
| `AUTH_REQUIRE_FOR_MEMBER_FEATURES` | Enforces clean auth boundary on member endpoints | `true` |
| `PUBLIC_DEMO_MODE` | Enables public read-only demo endpoints | `true` |

## Route List

- `/` — Home landing (hero search, quick picks, 5-slide chart carousel, testimonials marquee, 9-clip demo switcher, 13 FAQs)
- `/brief` — Market Brief (corporate announcements, results filed, results due today, results calendar)
- `/screens` — Breakout Screener (VCP, Multi-year breakouts, Custom; Cards/List/Split views; Filters drawer; What changed feed)
- `/screens/library` — Curated Screen Library (member-gated)
- `/backtest` — Backtest Simulator (public VCP house preset + member custom runs & trade walkthrough)
- `/watchlist` — Private Watchlist Manager (member-gated)
- `/market/breadth` — Market Breadth (4 public charts + 8 member-gated charts + What changed drawer)
- `/market/rotation` — Sector Rotation 4-quadrant momentum map
- `/market/sectors` — Sector Strength (`Strongest sectors` + `Heating up`)
- `/market/compare` — Compare Returns & RS across indices and equities
- `/industry/:slug` — Industry stock-by-stock breakdown
- `/indices` — 121 NSE & BSE indices at a glance (member-gated)
- `/stock/:slug` — Opens the interactive Stock Drawer
- `/how-it-works`, `/ideas`, `/resources`, `/pricing`, `/about`, `/terms`, `/privacy`, `/refund-policy`

## API Integration List

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the complete endpoint inventory, request/response schemas, and authentication boundary map.

## Authentication Requirements

- Public pages, stock search, core chart drawers, house VCP backtest, and core breadth/sector views are accessible without signing in.
- Member-only capabilities (Watchlist, custom Screens/Filters/List/Split views, custom Backtests & Trade Walkthrough, full Breadth/Rotation/Compare/Indices, Stock Notes/Announcements/Stage Moves/Stock Backtest) prompt the local sign-in modal (`Email me a code` or `Continue with Google` demo sign-in) and validate an `HttpOnly` HMAC-signed session cookie (`bp_demo_session`).
- Zero target-site cookies, credentials, or proprietary data dumps are stored or used.

## Known Differences & Non-Reproduced Proprietary Features

- **Market Data Corpus:** Uses deterministic sample generators and curated representative equity metadata in `server/data.js` rather than live NSE/BSE/Accord Fintech exchange feeds or proprietary screen calculations.
- **Video & PDF Assets:** Action demo clips and Ideas Library primers render interactive live-chart previews and primer modals instead of external video/PDF files.
- **Payments & External OAuth:** Pricing tiers and Google/Email OTP flows use clean local equivalents rather than live Razorpay/Cashfree billing or external Google OAuth credentials.
