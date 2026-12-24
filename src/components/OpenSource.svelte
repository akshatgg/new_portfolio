<script>
	import Icon from '@iconify/svelte';
	import { reveal } from '../lib/reveal.js';
	import { slide } from 'svelte/transition';

	// Merged pull requests into repositories Akshat does not own (GitHub: akshatgg).
	// Counts and line totals come from the GitHub API; re-check with
	// `gh search prs --author akshatgg --merged` before editing.
	const projects = [
		{
			repo: 'twbs/bootstrap',
			name: 'Bootstrap',
			icon: 'mdi:bootstrap',
			about: 'The most popular HTML, CSS and JS framework for responsive, mobile-first sites.',
			note: "Merged by Mark Otto, Bootstrap's co-creator.",
			prs: [
				{
					n: 43148,
					title: 'Switch: apply --switch-checked-indicator-bg to the checked thumb',
					what: 'The token was declared in $switch-tokens but nothing read it, so a checked switch could never recolor its thumb. Wired it into the checked ::before rule.',
					diff: '+1 −0',
					date: 'Nov 2026'
				}
			],
			tags: ['SCSS', 'CSS custom properties']
		},
		{
			repo: 'morluto/rea',
			name: 'REA',
			icon: 'mdi:magnify-scan',
			about: 'A reverse-engineering toolkit and MCP server, covering app behaviour down to native binaries.',
			prs: [
				{
					n: 6748,
					title: 'fix(ghidra): report kernel OOM kills as a memory constraint',
					what: 'A kernel or container OOM SIGKILL left no Java error, so REA reported a generic failure. It now detects the kill and gives the right memory advice (fixes #5859).',
					diff: '+781 −9',
					date: 'Oct 2026'
				},
				{
					n: 14900,
					title: 'fix(macho): separate chained bind addends from import names',
					what: 'Chained-fixup imports with a nonzero addend came back nameless and "ambiguous". They now resolve to the exact name from the import table, with the addend kept separate.',
					diff: '+328 −29',
					date: 'Nov 2026'
				},
				{
					n: 7004,
					title: 'feat(doctor): report the configured workflow beside an audit-wide result',
					what: 'rea doctor now shows the configured workflow’s health and its exact rerun command, and repairs broken auto-discovered Hopper launchers on Linux.',
					diff: '+1,080 −70',
					date: 'Dec 2026'
				}
			],
			tags: ['TypeScript', 'Mach-O', 'Ghidra', 'CLI']
		},
		{
			repo: 'DavidClawson/ripcord',
			name: 'ripcord',
			icon: 'mdi:chip',
			about: 'A firmware reverse-engineering pipeline built on Ghidra, DuckDB and Renode.',
			note: 'Found three bugs, reported them in issue #1, then fixed all three.',
			noteHref: 'https://github.com/DavidClawson/ripcord/issues/1',
			prs: [
				{
					n: 2,
					title: 'Register new targets in config.yaml from ripcord.py',
					what: 'New firmware targets were copied in but never registered, so call recovery and peripheral classification skipped them.',
					diff: '+29 −0',
					date: 'Dec 2026'
				},
				{
					n: 3,
					title: 'Stop ELF vector-table recovery at the end of the table',
					what: 'Code after the Cortex-M vector table was read as IRQ handlers. Recovery now checks the Thumb bit and image bounds and stops at the real end.',
					diff: '+12 −0',
					date: 'Dec 2026'
				},
				{
					n: 4,
					title: 'Fix the renode_trace wrapper under set -u and on macOS',
					what: 'Quoted the heredoc so bash stops expanding Renode’s $CWD, and fixed BSD mktemp leaving a literal file behind.',
					diff: '+7 −4',
					date: 'Dec 2026'
				}
			],
			tags: ['Python', 'ARM Cortex-M', 'Bash', 'Snakemake']
		},
		{
			repo: 'morluto/awesome-reverse-engineering',
			name: 'awesome-reverse-engineering',
			icon: 'mdi:book-open-variant',
			about: 'A curated list of reverse-engineering tools. Every entry must ship with a check anyone can rerun.',
			prs: [
				{
					n: 19,
					title: 'Add Malduck to Malware analysis',
					what: 'Includes a reproducible config-extraction check.',
					diff: '+164 −12',
					date: 'Oct 2026'
				},
				{
					n: 20,
					title: 'Add hermes-dec to Language runtimes',
					what: 'Includes a reproducible check on Hermes bytecode versions 98 and 99.',
					diff: '+352 −16',
					date: 'Oct 2026'
				},
				{
					n: 21,
					title: 'Add MemProcFS to Malware analysis',
					what: 'Includes a reproducible raw memory-image check.',
					diff: '+220 −18',
					date: 'Oct 2026'
				},
				{
					n: 22,
					title: 'Add PyLingual to Language runtimes',
					what: 'Includes a local decompile-and-recompile check on CPython 3.11–3.13.',
					diff: '+447 −2',
					date: 'Oct 2026'
				},
				{
					n: 23,
					title: 'Add boofuzz to Web and protocols',
					what: 'Includes a reproducible check that fuzzes a self-written protocol server on localhost.',
					diff: '+209 −15',
					date: 'Oct 2026'
				}
			],
			tags: ['Python', 'Malware analysis', 'Decompilers', 'Fuzzing']
		},
		{
			repo: 'Infisical/infisical',
			name: 'Infisical',
			icon: 'mdi:shield-key-outline',
			about: 'An open-source platform for managing secrets, certificates and access.',
			prs: [
				{
					n: 8274,
					title: 'docs: correct "wether" to "whether" in SDK and Jenkins docs',
					what: 'Spellcheckers accept "wether" as a real word, so it had slipped past them. Fixed all four places it appeared, not only the one that was reported (#7923).',
					diff: '+4 −4',
					date: 'Oct 2026'
				}
			],
			tags: ['Docs']
		}
	];

	const totalPrs = projects.reduce((sum, p) => sum + p.prs.length, 0);

	const stats = [
		{ value: totalPrs, label: 'PRs merged into other people’s projects' },
		{ value: projects.length, label: 'open-source projects' },
		{ value: '449', label: 'PRs merged on GitHub overall', href: 'https://github.com/pulls?q=is%3Apr+author%3Aakshatgg+is%3Amerged' }
	];

	// Cards start compact (project, count, headline PR); a click opens every PR.
	let open = {};
	const toggle = (repo) => (open = { ...open, [repo]: !open[repo] });
