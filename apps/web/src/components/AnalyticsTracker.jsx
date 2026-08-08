import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initAnalytics, trackEvent } from '@/lib/analytics';

/**
 * Sends a PostHog `$pageview` on every react-router navigation.
 *
 * PostHog's built-in pageview capture only fires on a full document load, which
 * never happens again in a SPA, so route changes must be reported explicitly.
 * Renders nothing and does nothing when VITE_POSTHOG_KEY is unset.
 *
 * @returns {null}
 */
const AnalyticsTracker = () => {
	const { pathname, search } = useLocation();

	useEffect(() => {
		initAnalytics();
	}, []);

	useEffect(() => {
		trackEvent('$pageview', { $current_url: window.location.href });
	}, [pathname, search]);

	return null;
};

export default AnalyticsTracker;

export { AnalyticsTracker };
