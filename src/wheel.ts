/**
 * The hour wheel — the app's HourWheel reduced to its still form: twelve arc
 * segments (no arrows), twelve branch characters, the current hour's animal in
 * the centre, and a live clock where the app shows the tier tag.
 *
 * Geometry mirrors the Figma desktop frame (562 box): ring radius 279.5 with a
 * 3-wide butt-capped stroke (read off the exported ring SVG, not the bbox),
 * each arc centred on its hour; characters ride a 246 radius. Neighbouring
 * arcs sit ARC_GAP apart along the ring, the app's segment gap (4pt in its
 * ElementWheel), rather than the Figma frame's wider 2.5° (about 12).
 * Everything is drawn in that 562 viewBox / percent space so the wheel scales
 * with its container.
 */
import { BRANCHES, BRANCH_ANIMAL, ELEMENT_COLOR, hourElement, shichenOf } from './tables';
import { cityCn } from './cities';

const BOX = 562;
const C = 281;
const RING_R = 279.5;
const STROKE = 3;
/** Space between two neighbouring arcs, measured along the ring. */
const ARC_GAP = 4;
const ARC_SPAN = 30 - (ARC_GAP * 180) / (Math.PI * RING_R); // ≈ 29.18°
const CHAR_R = 246;
/** How soft a clock digit goes as it rolls past the crop: sharp in the slot,
 *  blurred at the edge (scales with the type). */
const BLUR = '0.12em';

/** 午 (index 6) at the top; hours run clockwise. Degrees from 12 o'clock. */
const angleOf = (i: number) => (i - 6) * 30;

function polar(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(rad), y: C - r * Math.cos(rad) };
}

