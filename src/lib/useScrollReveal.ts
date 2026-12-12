import { useLayoutEffect } from 'react';

const REVEAL = 'reveal';
const REVEALED = 'is-revealed';
const STAGGER_MS = 90;

/**
 * Fades blocks up once as they scroll into view (classes styled in site.css).
 * Blocks already on screen when the page mounts are left alone: the route
 * transition animates those. Skipped for reduced motion and old browsers.
 */
export function useScrollReveal(selectors: string[], key: string | undefined) {
  useLayoutEffect(() => {
    const main = document.querySelector('main');
    if (!main || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const fold = window.innerHeight * 0.92;
    const targets = Array.from(new Set(main.querySelectorAll<HTMLElement>(selectors.join(','))));
    const hidden = targets.filter((el) => el.getBoundingClientRect().top > fold);

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        entering
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
          .forEach((el, i) => {
            el.style.transitionDelay = `${i * STAGGER_MS}ms`;
            el.classList.add(REVEALED);
            observer.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );

    hidden.forEach((el) => {
      el.classList.add(REVEAL);
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      hidden.forEach((el) => {
        el.classList.remove(REVEAL, REVEALED);
        el.style.transitionDelay = '';
      });
    };
    // Selectors are static per page; re-run only when the page (key) changes.
  }, [key]);
}
