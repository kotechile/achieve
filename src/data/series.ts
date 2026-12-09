/**
 * Reusable Series configuration for flagship multi-part technical blueprints.
 *
 * Adding a new series is a data change here: define its slug, metadata, parts, optional companion
 * primers and embedded proof tools. Whenever a part's `slug` matches a published WordPress post
 * owned by aichieve.net, `resolveSeries()` automatically promotes it to `published` and attaches
 * its live title, excerpt, date and featured image.
 */
import { appUrl } from '../lib/apps';
import type { WordPressPost } from '../lib/wordpress';

export type SeriesStatus = 'In Progress' | 'Complete';

export interface SeriesPartDefinition {
	partNumber: number;
	code: string;
	title: string;
	summary: string;
	/** WordPress post slug once published; omit while scheduled. */
	slug?: string;
}

export interface SeriesCompanionDefinition {
	slug: string;
	role: string;
	fallbackTitle: string;
	summary: string;
}

export interface SeriesToolCompanion {
	name: string;
	kind: 'Calculator' | 'Audit Prototype';
	href: string;
	external?: boolean;
	why: string;
}

export interface SeriesDefinition {
	slug: string;
	title: string;
	subtitle: string;
	status: SeriesStatus;
	totalParts: number;
	featured: boolean;
	domainSlug: string;
	domainLabel: string;
	hook: string;
	problemStatement: string;
	parts: SeriesPartDefinition[];
	companions: SeriesCompanionDefinition[];
	relatedTools: SeriesToolCompanion[];
}

export interface ResolvedSeriesPart extends SeriesPartDefinition {
	published: boolean;
	href: string | null;
	date: string | null;
	post: WordPressPost | null;
}

export interface ResolvedSeriesCompanion extends SeriesCompanionDefinition {
	href: string;
	title: string;
	date: string | null;
	post: WordPressPost;
}

export interface ResolvedSeries extends Omit<SeriesDefinition, 'parts' | 'companions'> {
	href: string;
	publishedCount: number;
	parts: ResolvedSeriesPart[];
	companions: ResolvedSeriesCompanion[];
	firstPublishedPart: ResolvedSeriesPart | null;
}

export interface PostSeriesContext {
	series: ResolvedSeries;
	part: ResolvedSeriesPart | null;
	companion: ResolvedSeriesCompanion | null;
	prevPart: ResolvedSeriesPart | null;
	nextPart: ResolvedSeriesPart | null;
}

