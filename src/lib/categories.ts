/**
 * WordPress category structure for aichieve.net.
 *
 * Reads the live taxonomy and keeps only the domains this property owns (see
 * `site-content.ts`). Post counts are computed directly from the unified `getSiteStats()`
 * dataset rather than capped per-category REST fetches, guaranteeing zero count drift and
 * ensuring domains with 0 posts (such as `career-ai-resilience`) stay hidden.
 */
import { fetchAllCategories, type WordPressPost } from './wordpress';
import {
	OWNED_CATEGORY_SLUGS,
	CORE_PILLARS,
	resolveCorePillarSlug,
	type CorePillarSlug
} from './site-content';
import { getSiteStats } from './site-stats';

export interface CategoryRecord {
	id: string;
	name: string;
	slug: string;
	description: string;
	level: number;
	parentCategoryId: string | null;
	wordpressCategoryId: number | null;
	postCount: number;
	children: CategoryRecord[];
	/** Posts belonging to this category route, computed from the unified build-time dataset. */
	posts: WordPressPost[];
}

const OWNED = new Set<string>(OWNED_CATEGORY_SLUGS);
const CORE_PILLAR_SLUGS = new Set<string>(CORE_PILLARS.map((pillar) => pillar.slug));

export const CATEGORIES_UNAVAILABLE: CategoryRecord[] = [
	{
		id: 'categories-unavailable',
		name: 'Categories unavailable',
		slug: 'categories-unavailable',
		description:
			'The WordPress REST API did not answer. Set PUBLIC_WORDPRESS_API_BASE and confirm the CMS is reachable to load live taxonomy.',
		level: 1,
		parentCategoryId: null,
		wordpressCategoryId: null,
		postCount: 0,
		children: [],
		posts: []
	}
];

let cache: Promise<CategoryRecord[]> | undefined;

async function loadCategories(): Promise<CategoryRecord[]> {
	const [live, stats] = await Promise.all([fetchAllCategories(100), getSiteStats()]);

	if (!live.length) {
		return CATEGORIES_UNAVAILABLE;
	}

	const kept = live.filter((category) => OWNED.has(category.slug));
	const byId = new Map<string, CategoryRecord>();

	for (const category of kept) {
		// Core pillars pull consolidated posts (including mapped legacy/minor categories) so the
		// 3 public pillar pages account for 100% of owned dispatches. Non-pillar owned routes
		// (like `business-automation-operations`) still keep their exact raw category posts so
		// existing bookmarks never break.
		const isCorePillar = CORE_PILLAR_SLUGS.has(category.slug);
		const matchingPosts = isCorePillar
			? stats.allPosts.filter((post) => resolveCorePillarSlug(post.categorySlug) === (category.slug as CorePillarSlug))
			: stats.allPosts.filter((post) => post.categorySlug === category.slug);

		byId.set(String(category.id), {
			id: String(category.id),
			name: category.name,
			slug: category.slug,
			description: category.description,
			level: category.parent ? 2 : 1,
			parentCategoryId: category.parent ? String(category.parent) : null,
			wordpressCategoryId: category.id,
			postCount: matchingPosts.length,
			children: [],
			posts: matchingPosts
		});
	}

	for (const record of byId.values()) {
		if (record.parentCategoryId && byId.has(record.parentCategoryId)) {
			byId.get(record.parentCategoryId)!.children.push(record);
		}
	}

	// Roll child posts into parent routes (e.g. `artificial-intelligence-future-of-work`) without
	// duplicating post ids.
	for (const record of byId.values()) {
		if (record.children.length) {
			const seen = new Set(record.posts.map((post) => post.id));
			const merged = [...record.posts];
			for (const child of record.children) {
				for (const post of child.posts) {
					if (!seen.has(post.id)) {
						seen.add(post.id);
						merged.push(post);
					}
				}
			}
			record.posts = merged;
			record.postCount = merged.length;
		}
	}

	return Array.from(byId.values());
}

export async function getAllCategories() {
	cache ??= loadCategories();
	return cache;
}

export async function getTopLevelCategories() {
	const categories = await getAllCategories();
	return categories
		.filter((category) => !category.parentCategoryId && category.postCount > 0)
		.sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * The domains that will actually have a page (`postCount > 0`).
 * Automatically hides empty categories such as `career-ai-resilience`.
 */
export async function getPageableCategories() {
	const categories = await getAllCategories();
	return categories.filter((category) => category.postCount > 0);
}

/** Slugs that have a page, for templates that must decide whether something is linkable. */
export async function getPageableSlugs(): Promise<Set<string>> {
	return new Set((await getPageableCategories()).map((category) => category.slug));
}

export async function getCategoryBySlug(slug: string) {
	const categories = await getAllCategories();
	return categories.find((category) => category.slug === slug) ?? null;
}

/**
 * Every category id a domain page must read, including its children.
 */
export function categoryIdsFor(category: CategoryRecord): number[] {
	return [category.wordpressCategoryId, ...category.children.map((c) => c.wordpressCategoryId)].filter(
		(id): id is number => typeof id === 'number'
	);
}
