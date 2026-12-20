<script>
	import Icon from '@iconify/svelte';

	const techs = [
		{
			name: 'Languages',
			icon: 'mdi:code-tags',
			about: 'Python and TypeScript daily; Go, Dart and C/C++ familiar.',
			tech: ['Python', 'TypeScript', 'JavaScript', 'Kotlin', 'Java', 'SQL', 'Go', 'Dart', 'C/C++']
		},
		{
			name: 'Frontend & Desktop',
			icon: 'mdi:monitor-dashboard',
			about: 'Pixel-precise interfaces that load fast.',
			tech: ['React 19', 'Next.js 15/16', 'Redux', 'Zustand', 'TanStack Query', 'TailwindCSS', 'Radix / shadcn', 'Material UI', 'RxJS', 'Three.js', 'WebGL', 'TipTap', 'Angular', 'Vite', 'Electron', 'Blender']
		},
		{
			name: 'Backend & APIs',
			icon: 'mdi:server-network',
			about: 'APIs and async pipelines built to fail gracefully.',
			tech: ['FastAPI', 'SQLAlchemy 2.0', 'Alembic', 'Pydantic', 'Node.js', 'Express', 'Prisma', 'REST', 'WebSocket', 'SSE', 'OAuth 2.0 (PKCE)', 'JWT', 'Stripe', 'Razorpay', 'Twilio', 'Postman', 'Swagger']
		},
		{
			name: 'Databases',
			icon: 'mdi:database-outline',
			about: 'Schemas and indexes that stay fast as the data grows.',
			tech: ['PostgreSQL', 'Cloud SQL', 'MongoDB', 'ClickHouse', 'Redis', 'Firebase / Firestore', 'pgAdmin4']
		},
		{
			name: 'AI / LLM',
			icon: 'mdi:brain',
			about: 'Agents that call real tools, with guardrails and evals.',
			tech: ['LangGraph', 'LangChain', 'Tool-calling agents', 'RAG', 'OpenAI', 'Gemini', 'Amazon Bedrock', 'tree-sitter', 'Whisper', 'ONNX Runtime', 'LaMa', 'Hunyuan3D', 'Playwright']
		},
		{
			name: 'Mobile & Devices',
			icon: 'mdi:cellphone-link',
			about: 'Apps that run 24/7 on hardware nobody is watching.',
			tech: ['Kotlin Android', 'ExoPlayer', 'WorkManager', 'Device Owner', 'AOSP (no Play Services)', 'Compose Multiplatform', 'Android Studio']
		},
		{
			name: 'Observability',
			icon: 'mdi:radar',
			about: 'Knowing where the bytes hurt before users do.',
			tech: ['Prometheus', 'Grafana', 'Datadog', 'New Relic', 'OpenTelemetry', 'AWS CloudWatch', 'Azure Monitor', 'Sentry', 'Loki', 'Tempo', 'Mimir', 'SigNoz', 'RED & USE']
		},
		{
			name: 'Cloud, DevOps & Security',
			icon: 'mdi:cloud-outline',
			about: 'Reliable deploys, lean pipelines, sane infra.',
			tech: ['GCP', 'Cloud Run', 'Workload Identity Federation', 'AWS', 'ECS / EKS', 'Docker', 'Docker Compose', 'Kubernetes', 'Caddy', 'GitHub Actions', 'Tailscale / Headscale', 'Vercel', 'Git', 'GitHub Apps', 'SOC 2 tooling', 'Cloudflare Turnstile']
		}
	];

	const marquee = [
		'FastAPI', 'Kotlin', 'LangGraph', 'ClickHouse', 'Redis', 'PostgreSQL', 'Prometheus', 'Grafana',
		'OpenTelemetry', 'Datadog', 'New Relic', 'GCP', 'AWS', 'Docker', 'Kubernetes', 'Next.js',
		'Electron', 'Three.js', 'OpenAI', 'Gemini', 'Playwright',
		'Python', 'Java', 'TypeScript', 'Node.js', 'MongoDB', 'React'
	];
</script>

<div class="w-full flex flex-col gap-10">
	<section class="grid grid-cols-1 md:grid-cols-2 w-full gap-4">
		{#each techs as tech}
			<div class="tech-card relative surface rounded-xl p-6 h-full overflow-hidden group">
				<!-- subtle green corner glow -->
				<div class="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-green-400/[0.07] blur-2xl pointer-events-none"></div>
				<!-- top accent line -->
				<div class="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-green-400/40 to-transparent"></div>

				<div class="relative flex items-center gap-3 mb-5">
					<div class="p-2.5 rounded-md bg-green-400/10 border border-green-400/25">
						<Icon icon={tech.icon} class="text-xl text-green-400" />
					</div>
					<div>
						<p class="text-base md:text-lg font-semibold heading">{tech.name}</p>
						<p class="text-xs text-muted">{tech.about}</p>
					</div>
				</div>

				<div class="relative flex flex-wrap gap-2">
					{#each tech.tech as t}
						<span class="font-mono text-xs md:text-sm px-3 py-1.5 rounded-md bg-green-400/[0.06] border border-green-400/15 text-soft hover:bg-green-400/15 hover:border-green-400/50 hover:text-green-300 transition">
							{t}
						</span>
					{/each}
				</div>
			</div>
		{/each}
	</section>

	<div class="relative w-full overflow-hidden py-4 mask-fade">
		<div class="scrolling-row gap-4 whitespace-nowrap text-soft font-mono text-sm md:text-base">
			{#each [...marquee, ...marquee] as t}
				<span class="px-5 py-2.5 border border-green-400/15 bg-green-400/[0.04] rounded-lg hover:bg-green-400/15 hover:border-green-400/50 hover:text-green-300 transition">
					{t}
				</span>
			{/each}
		</div>
	</div>
</div>

<style>
	.tech-card {
		transition: border-color 0.3s ease, background-color 0.3s ease, transform 0.3s ease;
	}
	.tech-card:hover {
		border-color: rgba(74, 222, 128, 0.3);
		background: rgba(15, 25, 18, 0.6);
		transform: translateY(-2px);
	}
</style>
