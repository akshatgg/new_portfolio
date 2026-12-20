<script>
	import Icon from '@iconify/svelte';
	import { reveal } from '../lib/reveal.js';
	import { onMount, onDestroy } from 'svelte';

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

	let rowEls = [];
	let timelineEl;
	let visible = experiences.map(() => false);
	let activeIdx = -1;
	let markerPct = 0;
	let markerVisible = false;

	const updateState = () => {
		if (typeof window === 'undefined') return;
		const vh = window.innerHeight;
		let next = -1;
		rowEls.forEach((el, i) => {
			if (!el) return;
			const r = el.getBoundingClientRect();
			if (r.top < vh * 0.85 && !visible[i]) {
				visible[i] = true;
				visible = visible;
			}
			const center = r.top + r.height / 2;
			if (center < vh * 0.6 && r.bottom > vh * 0.2) next = i;
		});
		activeIdx = next;

		if (timelineEl) {
			const r = timelineEl.getBoundingClientRect();
			const focus = vh * 0.45;
			const p = (focus - r.top) / r.height;
			markerPct = Math.min(100, Math.max(0, p * 100));
			markerVisible = r.top < vh * 0.95 && r.bottom > vh * 0.05;
		}
	};

	onMount(() => {
		updateState();
		window.addEventListener('scroll', updateState, { passive: true });
		window.addEventListener('resize', updateState);
	});
	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', updateState);
			window.removeEventListener('resize', updateState);
		}
	});

	const stateOf = (i) => {
		if (i === activeIdx) return 'active';
		if (activeIdx > -1 && i < activeIdx) return 'past';
		return 'future';
	};
</script>

<section class="section-bg h-max mt-[64px] md:mt-[80px] flex flex-col w-full items-center px-5 md:px-12 lg:container py-16 md:py-24">
	<div class="flex flex-col items-center gap-3 mb-14 md:mb-20" use:reveal>
		<span class="text-[11px] uppercase tracking-[0.3em] text-muted font-mono">// where I've shipped</span>
		<h2 class="text-3xl md:text-5xl font-bold heading">Experience</h2>
		<div class="h-px w-16 bg-green-400/60 mt-2"></div>
	</div>

	<div class="relative w-full max-w-5xl" bind:this={timelineEl}>
		<!-- faint full-length spine as the track -->
		<div class="absolute left-2.5 md:left-1/2 md:-translate-x-1/2 top-2 bottom-2 w-px bg-white/10"></div>
		<!-- green line that draws itself downward with scroll -->
		<div
			class="pointer-events-none absolute left-2.5 md:left-1/2 md:-translate-x-1/2 top-2 w-px bg-green-400 transition-[height] duration-200 ease-out"
			style="height: {markerPct}%; max-height: calc(100% - 1rem);"
		></div>

		{#each experiences as exp, i}
			{@const state = stateOf(i)}
			{@const isLeft = i % 2 === 0}
			<div
				bind:this={rowEls[i]}
				class={'relative flex flex-col md:flex-row md:items-stretch mb-10 md:mb-14 ' +
					(isLeft ? 'md:justify-start' : 'md:justify-end')}
			>
				<!-- spine dot -->
				<div
					class="absolute left-2.5 md:left-1/2 -translate-x-1/2 top-3 z-10 transition-all duration-500 ease-out"
				>
					<div
						class={'rounded-full transition-all duration-500 ease-out ' +
							(state === 'active'
								? 'w-4 h-4 bg-green-400 shadow-[0_0_0_4px_rgba(74,222,128,0.18)]'
								: state === 'past'
									? 'w-2.5 h-2.5 bg-green-400/80'
									: 'w-2.5 h-2.5 bg-black border border-white/20')}
					>
						{#if state === 'active'}
							<span class="absolute inset-0 rounded-full bg-green-400/40 animate-ping"></span>
						{/if}
					</div>
				</div>

				<!-- card -->
				<div
					class={'pl-10 md:pl-0 w-full md:w-1/2 transition-all duration-700 ' +
						(isLeft ? 'md:pr-10' : 'md:pl-10') +
						' ' +
						(visible[i]
							? 'opacity-100 translate-x-0'
							: 'opacity-0 ' + (isLeft ? 'md:-translate-x-6 -translate-x-3' : 'md:translate-x-6 -translate-x-3'))}
				>
					<div
						class={'card surface rounded-xl p-5 md:p-6 transition-all duration-500 ease-out ' +
							(state === 'active'
								? 'is-active'
								: state === 'past'
									? 'is-past'
									: 'is-future')}
					>
						<div class="flex items-start justify-between gap-3 mb-2 flex-wrap">
							<div class="flex items-center gap-3">
								<div
									class={'p-2 rounded-md border transition-colors duration-500 ' +
										(state === 'active'
											? 'bg-green-400/10 border-green-400/30'
											: 'bg-white/5 border-white/5')}
								>
									<Icon
										icon={exp.logo}
										class={'text-xl transition-colors duration-500 ' +
											(state === 'active' ? 'text-green-400' : 'text-soft')}
									/>
								</div>
								<div>
									<a
										href={exp.website}
										target="_blank"
										rel="noopener noreferrer"
										class="text-lg md:text-xl font-semibold heading hover:text-green-400 transition flex items-center gap-1.5"
									>
										{exp.company}
										{#if exp.website && exp.website !== '#'}
											<Icon icon="mdi:arrow-top-right" class="text-sm opacity-50" />
										{/if}
									</a>
									<p class="text-xs md:text-sm text-muted font-mono">{exp.role}</p>
								</div>
							</div>
						</div>

						<div class="flex items-center gap-3 text-[11px] md:text-xs font-mono text-muted mb-3">
							<span class="text-soft">{exp.period}</span>
							<span class="text-white/20">•</span>
							<span class="flex items-center gap-1">
								<Icon icon="mdi:map-marker-outline" class="text-xs" />
								{exp.location}
							</span>
						</div>

						<ul class="space-y-1.5 text-sm md:text-[15px] text-soft leading-relaxed">
							{#each exp.highlights as h}
								<li class="flex gap-2 items-start">
									<span class="accent mt-1 shrink-0">▸</span>
									<span>{h}</span>
								</li>
							{/each}
						</ul>

						<div class="flex flex-wrap gap-1.5 mt-4 pt-4 border-t divider">
							{#each exp.tech as t}
								<span class="px-2 py-0.5 text-[11px] font-mono rounded bg-white/5 text-muted border border-white/5">
									{t}
								</span>
							{/each}
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.card {
		border: 1px solid rgba(255, 255, 255, 0.06);
	}
	.card.is-active {
		border-color: rgba(74, 222, 128, 0.35);
		box-shadow:
			0 0 0 1px rgba(74, 222, 128, 0.08),
			0 18px 40px -22px rgba(74, 222, 128, 0.25);
		transform: translateY(-2px);
	}
	.card.is-past {
		opacity: 0.55;
		filter: saturate(0.85);
	}
	.card.is-past:hover {
		opacity: 1;
		filter: saturate(1);
	}
	.card.is-future {
		opacity: 0.92;
	}
</style>
