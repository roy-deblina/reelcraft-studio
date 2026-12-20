# ReelCraft Studio (`v1.0.0`)

A dark-mode, CapCut/Linear-inspired studio web application for creating **Instagram Reels**, **YouTube Shorts**, and **Travel Vlogs** using **18 instant, customizable [Remotion](https://www.remotion.dev/) video templates**, protected by a modular login gate and packaged for Docker deployment.

---

## Key Features

- **3-Pane Studio Workspace**
  - **Template Gallery (Left):** Search, category filter pills (`All`, `Travel Vlog`, `Beat-Sync`, `Storytelling`, `Collage`, `Quotes`), and 18 template cards.
  - **Real-Time Live Preview (Center):** Auto-scaled `@remotion/player` supporting `9:16 Reels/Shorts` (1080×1920) and `16:9 YouTube` (1920×1080), custom timeline scrubber with slot ticks, `Space` Play/Pause, loop, and mute controls.
  - **Instant Inspector (Right):** Drag-and-drop photo/video uploads per slot (with curated Unsplash photography placeholders & offline-safe CSS/SVG fallbacks), editable hook titles / destination words / per-slide captions, 5 color presets, 3 font themes, landscape fit toggle (`Smart Fill / Crop` vs `Fit with Blurred Background`), and local MP3/WAV soundtrack upload with volume slider.
- **Modular Login & Password Gate (`src/auth/` + `server/auth.mjs`)**
  - Dark-mode Login Gate protecting the full studio with signed `HttpOnly` session cookies and a **Logout** button in the top bar.
  - Configured via `.env` (`APP_USERNAME` / `APP_PASSWORD` or multi-user JSON via `APP_USERS`).
  - Clean `AuthAdapter` interface (`src/auth/types.ts`) ready to drop in **Supabase Auth** in v1.1.
- **Shared Video Primitives (`src/components/video/`)**
  - Declarative `KenBurnsFrame`, `FilmGrainOverlay`, `LightLeakTransition`, `AnimatedCaption`, and `BlurredBackdrop` eliminate duplicated animation logic across all 18 templates.
- **Docker & GitHub Actions Ready**
  - Multi-stage `Dockerfile` + `docker-compose.yml` mapped to port `8080` + CI workflow verifying `npm run build` and Docker builds on every push to `main`.

---

## Included Templates (18 Total)

| # | Template | Category | Slots | Duration | Composition ID |
|---|----------|----------|-------|----------|----------------|
| 1 | **Postcard Travel Diary** *(airmail border + angled vintage stamp)* | Travel Vlog | 6 | ~20s | `PostcardTravelDiary` |
| 2 | **High-Energy Beat-Sync Montage** | Beat-Sync | 8 | ~12s | `BeatSyncMontage` |
| 3 | **Reflective Storytelling** | Storytelling | 6 | ~28s | `ReflectiveStorytelling` |
| 4 | **Polaroid Memory Stack** | Collage | 5 | ~18s | `PolaroidMemoryStack` |
| 5 | **Split-Screen Dual POV** | Collage | 4 (2 pairs) | ~16s | `SplitScreenDualPov` |
| 6 | **Map Route Travel Opener** | Travel Vlog | Map + 5 | ~20s | `MapRouteTravelOpener` |
| 7 | **Editorial Magazine Reel** | Storytelling | 5 | ~18s | `EditorialMagazineReel` |
| 8 | **Kinetic Quote & B-Roll Loop** | Quotes | 2 slow-mo | ~12s | `KineticQuoteBRoll` |
| 9 | **Stacked Letters Travel Reveal** *(editable 4–8 letter word)* | Travel Vlog | 6 | ~12s | `StackedLetters` |
| 10 | **Seamless Peek Panorama** | Travel Vlog | 6 | ~18s | `SeamlessPeekPanorama` |
| 11 | **Super-8 Analog Film Strip** | Travel Vlog | 6 | ~18s | `Super8FilmStrip` |
| 12 | **Window Portal / Teleport Reveal** | Travel Vlog | 5 | ~12s | `WindowPortalReveal` |
| 13 | **Film Contact Sheet Collage** *(2×3 Bento + spotlight)* | Collage | 6 | ~15s | `ContactSheetCollage` |
| 14 | **Diagonal Torn-Paper Scrapbook** | Collage | 6 | ~16s | `TornPaperScrapbook` |
| 15 | **Monthly Recap Ticker (Jan → Dec)** | Storytelling | 12 | ~18s | `MonthlyRecapTicker` |
| 16 | **Ripped Polaroid Photo Dump** | Collage | 7 | ~16s | `RippedPolaroid` |
| 17 | **"What I Mean When I Say..." Hook Reel** | Storytelling | 5 | ~14s | `HookReel` |
| 18 | **Retro Viewfinder / "Today's Episode"** | Beat-Sync | 5 | ~16s | `RetroViewfinder` |

---

## Environment Setup (`.env.example`)

Copy `.env.example` to `.env` before deploying (never commit `.env` to Git):

```bash
cp .env.example .env
```

Key variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `APP_USERNAME` | Primary login username or email | `admin` |
| `APP_PASSWORD` | Primary login password | `change-me-strong-pass` |
| `APP_DISPLAY_NAME` | Friendly display name shown in tooltips | `Deblina` |
| `APP_USERS` | Optional JSON array for multi-user access | `[{"username":"a@b.com","password":"...","displayName":"Alex","role":"creator"}]` |
| `AUTH_SECRET` | Random secret signing `HttpOnly` cookies (`openssl rand -hex 32`) | `64-hex-chars` |
| `PORT` | Production server port | `8080` |
| `COOKIE_SECURE` | Set `true` behind HTTPS/TLS reverse proxy | `false` |

> In local development (`npm run dev`), if no `.env` file is present, the dev auth middleware automatically enables a temporary default login (`admin` / `reelcraft`) with a clear notice on the sign-in screen. In production (`NODE_ENV=production`), explicit credentials via `.env` are required.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173` and sign in with your `.env` credentials (or `admin` / `reelcraft` if running locally without `.env`).

---

## Docker Deployment (Port `8080`)

Build and start the production container with Docker Compose:

```bash
cp .env.example .env
# Edit .env with your real APP_USERNAME, APP_PASSWORD, and AUTH_SECRET

docker compose up --build
```

The production studio is served on **http://localhost:8080** with `/health` check and server-side `/api/auth/*` authentication.

---

## Local Hardware-Accelerated Export (Apple Silicon / M5 Max)

Render crisp 1080×1920 MP4 files locally via Remotion CLI:

```bash
npx remotion render src/remotion/index.ts PostcardTravelDiary out/postcard-travel-diary-9x16.mp4 \
  --codec=h264 \
  --crf=16 \
  --pixel-format=yuv420p \
  --x264-preset=fast \
  --concurrency=auto \
  --gl=angle
```

Click **Export Video** inside the studio to download `render-props.json` and copy the exact CLI command for your active template, aspect ratio, resolution (`1080p` / `4K`), and frame rate (`30` / `60 fps`).

---

## Pushing to GitHub (`roy-deblina/reelcraft-studio`)

```bash
git remote add origin https://github.com/roy-deblina/reelcraft-studio.git
git push -u origin main --tags
```

---

## Roadmap

- **v1.1 — Supabase Auth & Multi-User Cloud Workspaces:** Swap `localAuthAdapter` (`src/auth/localAuthAdapter.ts`) with a `supabaseAuthAdapter` implementing `AuthAdapter` for public email/OAuth self-signup and cloud project persistence.
- **v1.2 — AI Auto-Captions & Beat Detection:** Automatic Whisper subtitle alignment and audio transient markers for Beat-Sync templates.
- **v1.3 — Server-Side Render Queue:** Optional Remotion Lambda / local worker queue for one-click MP4 downloads directly in the browser.
