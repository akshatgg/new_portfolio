<script>
	import { onMount } from 'svelte';
	import Saos from 'saos';
	import Icon from '@iconify/svelte';

	let projects = [
		{
			name: 'Buddy',
			image: '/assests/buddy.png',
			about:
				'A small 3D AI assistant that floats over every app on Mac, Windows and Android (plus an iPhone web app) — ask in English, Hindi or Hinglish and it writes, fixes and types the answer straight into Gmail, WhatsApp or wherever you were typing. Has a computer-use agent that asks before risky steps, an on-device "Hey Buddy" wake word with speaker verification, and Claude Code built in.',
			tech: ['Electron', 'Three.js', 'Swift', 'C#', 'Kotlin', 'ONNX'],
			link: 'https://buddywrites.vercel.app',
			github: 'https://github.com/akshatgg/Buddy',
			isPrivate: false,
			featured: true,
			category: 'Personal · Oct 2026 — Present'
		},
		{
			name: 'Beryl',
			image: '/assests/beryl.png',
			about:
				'AI-driven web test automation — crawls an app from a single URL, including authenticated pages, and turns it into self-healing Playwright tests that run locally, on a schedule or in CI.',
			tech: ['Playwright', 'Next.js', 'FastAPI', 'Python'],
			link: 'https://beryl.so',
			github: 'https://github.com/akshatgg',
			isPrivate: true,
			featured: true,
			category: 'Product · Work'
		},
		{
			name: 'Loupe',
			image: '/assests/loupe.png',
			about:
				'Screen recorder and video editor for Mac and Windows that zooms while you record — native Swift and .NET 8 capture, a full timeline editor, on-device Whisper captions and 4K/60fps export. Everything stays on your machine.',
			tech: ['Electron', 'Swift', '.NET 8', 'Whisper'],
			link: 'https://loupe.akshatgg.in/',
			github: 'https://github.com/akshatgg/loupe',
			isPrivate: false,
			featured: true,
			category: 'Personal · Aug 2026 — Present'
		},
		{
			name: 'Souffleur',
			image: '/assests/souffleur.png',
			about:
				'A hidden AI prompter for calls on Mac and Windows — an always-on-top overlay that sees your screen, hears the other side through a native ScreenCaptureKit audio tap, and answers in place, while staying out of the screen share (measured: hidden in 151 of 151 captured frames).',
			tech: ['Electron', 'Swift', 'Gemini', 'OpenAI'],
			link: 'https://getsouffleur.vercel.app',
			github: 'https://github.com/akshatgg',
			isPrivate: true,
			featured: true,
			category: 'Personal · Sep 2026 — Present'
		},
		{
			name: 'Pastewise',
			image: '/assests/pastewise.png',
			about:
				'A menu-bar app for Mac and Windows that fixes how AI answers paste — copy from Claude Code or ChatGPT and real tables, headings and code land in Notion, Confluence or Medium. A pick-a-part paste picker, a Medium mode, and a 100+ test suite.',
			tech: ['Electron', 'Node.js', 'JavaScript'],
			link: 'https://pastewise.akshatgg.in',
			github: 'https://github.com/akshatgg/pastewise',
			isPrivate: false,
			category: 'Personal · Nov 2026 — Present'
		},
		{
			name: 'SessionVault',
			image: '/assests/sessionvault.png',
			about:
				"Cross-browser extension (Chrome, Edge, Brave, Firefox) that exports a tab's cookies and localStorage in Playwright storageState format — copy, download or POST to your own endpoint, with no server and no database.",
			tech: ['Manifest V3', 'JavaScript', 'Next.js', 'Playwright'],
			github: 'https://github.com/akshatgg/Sessionvault',
			isPrivate: false,
			category: 'Personal · Jun 2026'
		},
		{
			name: 'iTaxEasy',
			image: '/assests/itax.png',
			about:
				'Comprehensive tax filing & compliance platform — re-architected the DB layer to cut query response by 60% and trimmed server cost 30%.',
			tech: ['Next.js', 'Prisma', 'PostgreSQL', 'Express'],
			github: 'https://github.com/akshatgg/itax_next_main',
			link: 'https://itaxeasy.com/',
			isPrivate: false,
			category: 'Internship'
		},
		{
			name: 'Legal E-Library',
			image: '/assests/Elibrary.png',
			about:
				'Digital library for legal case laws with advanced search across 10,000+ documents. Boosted research efficiency by 40%.',
			tech: ['Angular', 'Prisma', 'PostgreSQL', 'Express'],
			github: 'https://github.com/akshatgg/E_Library',
			isPrivate: false,
			category: 'Product Build'
		},
		{
			name: 'Cosmic-Trek',
			image: '/assests/Cosmic.png',
			about:
				'Interactive 3D solar-system simulator with 8+ celestial bodies, 50+ exoplanets and a physics-based satellite-launch sandbox — plus a RAG chatbot grounded strictly in the Orbital Mechanics textbook that declines anything outside it.',
			tech: ['Three.js', 'WebGL', 'D3.js', 'Redux', 'RAG'],
			github: 'https://github.com/akshatgg/OrreyApp',
			link: 'https://akshatgg.github.io/OrreyApp/',
			isPrivate: false,
			category: 'Side Quest'
		},
		{
			name: 'UpInTheSky',
			image: '/assests/upinthesky.png',
			about:
				'Travel-booking platform — built the complete React frontend: curated packages, destination details and an end-to-end booking flow, on Firestore and Firebase Auth serving 100+ listings.',
			tech: ['React', 'Firebase', 'Firestore', 'Tailwind CSS'],
			isPrivate: false,
			category: 'Frontend Build'
		},
		{
			name: 'PrepSaarthi',
			image: '/assests/prep.png',
			about:
				'Mentor-driven edtech platform for career guidance and upskilling. Co-founded, led tech, built mentor booking with an automatic Razorpay commission split, lifted engagement 40% and made ₹1 Lakh in revenue.',
			tech: ['React', 'Node.js', 'MongoDB', 'Razorpay'],
			github: 'https://github.com/akshatgg/PrepSaarthi-Frontend',
			isPrivate: false,
			category: 'Co-Founder'
		},
		{
			name: 'AntiSocial',
			image: '/assests/anti.png',
			about:
				'Instagram-style social app with real-time chat, photo sharing and stories.',
			tech: ['Next.js', 'MERN', 'TailwindCSS', 'Razorpay'],
			github: 'https://github.com/akshatgg/AntiSocial',
			isPrivate: false,
			category: 'Side Project'
		},
		{
			name: 'SipCraft',
			image: '/assests/sipcraft.png',
			about:
				'E-commerce storefront in vanilla HTML, CSS and JavaScript — no frameworks — with a dynamic cart, live totals and a full checkout flow, and Stripe handling payments end to end.',
			tech: ['HTML', 'CSS', 'JavaScript', 'Stripe'],
			github: 'https://github.com/akshatgg/SipCrafts',
			link: 'https://mini-project-six-tau.vercel.app',
			isPrivate: false,
			category: 'Side Project'
		}
	];

	onMount(() => {
		console.log(projects);
	});
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 w-full">
	{#each projects as project}
		<Saos once={true} animation={'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both'}>
			<article class="surface surface-hover rounded-xl overflow-hidden h-full flex flex-col group">
				<div class="relative w-full aspect-[16/9] overflow-hidden border-b divider">
					<img
						src={project.image}
						alt={project.name}
						loading="lazy"
						class="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
					/>
					<div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"></div>
					{#if project.featured}
						<span class="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest bg-green-400/15 border border-green-400/30 text-green-400">
							Featured
						</span>
					{/if}
					<span class="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-mono bg-black/70 border border-white/10 text-muted">
						{project.category}
					</span>
				</div>

				<div class="flex flex-col gap-3 p-5 flex-1">
					<h3 class="text-lg md:text-xl font-semibold heading">{project.name}</h3>
					<p class="text-sm text-soft leading-relaxed">{project.about}</p>

					<div class="flex flex-wrap gap-1.5 mt-1">
						{#each project.tech as t}
							<span class="font-mono text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/5 text-muted">
								{t}
							</span>
						{/each}
					</div>

					<div class="flex gap-2 mt-auto pt-3">
						{#if project.github}
							<a
								href={project.github}
								target="_blank"
								rel="noopener noreferrer"
								class="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-white/10 hover:border-green-400/40 text-soft hover:text-green-400 transition text-sm"
							>
								<Icon icon="mdi:github" class="text-base" />
								<span>{project.isPrivate ? 'Private' : 'Code'}</span>
								{#if project.isPrivate}<Icon icon="mdi:lock-outline" class="text-xs opacity-60" />{/if}
							</a>
						{/if}
						{#if project.link}
							<a
								href={project.link}
								target="_blank"
								rel="noopener noreferrer"
								class="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-green-400 text-black font-medium hover:bg-green-300 transition text-sm"
							>
								<Icon icon="mdi:arrow-top-right" class="text-base" />
								<span>Live</span>
							</a>
						{/if}
					</div>
				</div>
			</article>
		</Saos>
	{/each}
</div>

<style>
	@keyframes -global-fade-up {
		0% { opacity: 0; transform: translateY(20px); }
		100% { opacity: 1; transform: translateY(0); }
	}
</style>
