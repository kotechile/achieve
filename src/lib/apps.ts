/**
 * The PRO app directory.
 *
 * These are the paid, agentic workflow tools — the half of the 2026 split that is
 * B2B by nature. They run on the product host, not on this Astro site, so every
 * reference goes through `appUrl()` and the host is a single environment value.
 *
 * The apps were cut over to apps.aichieve.net; apps.giniloh.com now answers 503 for every path,
 * so the default follows the move rather than the old host. PUBLIC_APPS_BASE still overrides it,
 * and it is still the only place the host is written down.
 */
const APPS_BASE = (
	import.meta.env.PUBLIC_APPS_BASE ?? 'https://apps.aichieve.net'
).replace(/\/$/, '');

export interface ProApp {
	slug: string;
	name: string;
	tagline: string;
	/** What the operator hands the tool, and what comes back. */
	input: string;
	output: string;
	/** The operational failure this exists to catch. */
	failure: string;
	audience:
		| 'Finance Operations'
		| 'Logistics Operations'
		| 'AI Platform'
		| 'Warehouse / CAPEX'
		| 'Energy Operations'
		| 'Trades Operations'
		| 'Compliance Operations';
	/** Glyph used wherever the app is listed beside the free engines (ToolRail, index cards). */
	icon: 'table' | 'flow' | 'matrix' | 'server' | 'chart-line' | 'globe' | 'bolt' | 'wrench' | 'shield';
	path: string;
	/**
	 * Whether this prototype belongs in aichieve.net's public supply-chain / enterprise AI
	 * storefronts. Off-domain prototypes (HVAC warranty, federal SF-425 grants, electric demand
	 * ratchets, EU e-invoicing) remain resolvable via `getApp()` for legacy links without diluting
	 * positioning on the main site.
	 */
	visibleOnSite: boolean;
}

export const PRO_APPS: ProApp[] = [
	{
		slug: 'spendproof',
		icon: 'table',
		name: 'SpendProof',
		tagline: 'AI provider invoice ↔ tagged-usage reconciliation',
		input: 'AI provider invoice + your tagged usage export',
		output: 'Line-by-line reconciliation with an explicit clean-close or withhold verdict',
		failure: 'Untagged agent spend that closes the month as a surprise instead of a finding',
		audience: 'AI Platform',
		path: '/spendproof',
		visibleOnSite: true
	},
	{
		slug: 'parcelproof',
		icon: 'flow',
		name: 'ParcelProof',
		tagline: 'Carrier invoice DIM-weight and surcharge audit',
		input: 'Carrier invoice lines + shipment file',
		output: 'Every rule-triggered charge recomputed, with the lines that have no basis named',
		failure: 'DIM divisor, AHS dimension and fuel-peg surcharges billed on rules that were never met',
		audience: 'Logistics Operations',
		path: '/parcelproof',
		visibleOnSite: true
	},
	{
		slug: 'caseproof',
		icon: 'matrix',
		name: 'CaseProof',
		tagline: 'Algorithmic audit of a warehouse-automation business case',
		input: "Vendor's quoted business case + your own cost assumptions",
		output: 'A re-run of the vendor numbers on your loaded costs, plus what to confirm in writing',
		failure: 'Warehouse automation deals signed on a vendor’s own payback model',
		audience: 'Warehouse / CAPEX',
		path: '/caseproof',
		visibleOnSite: true
	},
	{
		slug: 'facturgate',
		icon: 'table',
		name: 'FacturGate',
		tagline: 'EU e-invoice pre-send gate and Factur-X / UBL converter',
		input: 'Invoice model or CII / UBL file',
		output: 'EN 16931 validation verdict before the send, plus a converted payload',
		failure: 'E-invoices rejected downstream after they were already issued',
		audience: 'Finance Operations',
		path: '/facturgate',
		visibleOnSite: false
	},
	{
		slug: 'ledgerlink',
		icon: 'chart-line',
		name: 'LedgerLink',
		tagline: 'Stripe payout → general ledger reconciliation engine',
		input: 'Stripe payout export',
		output: 'A decomposed payout that ties to the ledger, with breaks isolated',
		failure: 'Payouts that reach the bank unable to be tied back to the ledger',
		audience: 'Finance Operations',
		path: '/ledgerlink',
		visibleOnSite: true
	},
	{
		slug: 'ratchetproof',
		icon: 'bolt',
		name: 'RatchetProof',
		tagline: 'Commercial electric billed-demand and ratchet audit',
		input: 'Interval export from the account’s meters + the filed tariff’s demand clause',
		output:
			'Billed demand rebuilt from the coincident peak, the ratchet percentage and the contract minimum, with the months the bill disagrees',
		failure: 'A ratchet billed on a peak the tariff never bills, or a clause read as 0% because nobody opened it',
		audience: 'Energy Operations',
		path: '/ratchetproof',
		visibleOnSite: false
	},
	{
		slug: 'claimproof',
		icon: 'wrench',
		name: 'ClaimProof',
		tagline: 'Warranty-claim short-payment audit for HVAC and refrigeration',
		input: 'Warranty claim + manufacturer remittance export',
		output: 'Re-derived labour allowances per repair code and line-by-line payment variance against the published schedule',
		failure: 'Warranty claims quietly short-paid on labour hours, multiple-repair increments, travel or fee caps',
		audience: 'Trades Operations',
		path: '/claimproof',
		visibleOnSite: false
	},
	{
		slug: 'ffrproof',
		icon: 'shield',
		name: 'FFRProof',
		tagline: 'SF-425 federal financial report pre-flight audit',
		input: 'SF-425 report lines + payment system drawdown statement',
		output: 'Cross-footed line identities, cash-to-drawdown reconciliation to the cent and unallowable budget variance findings',
		failure: 'Federal grant reports submitted with cash-vs-drawdown drift, broken line identities or unapproved budget shifts',
		audience: 'Compliance Operations',
		path: '/ffrproof',
		visibleOnSite: false
	}
];

/** On-domain enterprise/supply-chain/AI apps surfaced in aichieve.net's Lab directory. */
export const PUBLIC_PRO_APPS: ProApp[] = PRO_APPS.filter((app) => app.visibleOnSite);

export function appUrl(path: string) {
	return `${APPS_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

export function getApp(slug: string) {
	return PRO_APPS.find((app) => app.slug === slug);
}

export function getAppsBase() {
	return APPS_BASE;
}

// Fail the Astro build rather than shipping a capitalised path: Next routes are
// case-sensitive and answer 404 for a capitalised segment.
for (const app of PRO_APPS) {
	if (app.path !== app.path.toLowerCase()) {
		throw new Error(`apps: ${app.slug} has a capital letter in its path (${app.path})`);
	}
}
