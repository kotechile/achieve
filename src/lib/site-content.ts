/**
 * Which WordPress posts this site owns.
 *
 * WHY AN EXPLICIT SLUG LIST, NOT CATEGORY FILTERING
 * The WordPress taxonomy was authored as one site's blog, so it mixes audiences:
 * `major-purchases-assets` holds both an espresso-machine cost-per-use piece and a
 * KV-cache concurrency post; `mental-models-strategy` holds both expat tax and Azure
 * control-plane outages. The 2026 split into giniloh.com (personal / career
 * optimisation) and aichieve.net (enterprise AI, compute and supply-chain operations)
 * therefore cannot be expressed as "category X goes here". It is expressed as this
 * list: one row per post, generated from the topical read of all 112 published posts.
 *
 * Both sites read the SAME WordPress install. This module is the only thing that
 * decides whose index a post lands in, so a post added later appears on neither site
 * until it is added here — silence is the safe default, not duplication.
 *
 * To re-generate after new posts are published: see `SPLIT.md` at the repo root.
 */

/** Posts that belong to aichieve.net. */
// Ownership is DERIVED, not hand-written: each WordPress post carries a `vertical` term and
// Supabase `vertical_sites` maps vertical -> site_domain. scripts/routing-sync.mjs resolves that
// and writes src/data/ownership.generated.mjs, which is what this module reads.
//
// Adding a property, or moving a post, is now a DATA change -- insert a vertical_sites row and
// re-run `npm run routing:sync`. No edits to any front-end repo.
//
// src/data/ownership.mjs keeps the hand-written lists purely as the assertion baseline:
// `npm run routing:check` fails if the derived answer would make a currently-published post
// silently LEAVE this site.
import {
	OWNED_POST_SLUGS_GENERATED,
	FOREIGN_POST_SLUGS_GENERATED
} from '../data/ownership.generated.mjs';

export const OWNED_POST_SLUGS: ReadonlySet<string> = new Set<string>(OWNED_POST_SLUGS_GENERATED);

/** Posts that belong to the other property and must never render here. */
export const FOREIGN_POST_SLUGS: ReadonlySet<string> = new Set<string>(FOREIGN_POST_SLUGS_GENERATED);

/**
 * The other property. Used for cross-links and the 301 map, never rendered as content.
 */
export const SIBLING_SITE = {
	name: 'Gini Loh',
	origin: 'https://giniloh.com'
} as const;

/**
 * Who this property credits its work to.
 *
 * It is deliberately NOT the sibling's author name. Both sites used to byline everything "Gini
 * Loh", which put a consumer-finance persona on supply-chain and AI-governance articles and made
 * the enterprise property read as a section of the other one. AIChieve is Jorge's own applied AI
 * and operations lab, so it carries his name, his profile and his disclaimer.
 */
export const SITE_AUTHOR = {
	name: 'Jorge Fernandez Ilufi',
	/** Short form, for the schema `alternateName` only — never for the byline. */
	shortName: 'Jorge Fernandez',
	/** Monogram for the avatar tiles (/about, the profile page, the card under every dispatch). */
	initials: 'JF',
	role: 'Systems Architect · Supply Chain & Enterprise Data',
	href: '/author/jorge-fernandez/',
	/**
	 * Public professional profile. Stored once because three places consume it: the visible link
	 * on /about and the author page, and the JSON-LD `sameAs` that tells a search engine these
	 * are the same person. A hardcoded copy in any of them would eventually drift.
	 */
	linkedin: 'https://www.linkedin.com/in/jorge-fernandez-ilufi-07b1236/',
} as const;


/** Top-level WordPress category slugs this site's navigation and index pages may show. */
export const OWNED_CATEGORY_SLUGS = [
	'supply-chain-operations',
	'artificial-intelligence-future-of-work',
	'ai-stack-tool-tco',
	'autonomous-agentic-workflows',
	'business-automation-operations',
	'career-ai-resilience'
] as const;

export type CorePillarSlug =
	| 'supply-chain-operations'
	| 'ai-stack-tool-tco'
	| 'autonomous-agentic-workflows';

export interface CorePillarMeta {
	slug: CorePillarSlug;
	name: string;
	shortName: string;
	description: string;
}

/**
 * The three public operating pillars surfaced in navigation, homepage boards and filter pills.
 *
 * Legacy giniloh.com holdover categories (`major-purchases-assets`, `mental-models-strategy`),
 * minor child buckets (`business-automation-operations`), and empty domains (`career-ai-resilience`)
 * are consolidated into these three pillars at the UI layer without breaking any post or category URL.
 */
export const CORE_PILLARS: readonly CorePillarMeta[] = [
	{
		slug: 'supply-chain-operations',
		name: 'Supply Chain & Operations',
		shortName: 'Supply Chain',
		description:
			'Fill-rate protection, ERP data architecture, warehouse economics, landed cost and freight audit mechanics.'
	},
	{
		slug: 'ai-stack-tool-tco',
		name: 'AI Stack & Tool TCO',
		shortName: 'AI Stack & TCO',
		description:
			'GPU cluster economics, inference memory ceilings, model pricing, cloud vs. local breakeven and software TCO.'
	},
	{
		slug: 'autonomous-agentic-workflows',
		name: 'Autonomous & Agentic Workflows',
		shortName: 'Agentic Workflows',
		description:
			'Multi-agent orchestration, human-in-the-loop gates, token budget ceilings, operational reliability and workflow automation.'
	}
] as const;

const PILLAR_BY_SLUG = new Map<CorePillarSlug, CorePillarMeta>(
	CORE_PILLARS.map((pillar) => [pillar.slug, pillar])
);

/**
 * Maps any raw WordPress category slug on an owned post into one of the 3 public pillars.
 *
 * - `business-automation-operations` and `artificial-intelligence-future-of-work` roll into
 *   `autonomous-agentic-workflows`.
 * - Legacy giniloh.com holdovers (`major-purchases-assets` -> GPU/compute TCO;
 *   `mental-models-strategy` -> agentic/operational systems) map cleanly into their matching
 *   enterprise pillar so consumer labels never leak onto aichieve.net.
 */
const CATEGORY_TO_PILLAR: Record<string, CorePillarSlug> = {
	'supply-chain-operations': 'supply-chain-operations',
	'ai-stack-tool-tco': 'ai-stack-tool-tco',
	'autonomous-agentic-workflows': 'autonomous-agentic-workflows',
	'business-automation-operations': 'autonomous-agentic-workflows',
	'artificial-intelligence-future-of-work': 'autonomous-agentic-workflows',
	'major-purchases-assets': 'ai-stack-tool-tco',
	'mental-models-strategy': 'autonomous-agentic-workflows'
};

export function resolveCorePillarSlug(categorySlug: string | null | undefined): CorePillarSlug | null {
	if (!categorySlug) return null;
	return CATEGORY_TO_PILLAR[categorySlug] ?? null;
}

export function resolveCorePillar(categorySlug: string | null | undefined): CorePillarMeta | null {
	const slug = resolveCorePillarSlug(categorySlug);
	return slug ? (PILLAR_BY_SLUG.get(slug) ?? null) : null;
}

export function belongsToSite(post: { slug?: string | null }): boolean {
	const slug = post?.slug?.trim();
	return typeof slug === 'string' && slug.length > 0 && OWNED_POST_SLUGS.has(slug);
}

/** Drop everything the other property owns. Applied to every WordPress read. */
export function filterOwnedPosts<T extends { slug?: string | null }>(posts: T[]): T[] {
	return posts.filter(belongsToSite);
}