/** The app's hour signs come in light and dark cuts; dark lives in sign/dark/. */
const darkMode = matchMedia('(prefers-color-scheme: dark)');
const signCache = new Map<string, Promise<string>>();
function fetchSign(animal: string): Promise<string> {
  const path = `${darkMode.matches ? 'dark/' : ''}${animal}`;
  let p = signCache.get(path);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}assets/sign/${path}.svg`).then((r) => {
      if (!r.ok) throw new Error(`sign ${animal}: ${r.status}`);
      return r.text();
    });
    // A failed fetch must not poison the cache — the hour rollover retries.
    p.catch(() => signCache.delete(path));
    signCache.set(path, p);
  }
  return p;
}

export class HourWheel {
  /** The muted track: all twelve arcs, always shape-low. */
  private arcs: SVGPathElement[] = [];
  /** The accent layer over the track: hours already passed today are drawn
   *  in full, the rest hidden. Its own layer so the intro can sweep it in
   *  over the track (pathLength 1: a dash of 0–1 is how much is drawn). */
  private lits: SVGPathElement[] = [];
  /** Hours lit by the last update, and the current hour's fill (0–1). */
  private litCount = 0;
  private fillFrac = 0;
  /** The current hour's arc, drawn again on top and filled by how far into
   *  the 时辰 we are (pathLength 1, so the dash is the fraction itself). */
  private fill: SVGPathElement;
  private chars: HTMLElement[] = [];
  private sign: HTMLElement;
  private timeEl: HTMLElement;
  private cityEl: HTMLElement;
  private shownAnimal = '';
  private shownShichen = -1;
  private shownAccent = '';
  /** The animal whose artwork is on screen (vs shownAnimal: the one asked for). */
  private paintedAnimal = '';

  constructor(
    private root: HTMLElement,
    private now: () => Date = () => new Date(),
  ) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${BOX} ${BOX}`);
    svg.classList.add('ring');
    for (let i = 0; i < 12; i++) {
      const deg = angleOf(i);
      const a = polar(RING_R, deg - ARC_SPAN / 2);
      const b = polar(RING_R, deg + ARC_SPAN / 2);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${a.x} ${a.y} A ${RING_R} ${RING_R} 0 0 1 ${b.x} ${b.y}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke-width', String(STROKE));
      path.classList.add('arc');
      svg.appendChild(path);
      this.arcs.push(path);
    }
    for (const base of this.arcs) {
      const lit = base.cloneNode() as SVGPathElement;
      lit.setAttribute('pathLength', '1');
      lit.classList.add('lit');
      svg.appendChild(lit);
      this.lits.push(lit);
    }
    this.fill = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.fill.setAttribute('fill', 'none');
    this.fill.setAttribute('stroke-width', String(STROKE));
    this.fill.setAttribute('pathLength', '1');
    this.fill.classList.add('arc', 'fill');
    svg.appendChild(this.fill);
    root.appendChild(svg);

    this.sign = document.createElement('div');
    this.sign.className = 'sign';
    root.appendChild(this.sign);

    const clock = document.createElement('div');
    clock.className = 'clock';
    this.timeEl = document.createElement('div');
    this.timeEl.className = 'time en';
    this.cityEl = document.createElement('div');
    this.cityEl.className = 'city';
    clock.append(this.timeEl, this.cityEl);
    root.appendChild(clock);

    for (let i = 0; i < 12; i++) {
      const p = polar(CHAR_R, angleOf(i));
      const el = document.createElement('div');
      el.className = 'hchar';
      el.textContent = BRANCHES[i];
      el.style.left = `${(p.x / BOX) * 100}%`;
      el.style.top = `${(p.y / BOX) * 100}%`;
      root.appendChild(el);
      this.chars.push(el);
    }

    // Both languages, one shown by body.lang-* (the links row's language tab).
    const { en, cn } = cityFromTimezone();
    const enEl = document.createElement('span');
    enEl.className = 'en';
    enEl.textContent = en;
    const cnEl = document.createElement('span');
    cnEl.className = 'cn';
    cnEl.textContent = cn;
    this.cityEl.replaceChildren(enEl, cnEl);
    // Appearance flips (the system's auto light/dark at dusk): repaint the
    // sign in the other cut. Clearing shownAnimal makes the next update load it.
    darkMode.addEventListener('change', () => {
      this.shownAnimal = '';
      this.shownShichen = -1;
      this.update(this.now());
    });
    this.update(this.now());
  }

  /**
   * Clock digits: each character sits in its own slot, and a digit that
   * changes swaps in place — the old one scales down and fades out from its
   * centre as the new one scales up and fades in. Only changed digits move; colons never do. The slots
   * are rebuilt only when the text's length changes (9:59 → 10:00).
   */
  private slots: HTMLElement[] = [];
  private shownTime = '';
  private rollTo(text: string) {
    if (text === this.shownTime) return;
    const animate =
      this.shownTime.length === text.length && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.shownTime.length !== text.length) {
      this.timeEl.replaceChildren();
      this.slots = [...text].map((ch) => {
        const slot = document.createElement('span');
        slot.className = ch === ':' ? 'colon' : 'digit';
        const face = document.createElement('span');
        face.className = 'face';
        face.textContent = ch;
        slot.appendChild(face);
        this.timeEl.appendChild(slot);
        return slot;
      });
    }
    this.timeEl.setAttribute('aria-label', text);
    [...text].forEach((ch, i) => {
      const slot = this.slots[i];
      const cur = slot.lastElementChild as HTMLElement;
      if (cur.textContent === ch) return;
      if (!animate) {
        cur.textContent = ch;
        return;
      }
      // A roll still running from the last tick is finished at once.
      while (slot.children.length > 1) slot.firstElementChild!.remove();
      const next = document.createElement('span');
      next.className = 'face next';
      next.textContent = ch;
      slot.appendChild(next);
      // Both faces scale about their own centre: the old one shrinks and
      // fades out as the new one grows into place and fades in.
      const timing = { duration: 450, easing: 'cubic-bezier(0.4, 0, 0, 1)' };
      cur.animate(
        [
          { transform: 'scale(1)', opacity: 1, filter: 'blur(0)' },
          { transform: 'scale(0.5)', opacity: 0, filter: `blur(${BLUR})` },
        ],
        timing,
      ).onfinish =
        () => cur.remove();
      next.animate(
        [
          { transform: 'scale(0.5)', opacity: 0, filter: `blur(${BLUR})` },
          { transform: 'scale(1)', opacity: 1, filter: 'blur(0)' },
        ],
        timing,
      ).onfinish =
        () => next.classList.remove('next');
    });
    this.shownTime = text;
  }

  /**
   * The intro's sweep: the accent draws itself around the ring from 子, through
   * every hour already passed, and into the current hour's fill — one motion
   * easing out over `duration`, each arc taking its share of the curve. The
   * hour highlight rides the leading edge: each character lights as the sweep
   * enters its arc, and it settles on the current hour.
   */
  growRing(delay: number, duration: number) {
    const units = this.litCount + this.fillFrac;
    if (units <= 0) return;
    // Ease-out cubic over the whole sweep: progress p is reached at time
    // t = 1 - (1 - p)^(1/3), so each arc starts and ends where the curve says.
    const at = (u: number) => delay + duration * (1 - Math.cbrt(1 - u / units));
    const draw = (el: SVGPathElement, u0: number, u1: number, to: number) =>
      el.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: `${to} 1` }], {
        delay: at(u0),
        duration: at(u1) - at(u0),
        fill: 'backwards',
      });
    for (let i = 0; i < this.litCount; i++) draw(this.lits[i], i, i + 1, 1);
    if (this.fillFrac > 0) draw(this.fill, this.litCount, units, this.fillFrac);

    const mark = (k: number) => this.chars.forEach((el, i) => el.classList.toggle('active', i === k));
    const current = this.litCount;
    this.root.classList.add('sweeping'); // quick highlight handoffs (style.css)
    mark(0);
    for (let i = 1; i <= current; i++) {
      // Only if the hour hasn't turned meanwhile (update() owns it after).
      window.setTimeout(() => this.shownShichen === current && mark(i), at(i));
    }
    window.setTimeout(() => this.root.classList.remove('sweeping'), at(units) + 200);
  }

  /**
   * Puts new artwork in the centre. A NEW animal is a handoff, like the
   * Preview/Get app peeks: the old one scales down, blurs and fades out in the
   * first half of the window, the new one scales up, sharpens and fades in
   * over the second.
   * The same animal in its other cut (light/dark flip) just crossfades. The
   * first paint, and reduced motion, swap in place.
   */
  private showSign(svgText: string, animal: string) {
    const art = document.createElement('div');
    art.className = 'sign-art';
    art.innerHTML = svgText;
    const old = [...this.sign.children] as HTMLElement[];
    const first = this.paintedAnimal === '';
    const swap = animal !== this.paintedAnimal;
    this.paintedAnimal = animal;
    this.sign.appendChild(art);
    if (first || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      old.forEach((o) => o.remove());
      // The artwork loads after the wheel: let it arrive softly, not pop.
      if (first) art.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
      return;
    }
    const HALF = 300;
    const small = swap ? 'scale(0.9)' : 'scale(1)';
    // A new animal also blurs out and comes into focus; a light/dark cut
    // swap stays a plain crossfade. The blur runs ahead of the fade (opacity
    // holds at 0.6 halfway), so the softening reads before the art is gone.
    const soft = swap ? 'blur(24px)' : 'blur(0)';
    const half = swap ? 'blur(14px)' : 'blur(0)';
    const mid = swap ? 'scale(0.95)' : 'scale(1)';
    old.forEach((o) => {
      o.getAnimations().forEach((a) => a.cancel());
      o.animate(
        [
          { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
          { opacity: 0.6, transform: mid, filter: half, offset: 0.5 },
          { opacity: 0, transform: small, filter: soft },
        ],
        { duration: HALF, easing: 'ease-in', fill: 'forwards' },
      ).onfinish = () => o.remove();
    });
    art.animate(
      [
        { opacity: 0, transform: small, filter: soft },
        { opacity: 0.6, transform: mid, filter: half, offset: 0.5 },
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
      ],
      { duration: HALF, delay: swap ? HALF : 0, easing: 'ease-out', fill: 'backwards' },
    );
  }

  /** Re-reads the clock; re-paints the ring/animal only when the 时辰 turns. */
  update(now: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    this.rollTo(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);

    // How far into the current 时辰 (two hours from an odd hour), to the second.
    const secs = ((now.getHours() + 1) % 24) * 3600 + now.getMinutes() * 60 + now.getSeconds();
    this.fillFrac = (secs % 7200) / 7200;
    this.fill.style.strokeDasharray = `${this.fillFrac} 1`;

    // Keyed on hour AND color (子时 straddles midnight, where the day stem —
    // and with it the element — turns over while the 时辰 does not) AND the
    // animal, so a failed artwork fetch keeps retrying on later ticks.
    const shichen = shichenOf(now);
    const element = hourElement(now, shichen);
    const accent = ELEMENT_COLOR[element];
    const animal = BRANCH_ANIMAL[shichen];
    if (shichen === this.shownShichen && accent === this.shownAccent && animal === this.shownAnimal)
      return;
    this.shownShichen = shichen;
    this.shownAccent = accent;

    document.documentElement.style.setProperty('--accent', accent);

    // Color tells time, as on the app's live Hour tab: arcs from 子 up to the
    // hour before wear the accent, the hours ahead stay muted, and the current
    // hour's arc fills like a progress bar (the overlay above).
    this.litCount = shichen;
    this.lits.forEach((arc, i) => (arc.style.visibility = i < shichen ? '' : 'hidden'));
    this.fill.setAttribute('d', this.arcs[shichen].getAttribute('d')!);
    this.chars.forEach((el, i) => el.classList.toggle('active', i === shichen));

    if (animal !== this.shownAnimal) {
      this.shownAnimal = animal;
      fetchSign(animal)
        .then((svgText) => {
          if (this.shownAnimal === animal) this.showSign(svgText, animal);
        })
        .catch(() => {
          // Couldn't load: forget we tried, so the next tick retries.
          if (this.shownAnimal === animal) this.shownAnimal = '';
        });
    }
  }
}

/**
 * The clock's place label: the representative city of the visitor's timezone
 * (America/New_York → "New York" / 纽约). Read locally — nothing leaves the
 * device. Chinese comes from a short-name table (cities.ts).
 */
function cityFromTimezone(): { en: string; cn: string } {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  const key = tz.split('/').pop() ?? '';
  return { en: key.replace(/_/g, ' ') || 'Local time', cn: cityCn(key) };
}
