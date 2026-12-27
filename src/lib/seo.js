// Everything search engines and link previews read about the site, in one place.
// The canonical host is www.akshatgg.in (the bare domain 308-redirects there).

export const SITE_URL = 'https://www.akshatgg.in';

export const seo = {
	title: 'Akshat Gupta — Software Engineer · Backend, Full-Stack & AI',
	description:
		'Software engineer in Bengaluru building backend, full-stack and AI systems: FastAPI, Next.js, Kotlin, LLM agents. Open-source PRs merged into Bootstrap and REA.',
	image: `${SITE_URL}/og.png`,
	imageAlt: 'Akshat Gupta — Software Engineer · Backend, Full-Stack & AI',
	twitter: '@akshat___30'
};

const sameAs = [
	'https://github.com/akshatgg',
	'https://www.linkedin.com/in/akshatgg/',
	'https://x.com/akshat___30'
];

// schema.org graph: the site, the profile page, and the person it is about.
export const jsonLd = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': `${SITE_URL}/#website`,
			url: `${SITE_URL}/`,
			name: 'Akshat Gupta',
			inLanguage: 'en'
		},
		{
			'@type': 'ProfilePage',
			'@id': `${SITE_URL}/#profile`,
			url: `${SITE_URL}/`,
			name: seo.title,
			description: seo.description,
			isPartOf: { '@id': `${SITE_URL}/#website` },
			mainEntity: { '@id': `${SITE_URL}/#person` },
			dateModified: '2026-12-21'
		},
		{
			'@type': 'Person',
			'@id': `${SITE_URL}/#person`,
			name: 'Akshat Gupta',
			url: `${SITE_URL}/`,
			image: seo.image,
			jobTitle: 'Software Engineer',
			description: seo.description,
			worksFor: { '@type': 'Organization', name: 'Mark AI', url: 'https://mark-ai.tech/' },
			alumniOf: { '@type': 'CollegeOrUniversity', name: 'KIET Group of Institutions' },
			address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
			knowsAbout: [
				'Backend engineering',
				'FastAPI',
				'Python',
				'PostgreSQL',
				'Next.js',
				'React',
				'TypeScript',
				'Kotlin',
				'Android',
				'LLM agents',
				'LangGraph',
				'Electron',
				'Google Cloud Platform',
				'AWS',
				'Docker',
				'Kubernetes',
				'Reverse engineering'
			],
			sameAs
		}
	]
};

// Safe to drop into a <script> tag: no "</script>" can close it early.
export const jsonLdScript = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`;
