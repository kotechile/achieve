/**
 * Single build-time source of truth for content datasets and counts on aichieve.net.
 *
 * Previously, Home, Articles, News, Categories, About, Footer and Search each computed totals from
 * different sources (`OWNED_POST_SLUGS.size`, capped category queries, kind-filtered queries), causing
 * visible count drift across pages (e.g. 291 vs 303 vs 266). Every page and component now reads from
 * this cached dataset so every number across the site agrees.
 */
import { fetchAllPosts, isDurablePost, byNewest, type WordPressPost } from './wordpress';
import {
	CORE_PILLARS,
	resolveCorePillarSlug,
	type CorePillarMeta,
	type CorePillarSlug
} from './site-content';
import {
	resolveSeriesList,
	findPostSeriesContext,
	type ResolvedSeries,
	type PostSeriesContext
} from '../data/series';

export interface CorePillarStat extends CorePillarMeta {
	postCount: number;
	posts: WordPressPost[];
}

export interface SiteStats {
	allPosts: WordPressPost[];
	newsPosts: WordPressPost[];
	briefsPosts: WordPressPost[];
	seriesList: ResolvedSeries[];
	featuredSeries: ResolvedSeries | null;
	corePillars: CorePillarStat[];
	newsCount: number;
	briefsCount: number;
	seriesCount: number;
	totalDispatches: number;
}

let statsPromise: Promise<SiteStats> | undefined;

async function computeSiteStats(): Promise<SiteStats> {
	const rawPosts = await fetchAllPosts(2000);
	const allPosts = [...rawPosts].sort(byNewest);

	const newsPosts = allPosts.filter((post) => post.kinds.includes('news'));
	const briefsPosts = allPosts.filter(isDurablePost);

	const seriesList = resolveSeriesList(allPosts);
	const featuredSeries = seriesList.find((item) => item.featured) ?? seriesList[0] ?? null;

	const postsByPillar = new Map<CorePillarSlug, WordPressPost[]>(
		CORE_PILLARS.map((pillar) => [pillar.slug, []])
	);

	for (const post of allPosts) {
		const pillarSlug = resolveCorePillarSlug(post.categorySlug);
		if (pillarSlug) {
			postsByPillar.get(pillarSlug)?.push(post);
		}
	}

	const corePillars: CorePillarStat[] = CORE_PILLARS.map((pillar) => {
		const posts = postsByPillar.get(pillar.slug) ?? [];
		return {
			...pillar,
			postCount: posts.length,
			posts
		};
	})
		.filter((pillar) => pillar.postCount > 0)
		.sort((left, right) => right.postCount - left.postCount);

	return {
		allPosts,
		newsPosts,
		briefsPosts,
		seriesList,
		featuredSeries,
		corePillars,
		newsCount: newsPosts.length,
		briefsCount: briefsPosts.length,
		seriesCount: seriesList.length,
		totalDispatches: allPosts.length
	};
}

export async function getSiteStats(): Promise<SiteStats> {
	statsPromise ??= computeSiteStats();
	return statsPromise;
}

export async function getSeriesContextForPost(slug: string): Promise<PostSeriesContext | null> {
	const stats = await getSiteStats();
	return findPostSeriesContext(slug, stats.seriesList);
}
