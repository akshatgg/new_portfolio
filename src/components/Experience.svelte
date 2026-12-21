<script>
	import Icon from '@iconify/svelte';
	import { reveal } from '../lib/reveal.js';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	const experiences = [
		{
			company: 'Mark AI',
			role: 'Software Engineer · Full Time',
			period: 'Jun 2026 — Present',
			location: 'Remote · India',
			website: 'https://mark-ai.tech/',
			logo: 'mdi:billboard',
			highlights: [
				'Sole engineer and tech lead on an AI-native DOOH advertising platform — 12 repositories and 319 PRs (313 merged) across the backend, two Android apps, the web and phone CMS, the advertiser platform, the AI tools and the infrastructure.',
				'Built the signage backend from the first commit — a domain-driven FastAPI + PostgreSQL service with 27 modules and 84 Alembic migrations — and replaced the WebSocket with a stateless register / heartbeat / schedule / proof contract, so a CMS edit reaches a screen within one heartbeat and the fleet scales horizontally.',
				'Built the Kotlin Android player that runs fullscreen 24/7 on AOSP boxes with no Google Play Services (zero-touch enrolment, cached playback after a reboot, 165 unit tests), plus an Updater that joins our Headscale network, installs silently as Device Owner and rolls back unhealthy builds automatically.',
				"Made proof-of-play — the billing trail — provable: plays attributed by booking, screenshots fired on the ad's render callback with a GPS overlay, and a trusted server clock so an offline screen can't bill wrongly.",
				'Shipped an LLM booking co-pilot that books campaigns from plain English over web, WhatsApp and Gmail — tool calling, a draft-and-confirm loop and two guardrail layers, evaluated with an actor/verifier agent harness.',
				'Built the operator CMS on web (Next.js) and phone (Compose Multiplatform), the advertiser platform with a Three.js 3D city hero and a partner API, Creative Fit (Gemini + LaMa ad refitting, later spun out as Mark AI Studio), self-hosted Hunyuan3D on a Cloud Run L4 GPU and a MindAR AR showroom.',
				'Run it all on GCP — Cloud Run in front of Cloud SQL, signed GCS URLs, and Workload Identity Federation instead of service-account keys.'
			],
			tech: ['FastAPI', 'PostgreSQL', 'Kotlin', 'Compose Multiplatform', 'Next.js', 'Three.js', 'LLM Agents', 'Gemini', 'Headscale', 'GCP']
		},
		{
			company: 'Mercor',
			role: 'Software Engineer · Contract',
			period: 'Nov 2026 — Present',
			location: 'Remote · India',
			website: 'https://mercor.com/',
			logo: 'mdi:robot-outline',
			highlights: [
				'Plan, build, record and narrate expert software-engineering tasks on real brownfield codebases (Electron, Node.js) in JetBrains IDEs — explaining what changes, where and why at each step, so the recordings train and evaluate AI coding agents on professional workflows.',
				'Write task proposals that pass AI and human idea review: a real client problem, a constraint that rules out the easy fix, and competing options measured on camera rather than a small patch.',
				"Cut an Electron desktop app's table-to-image rendering from 114–150 ms to 73 ms per paste — built a timing harness, compared three warm-up strategies, and shipped the one that idles at 1 MB instead of 80 MB.",
				"Prove each change inside the IDE with the debugger, the 105-test unit suite and the app's self-test, and package start/finish code snapshots, the benchmark harness and task metadata as deliverables with all personal details removed.",
				"Moved into reviewer training in Dec 2026 — auditing other writers' submissions against the project's quality checklist (recording standards, narration, PII and copyright) and writing timestamped, actionable feedback."
			],
			tech: ['Electron', 'Node.js', 'JavaScript', 'JetBrains IDEs', 'Debugger', 'Benchmarking', 'macOS']
		},
		{
			company: 'ORBIT',
			role: 'Founder',
			period: 'Oct 2026 — Present',
			location: 'Remote',
			website: 'https://orbit.akshatgg.in',
			logo: 'mdi:orbit',
			highlights: [
				'Founded and built ORBIT, a two-sided event platform in the spirit of Luma and Eventbrite — attendees discover and register, organisers publish and run events, admins keep it trustworthy — launching with Imperial College Business School MSc students as an installable PWA on iPhone and Android.',
				'Built the API in FastAPI and PostgreSQL with async SQLAlchemy and Alembic — 30 tables, 41 Postgres functions and 13 triggers — with registrations, capacity, waitlists, approvals and check-ins running through audited SQL functions.',
				"Migrated the platform off Supabase onto the new API: replaced row-level security with API-side authorization guards, verified the ported schema with zero differences, and moved 3,800+ events and users' Google sign-ins across.",
				'Built the organiser studio — a 5-step event editor, paid tickets through Stripe Connect, application forms with approve/decline, guest lists and phone-camera QR check-in — plus importers for iCal, Luma, Meetup, Eventbrite and Fatsoma with nightly refresh and duplicate detection.',
				'Added communities, chat and an in-app inbox with Web Push and email reminders; deployed the API on a GCP VM with Cloud Build, Docker Compose and Caddy, and the app on Vercel.'
			],
			tech: ['FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Stripe Connect', 'Web Push', 'PWA', 'GCP', 'Docker', 'Vercel']
		},
		{
			company: 'ESG Ratings',
			role: 'Full Stack & AI Engineer · Freelance',
			period: 'Jul 2026 — Present',
			location: 'Remote · India',
			website: 'https://esgratings.co.in/',
			logo: 'mdi:leaf',
			highlights: [
				'Revamped the whole platform end to end and moved the entire backend from legacy PHP to Python — one FastAPI service on MongoDB — while rebuilding the public site, both calculators and the superadmin dashboard in Next.js 16, React 19, TypeScript and Tailwind CSS v4.',
				'Built multiple AI agents, one for every scenario — a page classifier, a KPI evidence-scoring engine, report narrative and rating-driver writers, plus separate BFSI category, keyword and qualitative agents — fanned out concurrently across report pages with SHA-256 caching so repeat runs cost nothing.',
				'Ported both scoring pipelines with exact parity to the old PHP system — down to its rounding and casting — locked with tests, and migrated the MySQL data into MongoDB.',
				"Implemented and corrected the scoring engine on the client's methodology: every KPI scored 0–100 on its evidence, best evidence wins, evidence-type and sector-materiality weighting, 35/30/35 E/S/G pillar weights, then transition and controversy adjustments and rating safeguards down to a final grade.",
				'Built both public calculators — ESG and BFSI, the latter with loan-type weightings and a lending recommendation — that read PDF/DOCX sustainability reports (cached Tesseract OCR for scanned files) as background jobs, with every claim citing its page number.',
				'Designed the whole UI and built editable reports — analysts change scores and weights in place and the server recomputes — plus a client-branded .docx ESG Rating Summary with AI-written narrative, PDF export, and an admin with a TipTap blog and Chart.js score charts.',
				'Deployed on AWS Lightsail with Docker Compose and Caddy auto-TLS, MongoDB Atlas over IAM auth and secrets in SSM Parameter Store, with the scoring model switchable between OpenAI and Amazon Bedrock from the dashboard.'
			],
			tech: ['FastAPI', 'Python', 'Next.js', 'React', 'TypeScript', 'MongoDB', 'OpenAI', 'Amazon Bedrock', 'AWS', 'Docker']
		},
		{
			company: 'VibeMonitor',
			role: 'Software Engineer · Full Time',
			period: 'Sep 2025 — Jun 2026',
			location: 'Remote · India',
			website: 'https://vibemonitor.ai',
			logo: 'mdi:radar',
			highlights: [
				'Authored 244 PRs (215 merged) across the FastAPI backend and Next.js app of an AI observability platform — 35+ backend domain modules built router → service → schema → model on async SQLAlchemy 2.0 and Alembic.',
				'Built Beryl, an AI end-to-end test-automation product that crawls an app from a single URL — including pages behind login — writes test cases in natural language, converts them into Playwright scripts and runs them headless to report pass/fail and a site-reliability score.',
				"Owned Beryl's execution layer: a streaming crawl → generate → script → run pipeline over Redis pub/sub, a parallel worker pool, self-healing auto-retry that regenerates failing steps, and per-step screenshots with visual root cause.",
				'Built an agentic RCA engine on LangGraph that wraps CloudWatch, New Relic, Datadog and Azure as tools and traces incidents through telemetry and source code (tree-sitter), reaching ~90% accuracy on the first HolmesGPT benchmark cases.',
				'Built credential-verified integrations for AWS CloudWatch, New Relic, Datadog, Azure Monitor, GCP and Kubernetes across 15+ microservices, and high-throughput log ingestion into ClickHouse with SDKs in Python, Java and JavaScript.',
				'Shipped auth (Google and GitHub OAuth with PKCE, refresh-token rotation, Google One-Tap) and full Stripe billing — plans, service limits, per-key rate limits and weekly AI-usage limits.',
				'Cut build times ~20% across 10+ pipelines with multi-stage GitHub Actions and caching, deployed to ECS and EKS, and led the Redux → Zustand + TanStack Query migration.'
			],
			tech: ['FastAPI', 'Next.js', 'LangGraph', 'Playwright', 'ClickHouse', 'Redis', 'Stripe', 'Prometheus', 'AWS', 'Kubernetes']
		},
		{
			company: 'Sakhi Women',
			role: 'Full Stack Developer · Freelance',
			period: 'Jan 2026 — Feb 2026',
			location: 'Remote',
			website: 'https://www.sakhiwomen.in/',
			logo: 'mdi:car-multiple',
			highlights: [
				'Built a women-only ride-booking platform end to end with Next.js, Express and MongoDB — role-based user and admin dashboards and the full ride lifecycle: accept/decline, driver assignment and live status.',
				'Wired the Twilio WhatsApp API for OTP login and templated booking, assignment and driver-accepted alerts, plus cron-based recurring scheduling for subscription rides.',
				'Designed MongoDB indexes that cut query latency ~70% under 1,500–2,000 concurrent users.',
				'Built the pricing engine — per-km fares for one-way, return and round trips, subscriptions, 1.5× night pricing, coupons and a payment gateway.'
			],
			tech: ['Next.js', 'Node.js', 'Express', 'MongoDB', 'Twilio', 'Redis', 'JWT']
		},
		{
			company: 'Mark AI',
			role: 'Full Stack Developer · Freelance',
			period: 'Dec 2025 — Jan 2026',
			location: 'Remote',
			website: 'https://mark-ai.tech/',
			logo: 'mdi:billboard',
			highlights: [
				'Built an ad-booking platform for digital displays end to end — Next.js frontend, FastAPI backend and MongoDB — with role-based admin and user dashboards.',
				'Integrated a Xibo-based signage CMS (ScreenOx) and its REST API for real-time inventory across 100+ displays — screen sync, layout and schedule mapping, and proof-of-play stats.',
				'Integrated Razorpay with coupons and discounts; added server-side search and pagination, tiered pricing, campaign recurrence and Google OAuth sign-up.',
				'Configured a round-robin load balancer across multiple FastAPI instances with connection pooling and async handling; later moved the deployment to Cloud Run.'
			],
			tech: ['FastAPI', 'Python', 'Next.js', 'MongoDB', 'Razorpay', 'NGINX', 'Cloud Run']
		},
		{
			company: 'iTax Easy',
			role: 'Full Stack & Server Developer · Internship',
			period: 'Feb 2025 — Sep 2025',
			location: 'Hybrid',
			website: 'https://itaxeasy.com',
			logo: 'mdi:file-document-edit-outline',
			highlights: [
				'Built web & Android apps for a GST/ITR filing platform on PostgreSQL + Next.js + Prisma, integrating the Sandbox API for filing — cut load times 45% and lifted user retention 30%.',
				'Re-architected the database layer, accelerating query response by 60% and dropping server cost by 30%.',
				'Designed role-based dashboards for super-admin, admin and user roles, owning access control across all three.',
				'Owned hosting and deployment on hPanel, including a load balancer for production traffic, and built an eLibrary module that aggregates public government-portal records.'
			],
			tech: ['Next.js', 'PostgreSQL', 'Prisma', 'Android Studio', 'hPanel', 'Node.js']
		},
		{
			company: 'PrepSaarthi',
			role: 'Co-Founder & Technical Lead',
			period: 'Nov 2024 — Jul 2025',
			location: 'India',
			website: 'https://prepsaarthi.com',
			logo: 'mdi:rocket-launch-outline',
			highlights: [
				'Co-founded a mentor-driven edtech startup for career guidance and student upskilling, owned product, hiring and the full technical roadmap, and generated ₹1 Lakh in revenue.',
				'Built the entire frontend and backend — 5+ core features with React, Node.js, Express, MongoDB, Socket.io and JWT — then migrated the frontend to Vite, lifting engagement 40%.',
				"Built counsellor booking with student–mentor scheduling, ratings and reviews, and a Razorpay flow that automatically splits the platform's commission from the payout; SMS-OTP login and role-based dashboards."
			],
			tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Razorpay', 'Vite', 'Material UI']
		},
		{
			company: 'Al-Zira Technology',
			role: 'Frontend Engineer & Mentor · Internship',
			period: 'Feb 2024 — Dec 2024',
			location: 'India',
			website: '#',
			logo: 'mdi:palette-outline',
			highlights: [
				'Delivered multiple client-facing frontend projects in React at a service-based software company, building responsive, interactive user interfaces.',
				'Engineered complex, smooth UI animations and motion effects to create polished, engaging experiences across projects.',
				'Promoted from Engineer to Mentor within ~5–6 months, guiding and reviewing the work of other frontend engineers.'
			],
			tech: ['React', 'JavaScript', 'CSS', 'Framer Motion', 'UI/UX']
		}
	];


	// One job at a time: a list of companies beside a detail panel. Showing all ten
	// jobs with every bullet open made this section ten screens tall.
	let active = 0;
	let dir = 1;
	let tabEls = [];
	let chipRow;
	// phones show the first few bullets of a long job until asked for the rest
	const SHORT = 3;
	let showAll = false;

	const isCurrent = (exp) => exp.period.includes('Present');

	const select = (i, focus = false) => {
		if (i < 0 || i >= experiences.length || i === active) return;
		dir = i > active ? 1 : -1;
		active = i;
		showAll = false;
		if (focus) tabEls[i]?.focus();
		// keep the chosen chip in view on phones, without scrolling the page itself
		const chip = chipRow?.children[i];
		if (chip && chipRow.scrollWidth > chipRow.clientWidth) {
			chipRow.scrollTo({ left: chip.offsetLeft - chipRow.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' });
		}
	};

	const onKey = (e) => {
		const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
		if (e.key in keys) {
			e.preventDefault();
			select((active + keys[e.key] + experiences.length) % experiences.length, true);
		} else if (e.key === 'Home') {
			e.preventDefault();
			select(0, true);
		} else if (e.key === 'End') {
			e.preventDefault();
			select(experiences.length - 1, true);
		}
	};

	$: exp = experiences[active];
	$: prev = experiences[active - 1];
	$: next = experiences[active + 1];
</script>

<section class="section-bg h-max mt-[64px] md:mt-[80px] flex flex-col w-full items-center px-5 md:px-12 lg:container py-16 md:py-24">
	<div class="flex flex-col items-center gap-3 mb-10 md:mb-14" use:reveal>
		<span class="text-[11px] uppercase tracking-[0.3em] text-muted font-mono">// where I've shipped</span>
		<h2 class="text-3xl md:text-5xl font-bold heading">Experience</h2>
		<div class="h-px w-16 bg-green-400/60 mt-2"></div>
	</div>

	<div class="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-4 md:gap-6" use:reveal={{ delay: 80 }}>
		<!-- company list: a swipeable chip row on phones, a vertical list from md up -->
		<div
			bind:this={chipRow}
			role="tablist"
			aria-label="Jobs"
			aria-orientation="vertical"
			tabindex="-1"
			on:keydown={onKey}
			class="tabs flex md:flex-col gap-2 md:gap-0.5 overflow-x-auto md:overflow-visible -mx-5 px-5 md:mx-0 md:px-0 pb-1 md:pb-0 snap-x md:border-l md:border-white/10"
		>
			{#each experiences as e, i}
				<button
					bind:this={tabEls[i]}
					role="tab"
					id={`exp-tab-${i}`}
					aria-selected={active === i}
					aria-controls="exp-panel"
					tabindex={active === i ? 0 : -1}
					on:click={() => select(i)}
					class={'tab group relative shrink-0 snap-start text-left font-mono transition-colors ' +
						'rounded-full md:rounded-none border md:border-0 px-3.5 py-2 md:pl-4 md:pr-3 md:py-2.5 ' +
						(active === i
							? 'text-white border-green-400/40 bg-green-400/10 md:bg-green-400/[0.06]'
							: 'text-muted border-white/10 hover:text-white hover:bg-white/[0.03]')}
				>
					{#if active === i}
						<span class="hidden md:block absolute -left-px top-0 bottom-0 w-0.5 bg-green-400 rounded-full"></span>
					{/if}
					<span class="flex items-center gap-2 whitespace-nowrap text-[13px] md:text-sm">
						{e.company}
						{#if isCurrent(e)}
							<span class="relative flex h-1.5 w-1.5" title="Current">
								<span class="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60 animate-ping"></span>
								<span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-400"></span>
							</span>
						{/if}
					</span>
					<span class="hidden md:block text-[11px] text-muted mt-0.5 group-hover:text-soft">{e.period}</span>
				</button>
			{/each}
		</div>

		<!-- detail panel; the grid stacks the outgoing and incoming job in one cell so they cross-fade -->
		<div id="exp-panel" role="tabpanel" aria-labelledby={`exp-tab-${active}`} class="grid min-w-0">
			{#key active}
				<article
					in:fly={{ y: 14 * dir, duration: 320, delay: 60, easing: cubicOut }}
					out:fly={{ y: -10 * dir, duration: 160 }}
					class="card surface rounded-xl p-5 md:p-7 [grid-area:1/1] min-w-0"
				>
					<div class="flex items-start justify-between gap-3 flex-wrap mb-1">
						<div class="flex items-center gap-3 min-w-0">
							<div class="p-2 rounded-md border bg-green-400/10 border-green-400/30 shrink-0">
								<Icon icon={exp.logo} class="text-xl text-green-400" />
							</div>
							<div class="min-w-0">
								<svelte:element
									this={exp.website && exp.website !== '#' ? 'a' : 'span'}
									href={exp.website && exp.website !== '#' ? exp.website : undefined}
									target="_blank"
									rel="noopener noreferrer"
									class="text-xl md:text-2xl font-semibold heading hover:text-green-400 transition inline-flex items-center gap-1.5"
								>
									{exp.company}
									{#if exp.website && exp.website !== '#'}
										<Icon icon="mdi:arrow-top-right" class="text-sm opacity-50" />
									{/if}
								</svelte:element>
								<p class="text-xs md:text-sm text-muted font-mono">{exp.role}</p>
							</div>
						</div>
						<span class="text-[11px] font-mono text-muted tabular-nums">
							{String(active + 1).padStart(2, '0')} / {String(experiences.length).padStart(2, '0')}
						</span>
					</div>

					<div class="flex items-center gap-3 text-[11px] md:text-xs font-mono text-muted mt-3 mb-4">
						<span class="text-soft">{exp.period}</span>
						<span class="text-white/20">•</span>
						<span class="flex items-center gap-1">
							<Icon icon="mdi:map-marker-outline" class="text-xs" />
							{exp.location}
						</span>
					</div>

					<ul class="space-y-2 text-sm md:text-[15px] text-soft leading-relaxed">
						{#each exp.highlights as h, j}
							<li class={'gap-2 items-start ' + (j >= SHORT && !showAll ? 'hidden md:flex' : 'flex')}>
								<span class="accent mt-1 shrink-0">▸</span>
								<span>{h}</span>
							</li>
						{/each}
					</ul>
					{#if exp.highlights.length > SHORT && !showAll}
						<button
							on:click={() => (showAll = true)}
							class="md:hidden mt-3 text-xs font-mono text-muted hover:text-green-400 transition inline-flex items-center gap-1"
						>
							Show {exp.highlights.length - SHORT} more
							<Icon icon="mdi:chevron-down" class="text-sm" />
						</button>
					{/if}

					<div class="flex flex-wrap gap-1.5 mt-5 pt-4 border-t divider">
						{#each exp.tech as t}
							<span class="px-2 py-0.5 text-[11px] font-mono rounded bg-white/5 text-muted border border-white/5">
								{t}
							</span>
						{/each}
					</div>

					<div class="flex justify-between gap-3 mt-4 text-xs font-mono">
						{#if prev}
							<button on:click={() => select(active - 1)} class="text-muted hover:text-green-400 transition inline-flex items-center gap-1 min-w-0">
								<Icon icon="mdi:arrow-left" class="shrink-0" /><span class="truncate">{prev.company}</span>
							</button>
						{:else}<span></span>{/if}
						{#if next}
							<button on:click={() => select(active + 1)} class="text-muted hover:text-green-400 transition inline-flex items-center gap-1 min-w-0">
								<span class="truncate">{next.company}</span><Icon icon="mdi:arrow-right" class="shrink-0" />
							</button>
						{/if}
					</div>
				</article>
			{/key}
		</div>
	</div>
</section>

<style>
	.card {
		border: 1px solid rgba(255, 255, 255, 0.06);
	}
	.tabs {
		scrollbar-width: none;
	}
	.tabs::-webkit-scrollbar {
		display: none;
	}
</style>
