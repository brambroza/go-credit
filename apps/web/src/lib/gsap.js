import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Default easing used across the marketing pages so every motion feels like it
 * comes from the same system.
 */
export const EASE = 'power3.out';

/**
 * Marks the document as "GSAP is running here" so CSS can safely pre-hide the
 * elements that GSAP is about to animate in. Without this flag a browser with
 * JavaScript disabled (or a bundle that failed to load) would render an empty
 * page, because the entrance styles never get cleared.
 */
if (typeof document !== 'undefined') {
    document.documentElement.dataset.gsap = 'ready';
}

/**
 * Splits an element into animatable line/word/char wrappers.
 *
 * @param {Element} target - Element whose text should be split.
 * @param {'lines'|'words'|'chars'|string} type - SplitText split type.
 * @returns {SplitText|null} The split instance, or null when the target is missing.
 */
export function splitTarget(target, type = 'lines') {
    if (!target) return null;

    return new SplitText(target, {
        type,
        linesClass: 'gsap-line',
        mask: type === 'lines' ? 'lines' : undefined,
    });
}

export { gsap, ScrollTrigger, SplitText };