export const SERIES_CATALOG: readonly SeriesDefinition[] = [
	{
		slug: 'cfr-protection-loop',
		title: 'The Automated CFR Protection Loop',
		subtitle: '8-Part Architecture Series',
		status: 'In Progress',
		totalParts: 8,
		featured: true,
		domainSlug: 'supply-chain-operations',
		domainLabel: 'Supply Chain & Operations',
		hook: 'Standard Case Fill Rate hides recoverable backorders, and ERP reason codes only record who closed the order. Here is an 8-day early-warning architecture built on bitemporal snapshots and domain-specialist agents.',
		problemStatement:
			'Across six ERP touchpoints from order entry to delivery closure, batch jobs overwrite the earliest controllable failure. This blueprint replaces lagging post-mortems with decision-point SQL diagnostics and a two-speed rescue loop.',
		parts: [
			{
				partNumber: 1,
				code: 'CFR 1',
				title: 'Why Reason Codes Lie: Fix Fill Rate With Decision-Point Snapshots',
				summary:
					'Exposing standard CFR math illusions, the 7 mechanisms of attribution drift, and the bitemporal snapshot foundation.',
				slug: 'part-1-of-8-the-automated-cfr-protection-loop-series'
			},
			{
				partNumber: 2,
				code: 'CFR 2',
				title: 'Rescue Open Orders Fast: The Two-Speed Case Fill Rate Loop',
				summary:
					'Separating immediate pre-shipment rescue (Fast Loop) from governed master-data repair (Slow Loop).',
				slug: 'cfr-2-rescue-open-orders-fast-the-two-speed-case-fill-rate-loop'
			},
			{
				partNumber: 3,
				code: 'CFR 3',
				title: 'Stop Zero-ATP Cuts: Align ERP Sourcing and Automate Plant Switches',
				summary:
					'Dissecting sourcing-network mismatches and automating rescue with S/4HANA aATP Alternative-Based Confirmation.',
				slug: 'cfr-3-stop-zero-atp-cuts-align-erp-sourcing-and-automate-plant'
			},
			{
				partNumber: 4,
				code: 'CFR 4',
				title: 'Ghost SKUs Kill Fill Rate: Block Obsolete Orders Before They Enter',
				summary:
					'Stopping discontinued products from masquerading as unexplained shortages via pre-order lifecycle gates.',
				slug: 'cfr-4-ghost-skus-are-killing-your-fill-rate'
			},
			{
				partNumber: 5,
				code: 'CFR 5',
				title: 'Fix Network Stock Imbalances Before Backorder Runs Cut Your Orders',
				summary:
					'Catching localized DC deficits opposite network surpluses and exposing silent delivery closures.',
				slug: 'cfr-5-fix-network-stock-imbalances-before-overnight-batch-runs-cut'
			},
			{
				partNumber: 6,
				code: 'CFR 6',
				title: 'Trace Factory & Raw Material Cuts Without Falling for Data Traps',
				summary:
					'Enforcing strict epistemic guardrails (NULL ≠ zero output) and conditional BOM tracing into raw procurement.',
				slug: 'cfr-6-trace-factory-raw-material-cuts-without-falling-for-data-traps'
			},
			{
				partNumber: 7,
				code: 'CFR 7',
				title: 'Build a Bitemporal Evidence Layer to Diagnose Order Cuts in SQL',
				summary:
					'Architecting the 8-question short-circuiting diagnostic tree and 10-domain Snowflake evidence schema.',
				slug: 'cfr-7-stop-diagnosing-order-cuts-with-overwritten-data'
			},
			{
				partNumber: 8,
				code: 'CFR 8',
				title: 'Scale Order Rescue With an 11-Agent Supply Chain Team',
				summary:
					'Blueprinting the Case Orchestrator, 3 concurrent execution pods (A1–A11), and human-governed action workflows.',
				slug: 'cfr-8-scale-order-rescue-with-a-specialist-ai-teamwithout-risking'
			}
		],
		companions: [
			{
				slug: 'how-to-fix-case-fill-rate-8-days-before-the-order-is-cut',
				role: 'Executive Primer',
				fallbackTitle: 'How to Fix Case Fill Rate 8 Days Before the Order Is Cut',
				summary:
					'End-to-end overview of the Two-Speed CFR Protection Loop across three composite ERP failure scenarios.'
			},
			{
				slug: 'stop-blaming-demand-planning-for-stockouts',
				role: 'Prerequisite Diagnostic',
				fallbackTitle: 'Stop Blaming Demand Planning for Stockouts',
				summary:
					'Why single retrospective reason codes distort root-cause attribution and misallocate working capital.'
			}
		],
		relatedTools: [
			{
				name: 'Inventory Record Accuracy Calculator',
				kind: 'Calculator',
				href: '/tools/inventory-record-accuracy/',
				why: 'Price the safety stock and phantom stockout margin lost when bin counts drift from ERP records.'
			},
			{
				name: 'CaseProof',
				kind: 'Audit Prototype',
				href: appUrl('/caseproof'),
				external: true,
				why: 'Re-run a vendor warehouse-automation business case on your own fully loaded operational costs.'
			}
		]
	}
];

export function resolveSeriesList(allPosts: WordPressPost[]): ResolvedSeries[] {
	const bySlug = new Map(allPosts.map((post) => [post.slug, post]));

	return SERIES_CATALOG.map((series) => {
		const parts: ResolvedSeriesPart[] = series.parts.map((part) => {
			const post = part.slug ? (bySlug.get(part.slug) ?? null) : null;
			const published = Boolean(post);
			return {
				...part,
				published,
				href: post ? `/${post.slug}/` : null,
				date: post?.date ?? null,
				post
			};
		});

		const companions: ResolvedSeriesCompanion[] = series.companions
			.map((companion) => {
				const post = bySlug.get(companion.slug) ?? null;
				if (!post) return null;
				return {
					...companion,
					href: `/${post.slug}/`,
					title: post.title || companion.fallbackTitle,
					date: post.date ?? null,
					post
				};
			})
			.filter((item): item is ResolvedSeriesCompanion => item !== null);

		const publishedParts = parts.filter((part) => part.published);

		return {
			...series,
			href: `/series/${series.slug}/`,
			publishedCount: publishedParts.length,
			parts,
			companions,
			firstPublishedPart: publishedParts[0] ?? null
		};
	});
}

export function findPostSeriesContext(
	slug: string,
	resolvedSeries: ResolvedSeries[]
): PostSeriesContext | null {
	for (const series of resolvedSeries) {
		const partIndex = series.parts.findIndex((part) => part.slug === slug && part.published);
		if (partIndex !== -1) {
			const publishedParts = series.parts.filter((part) => part.published);
			const pubIndex = publishedParts.findIndex((part) => part.slug === slug);
			return {
				series,
				part: series.parts[partIndex],
				companion: null,
				prevPart: pubIndex > 0 ? publishedParts[pubIndex - 1] : null,
				nextPart: pubIndex >= 0 && pubIndex < publishedParts.length - 1 ? publishedParts[pubIndex + 1] : null
			};
		}

		const companion = series.companions.find((item) => item.slug === slug);
		if (companion) {
			return {
				series,
				part: null,
				companion,
				prevPart: null,
				nextPart: series.firstPublishedPart
			};
		}
	}

	return null;
}
