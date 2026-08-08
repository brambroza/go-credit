import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, EASE, splitTarget } from '@/lib/gsap';

/**
 * Reveals a group of elements as they scroll into view, in staggered batches.
 *
 * @param {string} selector - Selector for the elements to reveal.
 * @param {Element} scope - Root element the selector is queried inside.
 * @param {object} [options] - Tuning options.
 * @param {number} [options.y] - Vertical offset the elements travel from.
 * @param {number} [options.stagger] - Delay between elements of the same batch.
 * @param {number} [options.duration] - Duration of a single element reveal.
 * @param {number} [options.scale] - Starting scale of the elements.
 * @returns {void}
 */
function batchReveal(selector, scope, { y = 28, stagger = 0.09, duration = 0.8, scale = 1 } = {}) {
    const elements = gsap.utils.toArray(selector, scope);

    if (!elements.length) return;

    gsap.set(elements, { opacity: 0, y, scale });

    ScrollTrigger.batch(elements, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration, ease: EASE, stagger }),
    });
}

/**
 * Wires every GSAP animation used by the marketing landing page: the hero
 * entrance timeline, scroll-driven parallax, section reveals, the sticky header
 * state and the scroll progress bar.
 *
 * All motion is registered inside `gsap.matchMedia`, so visitors who ask for
 * reduced motion get the final, static state instead.
 *
 * @returns {{ current: HTMLElement|null }} Ref to attach to the page wrapper.
 */
export default function useHomeAnimations() {
    const rootRef = useRef(null);

    useLayoutEffect(() => {
        const root = rootRef.current;

        if (!root) return undefined;

        const media = gsap.matchMedia(root);

        media.add(
            {
                animate: '(prefers-reduced-motion: no-preference)',
                still: '(prefers-reduced-motion: reduce)',
            },
            (context) => {
                const { animate } = context.conditions;

                // Reduced motion: clear the CSS pre-hide and stop there.
                if (!animate) {
                    gsap.set(root.querySelectorAll('[data-reveal]'), { opacity: 1, y: 0 });
                    return undefined;
                }

                const splits = [];

                // ---- Hero entrance -------------------------------------------------
                const heroTargets = gsap.utils.toArray('[data-reveal^="hero-"]', root);

                gsap.set(heroTargets, { opacity: 1 });

                const title = root.querySelector('[data-reveal="hero-title"]');
                const titleSplit = splitTarget(title, 'lines');

                if (titleSplit) splits.push(titleSplit);

                gsap.timeline({ defaults: { ease: EASE, duration: 0.9 } })
                    .from('[data-reveal="hero-badge"]', { opacity: 0, y: 14, duration: 0.6 })
                    .from(titleSplit ? titleSplit.lines : '[data-reveal="hero-title"]', {
                        yPercent: 115,
                        opacity: 0,
                        stagger: 0.1,
                    }, '-=0.3')
                    .from('[data-anim="hero-underline"]', {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.6,
                    }, '-=0.45')
                    .from('[data-reveal="hero-text"]', { opacity: 0, y: 20 }, '-=0.6')
                    .from('[data-reveal="hero-cta"] > *', { opacity: 0, y: 18, stagger: 0.08, duration: 0.6 }, '-=0.55')
                    .from('[data-reveal="hero-stat"]', { opacity: 0, y: 18, stagger: 0.08, duration: 0.6 }, '-=0.4')
                    .from('[data-reveal="hero-visual"]', { opacity: 0, scale: 0.94, rotate: 1.5, duration: 1.1 }, 0.15)
                    .from('[data-reveal="hero-float"]', { opacity: 0, x: -24, y: 18, duration: 0.7 }, '-=0.35');

                // Floating stat card keeps breathing after the entrance finishes.
                gsap.to('[data-reveal="hero-float"]', {
                    y: -10,
                    duration: 2.6,
                    ease: 'sine.inOut',
                    repeat: -1,
                    yoyo: true,
                    delay: 1.6,
                });

                // ---- Scroll-driven hero parallax -----------------------------------
                const heroScrub = {
                    trigger: '[data-anim="hero-section"]',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.6,
                };

                gsap.to('[data-reveal="hero-visual"]', { yPercent: -10, ease: 'none', scrollTrigger: heroScrub });
                gsap.to('[data-anim="hero-grid"]', { yPercent: 16, ease: 'none', scrollTrigger: { ...heroScrub } });

                gsap.utils.toArray('[data-anim="glow"]', root).forEach((glow, i) => {
                    gsap.to(glow, {
                        yPercent: i % 2 === 0 ? -30 : 24,
                        xPercent: i % 2 === 0 ? 6 : -8,
                        ease: 'none',
                        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 1 },
                    });
                });

                // ---- Sticky header + scroll progress --------------------------------
                const header = root.querySelector('[data-anim="header"]');

                if (header) {
                    ScrollTrigger.create({
                        start: 'top -80',
                        end: 99999,
                        onToggle: (self) => header.classList.toggle('is-scrolled', self.isActive),
                    });
                }

                gsap.fromTo(
                    '[data-anim="progress"]',
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        ease: 'none',
                        transformOrigin: 'left center',
                        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
                    },
                );

                // ---- Section headings -----------------------------------------------
                gsap.utils.toArray('[data-reveal="split"]', root).forEach((heading) => {
                    const split = splitTarget(heading, 'lines');

                    if (split) splits.push(split);

                    gsap.set(heading, { opacity: 1 });
                    gsap.from(split ? split.lines : heading, {
                        yPercent: 110,
                        opacity: 0,
                        duration: 0.9,
                        ease: EASE,
                        stagger: 0.09,
                        scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
                    });
                });

                // ---- Generic reveals --------------------------------------------------
                batchReveal('[data-reveal="reveal"]', root);
                batchReveal('[data-reveal="card"]', root, { y: 40, stagger: 0.1, duration: 0.9, scale: 0.97 });
                batchReveal('[data-reveal="step"]', root, { y: 20, stagger: 0.12, duration: 0.7 });
                batchReveal('[data-reveal="footer-col"]', root, { y: 18, stagger: 0.08, duration: 0.6 });

                // Module cards get their top rule drawn in as they appear.
                gsap.utils.toArray('[data-anim="rule"]', root).forEach((rule) => {
                    gsap.from(rule, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: EASE,
                        scrollTrigger: { trigger: rule, start: 'top 92%', once: true },
                    });
                });

                // The timeline rail in the automation section draws top to bottom.
                gsap.from('[data-anim="flow-line"]', {
                    scaleY: 0,
                    transformOrigin: 'top center',
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '[data-anim="flow-list"]',
                        start: 'top 80%',
                        end: 'bottom 75%',
                        scrub: 0.5,
                    },
                });

                // Section images drift slightly slower than the page.
                gsap.utils.toArray('[data-anim="parallax-img"]', root).forEach((img) => {
                    gsap.fromTo(
                        img,
                        { yPercent: -5 },
                        {
                            yPercent: 5,
                            ease: 'none',
                            scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
                        },
                    );
                });

                return () => splits.forEach((split) => split.revert());
            },
        );

        ScrollTrigger.refresh();

        return () => media.revert();
    }, []);

    return rootRef;
}

export { useHomeAnimations };
