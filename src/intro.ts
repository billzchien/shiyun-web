/**
 * The home page's arrival, played once when a visit lands on home:
 *
 *   1. the logotype and the clock (ring, hour characters, animal) fade in
 *   2. the ring's progress sweeps round from 子 to now
 *   3. the Preview circle pops in
 *   4. the Get app circle pops in
 *   5. the four links rise, left to right
 *
 * Each step starts before the last one finishes. Everything is hidden before
 * first paint by html.intro (set by the inline script in index.html, which
 * also decides whether to play at all: home only, not under reduced motion).
 * The animations below hold their first frame (fill: backwards), so the
 * class comes off the moment they are all queued, with no gap between.
 */
import type { HourWheel } from './wheel';

/** When each step starts, and how long it runs (ms). */
const T = {
  fadeIn: { at: 0, for: 700 },
  ring: { at: 350, for: 1100 },
  preview: { at: 900, for: 600 },
  getApp: { at: 1080, for: 600 },
  links: { at: 1300, for: 500, step: 90 },
};

const EASE = 'cubic-bezier(0.4, 0, 0, 1)';
/** The CTAs' own press spring (see .cta in style.css): a pop with overshoot. */
const POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

export function playIntro(wheel: HourWheel) {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;

  const fade = (el: Element | null, step: { at: number; for: number }) =>
    el?.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: step.at,
      duration: step.for,
      easing: EASE,
      fill: 'backwards',
    });
  // The circles are placed by their own transform (translate ∓50% on wide
  // screens, other values on phones), so the pop scales INSIDE whatever that
  // transform is right now: each grows from its own centre at any width.
  // Only the first frame is held, so the CSS transform (hover, press) takes
  // over unchanged once the pop ends.
  const pop = (el: HTMLElement | null, step: { at: number; for: number }) => {
    if (!el) return;
    const own = getComputedStyle(el).transform;
    const base = own === 'none' ? '' : own;
    el.animate([{ transform: `${base} scale(0.4)` }, { transform: `${base} scale(1)` }], {
      delay: step.at,
      duration: step.for,
      easing: POP,
      fill: 'backwards',
    });
    fade(el, { at: step.at, for: step.for * 0.6 });
  };

  fade(document.querySelector('.site-header .brand'), T.fadeIn);
  fade(document.getElementById('wheel'), T.fadeIn);
  wheel.growRing(T.ring.at, T.ring.for);
  pop(document.querySelector('.cta.preview'), T.preview);
  pop(document.querySelector('.cta.getapp'), T.getApp);
  // `translate` below is its own property: it stacks on the links' transforms.
  document.querySelectorAll('#links a').forEach((a, i) => {
    a.animate(
      [
        { opacity: 0, translate: '0 16px' },
        { opacity: 1, translate: '0 0' },
      ],
      { delay: T.links.at + i * T.links.step, duration: T.links.for, easing: EASE, fill: 'backwards' },
    );
  });

  root.classList.remove('intro');
}
