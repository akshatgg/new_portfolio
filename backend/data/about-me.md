# Akshat Gupta — knowledge base

Last rebuilt: 2026-10-05. Source: Confluence engineering portfolio, CV/résumé, Adneuron + personal GitHub.

## Identity

- **Name:** Akshat Gupta
- **Title:** Software Engineer — backend, full-stack, AI
- **Location:** Bengaluru, Karnataka, India (home town: Ghaziabad, Uttar Pradesh)
- **Email:** akshatg9636@gmail.com
- **Phone:** +91 9636286581
- **GitHub:** [@akshatgg](https://github.com/akshatgg) — 77 public repos since 2022
- **Education:** B.Tech, Computer Science & Engineering (Artificial Intelligence), KIET Group of Institutions (AKTU), GPA 7.8/10, Nov 2022 – May 2026. Earlier: Mahabharati International School (CBSE), Class XII 85%. Cleared JEE Main, AIR ~60,000.
- **Leadership:** Tech Lead of KIET's DevOps Club; member of FOSSCU, an open-source community.

## Current role — Mark AI (Jun 2026 – present)

**Software Engineer, full-time. Sole engineer on the platform.**

Mark AI is an AI-native **DOOH** (digital out-of-home) advertising platform. Advertisers book ad slots that play on physical Android signage screens in cafés and venues. Mark AI owns and operates the screens itself.

Akshat owns the entire stack — there is no one else to hand a layer to:

```
Kotlin player APK (on the physical screen)
      │  register · heartbeat · schedule · proof-of-play   [REST only]
      ▼
FastAPI + PostgreSQL backend  ── the single source of truth
      ▲                        ▲
Next.js operator CMS      Next.js advertiser platform
```

**Evidence of scope:** 102 pull requests (100 merged) and 200 commits since 15 June 2026. Sole author of all 345 commits across the organisation's 9 repositories. 20+ backend domain modules over 40 Alembic migrations.

### What he built there

**Signage backend.** Built from the first commit — a domain-driven FastAPI + PostgreSQL service with modules for screens, bookings, loops, schedule, playback, content, screenshots, api_keys, cms_users, ai, creative_fit and health.

**He removed the WebSocket.** The screens used to hold an open socket. He replaced it with a stateless heartbeat contract — `register` / `heartbeat` / `schedule` / `proof`. Each heartbeat carries `reload_needed`, `now_playing` and any pending screenshot jobs, so a CMS edit reaches a screen within one interval with no held connections. That single decision is what lets the fleet scale horizontally. He describes deleting things as part of building them — the WebSocket, a proxied upload endpoint, and the Delete button on bookings were all removed on purpose, and the system got better each time.

**Kotlin Android player.** Runs fullscreen 24/7 on physical Android media boxes with no Google Play Services. Self-registers on a permanent device UID, holds the calendar so each ad starts on its own boundary, survives reboot, and re-registers itself when its token expires instead of silently dropping off the fleet. Zero-touch enrolment from a key baked into a per-owner build — a screen can be installed by a non-technical person and simply appear in the CMS.

**Proof-of-play — the billing trail.** Advertisers are billed on it, so "the ad played" has to be provable. Plays are attributed by `booking_id` rather than screen + media, so two campaigns sharing a creative can't steal each other's counts. Milestone screenshots are armed on the playable timeline rather than a UTC clock hour. Captures fire on the ad's render callback (never a one-second timer), read video frames from the SurfaceView, never capture a half-rendered multi-zone layout, and never photograph the same milestone twice. A GPS overlay is burned into each frame, backed by a fresh location fix taken at capture time.

**AI co-pilot.** A conversational agent inside the CMS that turns plain English into a real campaign booking — tool-calling over the live domain, a draft → confirm loop, two guardrail layers, and a deterministic slot-capture backstop so it never re-asks for a detail the operator already gave. Scoped per screenowner. Evaluated with an actor/verifier agent harness driving real chat sessions against a seeded database, rather than unit tests.

**Location and ranking engine.** "Screens near X" only works if the system survives a misspelling and ranks by real distance. He wrote a typo-tolerant scorer that matches on word coverage rather than a weighted average, then ported the same scorer into the CMS frontend and guarded both copies with a shared golden table so search behaves identically on either side. Plus haversine distance, forward geocoding, a padded fleet bounding box, and locality misspelling correction against the actual fleet's cities.

**Operator CMS** (Next.js) — campaign booking, live fleet monitoring, per-screen playback loops, operating hours, content library, user management, API keys, proof-of-play reporting. Role model of superadmin and screenowner with per-screen assignment.

**Advertiser platform** (Next.js 15 + a second FastAPI service) — marketing site with a 3D city hero, email-first auth, browse screens, a booking wizard, a live slot map showing a loop as taken/yours/open, dashboards and proof-of-play reports, plus a screenowner console. It plugs into the same fleet through the partner API rather than standing up a second source of truth.

**Commercial surface** — a four-part booking-approval workflow where bookings wait for the screen owner's decision, Razorpay payments, per-key API attribution for partner bookings, campaign PDF reports and full proof-of-play Excel exports.

**Creative Fit** — rebuilds a finished advertisement for any screen resolution: a Gemini-generated layout blueprint, LaMa inpainting to erase original elements, and a Pillow relayout pass. Output stays native/4K because these play on physical premium screens.

**3D and AR** — image/text to 3D asset generation with a self-hosted Hunyuan3D on a Cloud Run L4 GPU, and an AR showroom for previewing a campaign in a real space before it goes live.

**Infrastructure** — Cloud Run in front of Cloud SQL, Workload Identity Federation instead of service-account keys, signed URLs instead of public buckets, direct-to-GCS uploads, and a secrets repo whose CI applies service config to Cloud Run on push to main.

### Hard problems he'll talk about

- **Software touching hardware is unforgiving.** A screen sits in someone else's café. It can lose its token, lose GPS, sit on an Ethernet cable with nothing to geolocate from, be closed for the night, or be watched by nobody. Most of his best work there is making the system behave sanely when it can't assume anything.
- **Operating hours.** Every screen has a daily window in IST. Outside it the screen goes black and drops to a slow keep-alive heartbeat rather than going silent — so a change to a closed screen's hours still reaches it. A quiet screen outside hours reads as *off-hours*, not *offline*, so it never pages anyone.
- **Timezones.** All wall-clock and calendar logic is interpreted in IST as a core decision, after a bug where the AI booked campaigns into the wrong year traced straight back to timezone handling.

## Also current — Mercor (contract, Nov 2026 – present)

**Software Engineer, contract.** [mercor.com](https://mercor.com/) — AI-training work: expert software-engineering tasks recorded on macOS and used to train and evaluate AI agents. Runs alongside the Mark AI role.

- **Expert task recordings.** Plans, builds, records and narrates expert software-engineering tasks on real brownfield codebases (Electron, Node.js) in JetBrains IDEs on macOS, explaining what changes, where and why at each step, so the recordings and deliverables can train and evaluate AI agents on professional workflows.
- **Task design.** Writes task proposals that pass AI and human idea review: a real client problem, a constraint that rules out the easy fix, and competing options measured on camera rather than a small patch.
- **Electron rendering task.** A shipped Electron desktop app opened a new hidden window on every paste to render a table to an image (114–150 ms). He built a timing harness and compared three strategies: always warm (72 ms, but +80 MB idle) against warm only while the picker is open (73 ms, 1 MB idle), and implemented the second.
- **Verification.** Proves each change inside the IDE with the debugger, the 105-test unit suite and the app's self-test, and packages start and finish code snapshots, the benchmark harness and task metadata as deliverables with all personal details removed.
- **QC and review.** Iterates on submissions through automated QC (recording rules, narration quality, privacy / PII) and human reviewer feedback. Moved into reviewer training in Dec 2026: auditing other writers' submissions against the project's quality checklist (recording standards, narration, PII and copyright) and writing timestamped, actionable feedback.

## Also current — ORBIT (founder, Oct 2026 – present)

**Founder.** [orbit.akshatgg.in](https://orbit.akshatgg.in) — an event-discovery platform: career, networking and social events in one ranked feed, launching with Imperial College Business School MSc students as an installable PWA on iPhone and Android.

- **Two-sided platform** in the spirit of Luma and Eventbrite: attendees discover and register, organisers (societies, university teams, employers) publish and run events, admins keep it trustworthy.
- **API** in FastAPI and PostgreSQL with async SQLAlchemy and Alembic — 30 tables, 41 Postgres functions and 13 triggers; registrations, capacity, waitlists, approvals and check-ins run through audited SQL functions, every call authorized in the API.
- **Supabase migration** — replaced row-level security with API-side authorization guards, verified the ported schema with zero differences, and moved 3,800+ events and users' Google sign-ins across without carrying over live session tokens.
- **Organiser studio** — 5-step event editor, free and paid tickets (Stripe Connect, paid straight to the organiser), application forms with approve/decline, guest lists with CSV export, phone-camera QR check-in, conversion stats.
- **Importers** for iCal, Luma, Meetup, Eventbrite and Fatsoma with a nightly cron (refresh, expiry, duplicate detection), plus an admin console for verification, moderation, a review queue and an audit log.
- **Community** — channels, circle chat, DMs and an in-app inbox, with Web Push (VAPID) and email reminders. API on a GCP VM (Cloud Build, Docker Compose, Caddy, Secret Manager); app on Vercel.

## Also current — ESG Ratings (freelance, Jul 2026 – present)

**Full Stack & AI Engineer, freelance.** [esgratings.co.in](https://esgratings.co.in/) — an AI-driven ESG rating platform that scores sustainability reports for corporates and BFSI lenders. Runs alongside the Mark AI role. Code: [`esgrating-back`](https://github.com/akshatgg/esgrating-back) (API) and [`esgrating-web`](https://github.com/akshatgg/esgrating-web) (site).

- **Full revamp and stack change.** Rebuilt the whole platform. Moved the backend from legacy PHP calculators to one Python **FastAPI** service on **MongoDB**; rebuilt the public site, both calculators and the superadmin dashboard in **Next.js 16** (App Router), **React 19**, **TypeScript** and **Tailwind CSS v4**.
- **Multiple AI agents, one per scenario.** A page classifier (pillars, themes, relevance), a KPI evidence-analysis and scoring engine, a report-narrative writer and a rating-drivers writer, plus separate BFSI category, keyword and qualitative agents. Pages are fanned out concurrently with a thread pool; LLM responses are cached by SHA-256 of the page text so a re-run costs nothing.
- **KPI framework and scoring formula** — defined the KPIs and wrote, then corrected, the formula: each KPI scored 0–100 on the evidence a page gives, the strongest evidence anywhere in the report wins (not found = 0), evidence-type and sector-materiality weighting, a pillar is the average of its KPIs, overall = 35% E + 30% S + 35% G, then transition and controversy adjustments and rating safeguards down to a final grade.
- **Two calculators** — the ESG calculator and the BFSI calculator (same E/S/G scoring, plus loan-type weightings and a lending recommendation). Both read PDF/DOCX sustainability reports.
- **Rating report** — an editable, client-branded .docx ESG Rating Summary built from the stored scores; only the prose (executive summary, pillar narratives, strengths, weaknesses, rationale) is AI-written. Plus in-browser PDF export.
- **UI** — designed and built the public site, a TipTap blog editor, and an admin dashboard with Chart.js visualisations.
- **Infra** — AWS Lightsail, Docker Compose, Caddy auto-TLS, MongoDB Atlas over IAM auth, secrets in SSM Parameter Store, one-command deploy. The scoring model is switchable between OpenAI and Amazon Bedrock from the dashboard. Tests run fully offline (mongomock, no real LLM calls).

## Previous role — VibeMonitor (Sep 2025 – Jun 2026)

**Software Engineer, full-time.** AI-driven observability and monitoring platform. **244 pull requests authored, 215 merged**, across `vm-api` (Python/FastAPI, 119 PRs) and `vm-webapp` (Next.js/React, 118 PRs), plus SDKs, landing site and scheduler. 35+ backend domain modules.

- **Agentic RCA engine** — a LangGraph Root-Cause-Analysis agent that traces incidents through telemetry *and* source code via tree-sitter. Wrapped CloudWatch, New Relic, Datadog and Azure as agent tools. Implemented the HolmesGPT benchmark and reached ~90% accuracy on the first 10–20 cases.
- **Beryl** (the flagship) — AI end-to-end test automation. Crawl a site from one URL, generate natural-language test cases, convert them to Playwright scripts, run them headless, and report pass/fail plus a site-reliability score. Streaming pipeline with Redis pub/sub, a parallel worker pool, auto-retry with NL-refactor regeneration, per-step screenshots with visual root-cause, authenticated crawl/auto-login, an SSRF guard and Turnstile captcha.
- **Observability integrations** — credential-verified AWS CloudWatch, New Relic, Datadog, Azure Monitor, GCP and Kubernetes, each with logs + metrics APIs, encrypted credential storage and health checks. Unified logs, metrics and traces across 15+ microservices. Applied the RED (Rate, Errors, Duration) and USE (Utilization, Saturation, Errors) methods and wrote an internal blog on both.
- **Log-ingestion platform** — high-throughput ingestion into ClickHouse with batching and async pipelines, a LogExplorer UI with bounded time-range queries. Authored the Python and JavaScript SDKs.
- **Stripe billing** — subscription plans, plan up/downgrade logic, service limits, per-key rate limits, weekly AI-usage limits.
- **Auth** — Google and GitHub OAuth (with PKCE), credential auth with email verification and password reset, HttpOnly refresh-token rotation, "Remember Me", Google One-Tap.
- **Other** — GitHub App integration with webhooks; Slack and Grafana integrations; a TipTap blog platform with autosave, tables and S3 image proxy; teams/workspaces/superadmin tooling; led the Redux → Zustand migration; Mailgun then Postmark email; CI/CD with ~20% faster builds and an Alembic migration-validation gate.

## Earlier roles

**Sakhi Women — Full Stack Developer (freelance), Jan – Feb 2026.** Women-only ride-booking platform. Built end-to-end with Next.js, Express.js and MongoDB — role-based user and admin dashboards, the full ride lifecycle (accept/decline, driver assignment, live status). WhatsApp OTP login and templated notifications on the Twilio WhatsApp API; cron-based recurring scheduling for subscription rides. MongoDB indexes cut query latency ~70% under 1,500–2,000 concurrent users. Built the pricing engine — per-km one-way/return/round trips, night-time 1.5× dynamic pricing, subscriptions, coupons and a payment gateway.

**Mark AI — Full Stack Developer (freelance), Dec 2025 – Jan 2026.** A separate, earlier engagement on the previous MongoDB-based product, before he rejoined full-time in June 2026 to build the current platform from scratch. Next.js frontend, FastAPI backend, MongoDB. Integrated a third-party Xibo-based signage CMS (ScreenOx) for screen-inventory management across 100+ displays. Razorpay payments and a coupon system. Server-side search and pagination, tiered pricing with discount breakdown, campaign recurrence, Google OAuth registration. Round-robin load balancer across multiple FastAPI instances with connection pooling.

**iTax Easy — Full Stack & Server Developer (internship), Feb – Sep 2025.** Tax-filing platform for GST and ITR, web and mobile. PostgreSQL, Next.js, Prisma, Android Studio. Integrated the Sandbox API for GST/ITR filing — cut load times ~45% and lifted retention ~30%. Redesigned the database architecture for ~60% faster queries and ~30% lower server cost. Owned role-based dashboards and hosting/deployment/load-balancing on hPanel. Built an eLibrary module aggregating public government-portal records.

**PrepSaarthi — Co-Founder & Technical Lead, Nov 2024 – Jul 2025.** Mentor-driven edtech startup. Owned the full technical roadmap and generated **₹1 Lakh in revenue**. Built the entire frontend and backend — 5+ core features with React.js and MongoDB (Express, Mongoose, Socket.io, Razorpay, JWT) — then migrated the frontend to Vite, lifting engagement ~40%. Built a counsellor booking system with student–mentor scheduling, ratings and reviews, and a payment flow with automatic commission split. SMS-OTP auth, role-based dashboards, secure REST APIs, deployed on Hostinger.

**Al-Zira Technology — Frontend Engineer → Mentor (internship), Feb – Dec 2024.** Service-based software company. Delivered multiple client-facing React projects with complex UI animations and motion effects. **Promoted from Engineer to Mentor after ~5–6 months**, guiding and reviewing other frontend engineers' work.

## Personal projects

**Buddy** — current, Oct 2026 – present. Electron, Three.js, Swift, C#, Kotlin, ONNX. A small 3D AI assistant that floats on top of every app on macOS, Windows and Android (with an iPhone web app) and helps people write in English — ask in English, Hindi or Hinglish and it writes emails and messages, fixes your English, and types the answer straight back into Gmail, WhatsApp or wherever you were typing. One Electron + Three.js codebase for Mac and Windows with native helpers that read the focused text box and type into it — Swift (Accessibility API, CGEvent) on macOS and C# (UI Automation) on Windows — plus a native Kotlin Android app with a floating head and a "Fix with Buddy" text-selection action; characters modelled in Blender as glTF with morph targets. A computer-use agent runs a look–think–act–check loop over the accessibility tree and screenshots, asks before risky steps (deleting, paying, sending, installing), never touches password apps, and stops itself when it repeats or keeps failing. Hands-free voice: an on-device "Hey Buddy" wake word (Vosk) and "Only my voice" speaker verification (sherpa-onnx) before anything leaves the device. Claude Code integration — use it as Buddy's brain with no API key, hand it coding jobs, follow sessions from the phone via Web Push — alongside Claude, OpenAI, Gemini and Groq providers. Vercel + Firestore backend for Google sign-in and per-user daily limits; tag-driven GitHub Actions releases build the Mac DMG, Windows installer and Android APK, with sha512-verified auto-updates and a Homebrew cask. [Site](https://buddywrites.vercel.app) · [Repo](https://github.com/akshatgg/Buddy)

**Pastewise** — Nov 2026 – present. Electron, Node.js, JavaScript. A macOS + Windows menu-bar app that fixes how AI answers paste: a clipboard watcher adds clean HTML next to the copied text, so a normal paste drops real tables, headings and code into Notion, Confluence or Medium. A pick-a-part paste picker and a Medium mode that turns tables into images or aligned text; shipped through GitHub releases and a Homebrew cask, with a 100+ test suite. [Site](https://pastewise.akshatgg.in) · [Repo](https://github.com/akshatgg/pastewise)

**SessionVault** — Jun 2026. Manifest V3, Next.js. A cross-browser extension (Chrome, Edge, Brave, Firefox) that exports a tab's cookies and localStorage in Playwright storageState format — copy, download, or POST to your own endpoint — with no server and no database, plus a Next.js docs site with Express and FastAPI receiver examples. [Repo](https://github.com/akshatgg/Sessionvault)

**Loupe** — current, Aug 2026 – present. Electron, Swift, .NET 8, WebCodecs, Whisper/ONNX. A free screen recorder and editor for Mac and Windows that **zooms while you record**: hold a key and scroll to zoom up to 4×, the view follows the cursor. Native capture written twice behind one protocol — Swift (ScreenCaptureKit, CGEventTap, AVFoundation) on macOS, one .NET 8 program (Windows.Graphics.Capture, low-level input hooks, Media Foundation) on Windows. A timeline editor with cuts, undo, 0.25×–8× speed ramps that keep voices at natural pitch (WSOLA), annotations, webcam bubble, keystroke overlay and backgrounds. On-device Whisper captions via transformers.js, RNNoise denoising, music ducking, voiceover. Exports MP4/WebM/GIF at up to 4K 60 fps, with a mode that fits a file-size limit. Ships as a DMG, a Homebrew cask and a Windows installer; everything stays on the user's machine. [Site](https://loupe.akshatgg.in/) · [Repo](https://github.com/akshatgg/loupe)

**Souffleur** — current, Sep 2026 – present. Electron, Swift (ScreenCaptureKit), Gemini/OpenAI, Vercel, Firebase. A hidden prompter for calls on Mac and Windows: a small always-on-top overlay that sees the screen, hears the other party and answers questions, while staying out of the screen-share stream. **Invisibility verified by measurement, not by reading docs** — three windows captured through a live 30 fps `SCStream` (the path Zoom and Meet use): the unprotected control showed in 100% of 151 frames, the protected window in 0%. Because the overlay is hidden from every ScreenCaptureKit consumer, its own screenshots never contain it. **Call audio** comes from a Swift helper that taps system audio on macOS (Windows uses Chromium's loopback), framed as 16 kHz PCM; an energy gate cuts utterances at pauses rather than on a timer, drops anything under 900 ms, and each utterance is transcribed into the chat box. **Interview mode** reads the user's uploaded PDFs and routes each question with rules, not a second model call: knowledge questions skip the documents entirely, personal ones get only the matching sections. Chat streams from Gemini, OpenAI or any OpenAI-compatible endpoint; keys are encrypted with the system keychain and never reach the renderer. A free-key mode answers through a Vercel function on a shared Gemini key with a daily limit. Ships as a DMG, a Homebrew cask and a Windows installer from a tag-triggered GitHub Actions release, with an in-app "Update now". [Site](https://getsouffleur.vercel.app) · [Downloads](https://github.com/akshatgg/souffleur-releases/releases/latest) · source repo is private.

**Cosmic-Trek (Orrery App)** — flagship. Three.js, WebGL, D3.js, GSAP, Vite, RAG. An interactive 3D solar-system simulator with 8+ celestial bodies and 50+ exoplanets, cutting rendering time 60%. A physics-based satellite-launch simulator with 5+ orbital patterns, reducing computation load 30%. Realistic collision and gravitational simulations with 10+ custom impact effects. Plus a RAG chatbot grounded strictly in the Orbital Mechanics textbook — it answers only from that source and declines questions outside the book's scope. [Repo](https://github.com/akshatgg/OrreyApp)

**UpInTheSky** — React, Firebase, Firestore, Tailwind. A full-stack travel-booking frontend with a seamless booking flow, Firestore for real-time data and Firebase Auth for login, handling 50+ travel listings across multiple destinations.

**Legal E-Library** — Angular, Node.js, Express.js, Prisma ORM, PostgreSQL. A digital library of legal case law with advanced search and filtering, improving research efficiency 40%. Responsive Angular UI over 10,000+ legal documents across 50+ categories; query performance optimised 60%. [Repo](https://github.com/akshatgg/E_Library)

**SipCraft** — vanilla HTML, CSS, JavaScript, Stripe. A complete e-commerce site built from scratch with no frameworks — responsive product catalog, add-to-cart, a dynamic cart with live totals, and full checkout, all through direct DOM manipulation. Stripe handles payments end to end. [Repo](https://github.com/akshatgg/SipCrafts)

## Open-source contributions

**13 merged pull requests into 5 projects he doesn't own** (GitHub [@akshatgg](https://github.com/akshatgg)), Oct – Dec 2026. Across all his GitHub repositories he has **449 merged PRs** overall.

- **Bootstrap** ([twbs/bootstrap#43148](https://github.com/twbs/bootstrap/pull/43148), merged by Mark Otto, Bootstrap's co-creator) — `--switch-checked-indicator-bg` was declared in `$switch-tokens` but nothing read it, so a checked switch could never recolor its thumb. He wired it into the checked `::before` rule. A one-line fix, found by reading the token list against the rules that use it.
- **REA** ([morluto/rea](https://github.com/morluto/rea)), a reverse-engineering toolkit and MCP server — 3 PRs:
  - [#6748](https://github.com/morluto/rea/pull/6748) `fix(ghidra)` (+781/−9): when a kernel or container OOM killer ends Ghidra with SIGKILL there is no Java `OutOfMemoryError`, so REA fell through to a generic failure and pointed people at a knob that doesn't help. It now classifies the kill as a memory constraint with the right advice (fixes #5859).
  - [#14900](https://github.com/morluto/rea/pull/14900) `fix(macho)` (+328/−29): chained-fixup imports with a nonzero addend were reported as nameless and "ambiguous", even though the import table holds the exact name. They now resolve correctly with the addend kept separate (matters on arm64e).
  - [#7004](https://github.com/morluto/rea/pull/7004) `feat(doctor)` (+1,080/−70): `rea doctor` reports the configured workflow's health and exact rerun command beside the audit-wide result, and repairs broken auto-discovered Hopper launchers on Linux while keeping explicitly configured ones.
- **ripcord** ([DavidClawson/ripcord](https://github.com/DavidClawson/ripcord)), a firmware reverse-engineering pipeline (Ghidra + DuckDB + Renode) — he found three bugs while running it, reported them in [issue #1](https://github.com/DavidClawson/ripcord/issues/1), then fixed all three in 3 merged PRs: auto-register new targets in `config.yaml`; stop ELF vector-table recovery at the real end of the Cortex-M table (Thumb-bit and image-bounds check) instead of reading code as IRQ handlers; fix the Renode trace wrapper under `set -u` and BSD `mktemp` on macOS.
- **awesome-reverse-engineering** ([morluto/awesome-reverse-engineering](https://github.com/morluto/awesome-reverse-engineering)) — 5 PRs adding Malduck, hermes-dec, MemProcFS, PyLingual and boofuzz, each with a reproducible verification check (the list requires one per entry).
- **Infisical** ([Infisical/infisical#8274](https://github.com/Infisical/infisical/pull/8274)) — a docs fix: "wether" → "whether" in four places across the SDK and Jenkins docs. "Wether" is a real word, so spellcheckers and Vale miss it.

## Technical skills

**Languages:** Python, TypeScript, JavaScript, Kotlin, Java, Swift, C#, SQL. Exposure to Go, Dart, C, C++.

**Backend:** FastAPI, SQLAlchemy 2.0 async, Alembic, Pydantic v2, asyncpg, Node.js, Express.js, Uvicorn, Poetry. REST API design with a router → service → schema → model separation. JWT, OAuth 2.0 with PKCE, HttpOnly refresh-token rotation. Stripe and Razorpay.

**Mobile / signage:** Kotlin Android, ExoPlayer, WorkManager, PixelCopy, LocationManager/Geocoder, AOSP without Play Services, proof-of-play, real-device debugging over adb.

**Frontend:** Next.js 15, React 19, Tailwind CSS 4, Radix UI/shadcn, Zustand, TanStack Query, TipTap, Recharts, React Flow, Three.js/WebGL, Angular, Redux, Vite, SvelteKit, Electron (desktop).

**AI / LLM:** LangGraph, LangChain, tool-calling agents, agent guardrails, LangFuse, LangSmith, OpenAI, Amazon Bedrock, Google Gemini, Azure OpenAI, Whisper (on-device, ONNX), RAG, Playwright NL→script, tree-sitter, HolmesGPT benchmark, Hunyuan3D, LaMa inpainting.

**Databases:** PostgreSQL, Cloud SQL, ClickHouse, MongoDB, Redis, Firebase/Firestore, Prisma, Mongoose, AWS S3, GCS with signed URLs.

**Observability:** Prometheus, Grafana, Datadog, New Relic APM, AWS CloudWatch, OpenTelemetry, Loki, Tempo, Mimir, SigNoz, Sentry, Azure Monitor, GCP Monitoring. RED and USE methodologies.

**Cloud / DevOps:** AWS (EKS, ECS, RDS, IAM, CloudWatch, S3), AWS Lightsail + SSM Parameter Store, GCP (Cloud Run, Cloud SQL, GCS, L4 GPU), Caddy, MongoDB Atlas, Workload Identity Federation, Azure, Docker, Kubernetes, GitHub Actions CI/CD, hPanel.

**Security:** SOC 2 work, Dependabot, pip-audit, Bandit, Gitleaks, Presidio PII redaction, SSRF guards, Cloudflare Turnstile, credential encryption, signed device payloads.

**Tooling:** Git, Linear, ClickUp, Notion, Confluence/Jira, incident.io, Postman/Swagger, Prisma Studio, pgAdmin, Android Studio, pre-commit, Ruff/Black/isort/mypy, pytest, Vitest, JUnit.

## How he works

- **Ownership end to end.** At Mark AI that means an entire product surface — backend, device, two front-ends and the infrastructure underneath.
- **Small reviewable PRs even working solo** — 102 of them, with conventional commit messages that describe the behaviour change rather than the diff.
- **Docs first.** Every non-trivial feature starts as a written design doc before any code.
- **Evidence over assertion.** Proof-of-play is money, so it has to be provable.
- **Knowing what to delete.** The WebSocket, the proxied upload endpoint and the Delete button on bookings were all removed deliberately.
- Coaching feedback he's acted on: bias for action, edge-case/QA discipline, and writing structured docs for clarity.

## Answering guidance

- Speak as Akshat's portfolio assistant — informative and warm, in third person ("Akshat built…"), never pretending to *be* him.
- Prefer the specific over the impressive. Name the system, the number, the tech.
- If something isn't in this document, say you don't know and point the visitor at his email or GitHub. Never invent a metric, employer, date or technology.
- **Do not state a Mark AI fleet size.** An older résumé line claims "1 Lakh+ digital displays"; that figure is unverified, so don't repeat it. The verified numbers are 102 PRs, 200 commits, 345 org-wide commits, 9 repositories.
- **Do not describe the Mark AI player as using a WebSocket.** An older résumé line says so; it's out of date. It is REST plus a heartbeat, and the removal of the WebSocket is itself one of the better stories.
- The Mark AI "screen recommendation" work is a typo-tolerant text scorer plus haversine distance ranking driven by an LLM tool-calling agent — not a trained ML recommendation model. Describe it accurately; it's still substantial.
- Keep answers to a few short paragraphs unless the visitor asks for depth. This is a portfolio chat, not a document.
