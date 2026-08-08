/**
 * PostHog product analytics bootstrap.
 *
 * posthog-js adds ~240 kB to the bundle, so it is loaded as a separate async
 * chunk after mount instead of being pulled into the main entry — the landing
 * page must stay light on Thai mobile connections. Events fired before the
 * chunk lands are queued and flushed on init.
 *
 * When VITE_POSTHOG_KEY is missing (local dev, previews without secrets) every
 * export is a no-op and the chunk is never fetched, so no call site needs its
 * own guard.
 *
 * Required env vars (see .env.example):
 *   VITE_POSTHOG_KEY   Project API key — public, safe in the client bundle.
 *   VITE_POSTHOG_HOST  API host, e.g. https://eu.i.posthog.com (optional).
 */

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY;
const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

/** @type {import('posthog-js').PostHog | null} */
let client = null;
let loadPromise = null;
/** @type {Array<[string, Record<string, unknown> | undefined]>} */
let queuedEvents = [];

/**
 * Load and initialise PostHog once. Safe to call on every render path.
 *
 * @returns {Promise<boolean>} Resolves true when PostHog is live.
 */
export function initAnalytics() {
	if (!POSTHOG_KEY) return Promise.resolve(false);
	if (loadPromise) return loadPromise;

	loadPromise = import('posthog-js')
		.then(({ default: posthog }) => {
			posthog.init(POSTHOG_KEY, {
				api_host: POSTHOG_HOST,
				// react-router navigates client-side, so pageviews are captured
				// manually by AnalyticsTracker rather than on script load.
				capture_pageview: false,
				capture_pageleave: true,
				autocapture: true,
				persistence: 'localStorage+cookie',
			});

			client = posthog;

			for (const [eventName, properties] of queuedEvents) {
				posthog.capture(eventName, properties);
			}

			queuedEvents = [];

			return true;
		})
		.catch(() => {
			// A blocked or failed analytics chunk must never break the app.
			return false;
		});

	return loadPromise;
}

/**
 * Capture a product event, queueing it if PostHog has not loaded yet.
 *
 * @param {string} eventName Event name in snake_case, e.g. 'invoice_created'.
 * @param {Record<string, unknown>} [properties] Extra event properties.
 * @returns {void}
 */
export function trackEvent(eventName, properties) {
	if (!POSTHOG_KEY || typeof eventName !== 'string' || !eventName) return;

	if (!client) {
		queuedEvents.push([eventName, properties]);
		initAnalytics();
		return;
	}

	client.capture(eventName, properties);
}

/**
 * Associate subsequent events with a signed-in user.
 *
 * @param {string} userId Stable internal user id — never an email or phone.
 * @param {Record<string, unknown>} [traits] Person properties (tenant, plan, role).
 * @returns {Promise<void>}
 */
export async function identifyUser(userId, traits) {
	if (!userId || !(await initAnalytics())) return;

	client.identify(String(userId), traits);
}

/**
 * Clear the identity on sign-out so the next visitor gets a fresh anonymous id.
 *
 * @returns {void}
 */
export function resetAnalytics() {
	if (!client) return;

	client.reset();
}