</script>

<section class="section-bg h-max mt-[64px] md:mt-[80px] flex flex-col w-full items-center px-5 md:px-12 lg:container py-16 md:py-24">
	<div class="flex flex-col items-center gap-3 mb-10 md:mb-12" use:reveal>
		<span class="text-[11px] uppercase tracking-[0.3em] text-muted font-mono">// merged upstream</span>
		<h2 class="text-3xl md:text-5xl font-bold heading">Open Source</h2>
		<div class="h-px w-16 bg-green-400/60 mt-2"></div>
	</div>

	<div class="w-full max-w-5xl grid grid-cols-3 gap-2 md:gap-3 mb-6 md:mb-8" use:reveal={{ delay: 80 }}>
		{#each stats as s}
			<svelte:element
				this={s.href ? 'a' : 'div'}
				href={s.href}
				target={s.href ? '_blank' : undefined}
				rel={s.href ? 'noopener noreferrer' : undefined}
				class={'surface rounded-xl px-3 md:px-5 py-3 md:py-4 flex flex-col md:flex-row md:items-baseline gap-0.5 md:gap-3 ' + (s.href ? 'surface-hover' : '')}
			>
				<span class="text-xl md:text-3xl font-bold accent font-mono">{s.value}</span>
				<span class="text-[11px] md:text-sm text-muted leading-snug">{s.label}</span>
			</svelte:element>
		{/each}
	</div>

	<!-- an opened card takes the whole row; dense flow refills the gap it leaves -->
	<div class="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-flow-row-dense gap-3 md:gap-4 items-start">
		{#each projects as p, i}
			{@const isOpen = !!open[p.repo]}
			<article
				class={'card surface rounded-xl p-4 md:p-5 flex flex-col min-w-0 ' + (isOpen ? 'is-open md:col-span-2 lg:col-span-3' : '')}
				use:reveal={{ delay: 50 * i }}
			>
				<div class="flex items-start gap-3">
					<div class="p-1.5 rounded-md border bg-green-400/10 border-green-400/30 shrink-0">
						<Icon icon={p.icon} class="text-lg text-green-400" />
					</div>
					<div class="min-w-0 flex-1">
						<a
							href={`https://github.com/${p.repo}`}
							target="_blank"
							rel="noopener noreferrer"
							class="text-base md:text-lg font-semibold heading hover:text-green-400 transition leading-snug break-words"
						>
							{p.name}<Icon icon="mdi:arrow-top-right" class="inline text-sm opacity-50 ml-1 align-[-1px]" />
						</a>
						<p class="text-[11px] text-muted font-mono truncate">{p.repo}</p>
					</div>
					<span class="shrink-0 px-2 py-0.5 text-[11px] font-mono rounded bg-green-400/10 text-green-400 border border-green-400/20">
						{p.prs.length} merged
					</span>
				</div>

				<p class="text-[13px] text-muted leading-relaxed mt-3 line-clamp-2">{p.about}</p>

				{#if !isOpen}
					<a
						href={`https://github.com/${p.repo}/pull/${p.prs[0].n}`}
						target="_blank"
						rel="noopener noreferrer"
						class="mt-3 border-l border-green-400/40 pl-3 text-sm text-soft hover:text-white transition line-clamp-2"
					>
						<span class="accent font-mono">#{p.prs[0].n}</span>
						{p.prs[0].title}
					</a>
				{:else}
					<div transition:slide={{ duration: 260 }}>
						{#if p.note}
							{#if p.noteHref}
								<a
									href={p.noteHref}
									target="_blank"
									rel="noopener noreferrer"
									class="block text-xs text-muted font-mono mt-2 hover:text-green-400 transition"
								>
									{p.note}
									<Icon icon="mdi:arrow-top-right" class="inline text-[11px] opacity-50 align-[-1px]" />
								</a>
							{:else}
								<p class="text-xs text-muted font-mono mt-2">{p.note}</p>
							{/if}
						{/if}

						<ul class="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
							{#each p.prs as pr}
								<li class="border-l border-white/10 pl-3">
									<a
										href={`https://github.com/${p.repo}/pull/${pr.n}`}
										target="_blank"
										rel="noopener noreferrer"
										class="text-sm text-soft hover:text-white transition break-words"
									>
										<span class="accent font-mono">#{pr.n}</span>
										{pr.title}
									</a>
									<p class="text-[13px] text-muted leading-relaxed mt-1">{pr.what}</p>
									<p class="text-[11px] font-mono text-muted mt-1">
										<span class="text-green-400/80">{pr.diff}</span>
										<span class="text-white/20 mx-1">•</span>
										merged {pr.date}
									</p>
								</li>
							{/each}
						</ul>

						<div class="flex flex-wrap gap-1.5 pt-4">
							{#each p.tags as t}
								<span class="px-2 py-0.5 text-[11px] font-mono rounded bg-white/5 text-muted border border-white/5">
									{t}
								</span>
							{/each}
						</div>
					</div>
				{/if}

				<button
					on:click={() => toggle(p.repo)}
					aria-expanded={isOpen}
					class="mt-3 self-start inline-flex items-center gap-1 text-xs font-mono text-muted hover:text-green-400 transition"
				>
					{#if isOpen}
						Show less
					{:else if p.prs.length > 1}
						Show all {p.prs.length} PRs
					{:else}
						What it fixed
					{/if}
					<Icon icon="mdi:chevron-down" class={'text-sm transition-transform duration-200 ' + (isOpen ? 'rotate-180' : '')} />
				</button>
			</article>
		{/each}
	</div>
</section>

<style>
	.card {
		border: 1px solid rgba(255, 255, 255, 0.06);
		transition:
			border-color 0.3s ease,
			transform 0.3s ease;
	}
	.card:hover,
	.card.is-open {
		border-color: rgba(74, 222, 128, 0.3);
	}
	.card:hover {
		transform: translateY(-2px);
	}
</style>
