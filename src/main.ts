/**
 * Boot + the home ⇄ doc choreography.
 *
 * The Links row is ONE element with two slots: footer (home) and subnav (doc).
 * Entering a doc page runs the app's phased handoff: the wheel, CTAs and
 * logotype clear first (fade, 300ms), then the row rides up to snap under the
 * header (travel, 400ms expressive) with the page content sliding up on the
 * same clock, and the subnav chrome (hairline + caret) resolves last.
 */
import './style.css';
import { HourWheel } from './wheel';
import { playIntro } from './intro';
import { initPreview } from './preview';
import { initGetApp } from './getapp';
import { initCylinder } from './cylinder';
import { aboutSections, almanacCaption, creditLinks, learnIntro, learnSections, navLabels, privacyCn, privacyEn, privacyUpdated, privacyUpdatedCn, supportFaq, taijiCaption, type AboutBlock, type LearnBlock } from './content';
import { curled, elementsGraph } from './learn';
import { initStems, stemsFigure } from './stems';
import { initZodiac, zodiacFigure } from './zodiac';
import { clashFigure, hoursFigure, initHours } from './hours';
import { calendarFigure, mountCalendar } from './calendar';
import { initMix, mixFigure } from './mix';
import { elemixFigure, initElemix } from './elemix';
import { initSeasons, seasonsFigure } from './seasons';
import { dayMasterFigure, fourPillarsFigure, initPillars } from './pillars';
import { mountTerms, termsFigure } from './terms';
import { noWidow } from './typeset';

type Route = 'home' | 'about' | 'learn' | 'support' | 'privacy';

const TRAVEL = 400;
const FADE = 300;
/** The page's ride up from home (--arrive in style.css). */
const ARRIVE = 650;

const body = document.body;
const links = document.getElementById('links')!;
const doc = document.getElementById('doc')!;
const docBody = document.getElementById('docBody')!;
const caret = document.getElementById('caret')!;
const subnavRule = document.getElementById('subnavRule')!;

/** The app is offered as a web app and a TestFlight beta (see getapp.ts), so
 *  the entries are up: the header pill, the QR flow, the preview overlay's
 *  pill, and the home CTA as 下载 Get app. Flip to false to fold them all away
 *  behind an inert 即将上架 Soon (see body.app-soon in style.css). */
const APP_LIVE = true;

const wheelEl = document.getElementById('wheel')!;
// Dev only: /?at=22:59:50 starts the home clock at that time (today) and
// lets it run on from there — for watching an hour turn over, its color fade
// and animal handoff, without waiting for it.
const clockOffset = (() => {
  const at = import.meta.env.DEV && new URLSearchParams(location.search).get('at');
  const m = at && /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(at);
  if (!m) return 0;
  const t = new Date();
  t.setHours(Number(m[1]), Number(m[2]), Number(m[3] ?? 0), 0);
  return t.getTime() - Date.now();
})();
const clock = () => new Date(Date.now() + clockOffset);
const wheel = new HourWheel(wheelEl, clock);
setInterval(() => wheel.update(clock()), 1000);
// Color tokens fade on change (style.css) — but only once the first frame is
// up, so the page doesn't fade in from the default palette.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('tokens-live')));

const getAppCta = document.querySelector<HTMLElement>('.cta.getapp')!;
let openGetApp = () => {};
if (APP_LIVE) {
  openGetApp = initGetApp(getAppCta, wheelEl).open;
} else {
  body.classList.add('app-soon');
  getAppCta.innerHTML = '<span class="cn">即将上架</span><span class="en">Soon</span>';
  getAppCta.setAttribute('aria-disabled', 'true');
}
initPreview(document.querySelector<HTMLElement>('.cta.preview')!, wheelEl, openGetApp);

// The doc pages' header pill: come home, then raise the QR.
const getAppPill = document.getElementById('getAppPill')!;

getAppPill.addEventListener('click', (e) => {
  e.preventDefault();
  if (current !== 'home') navigate('home', true);
  openGetApp();
});

// ─── Doc content ─────────────────────────────────────────────────────────────

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// The contact email is the one island of selectable text on the site.
const set = (s: string) =>
  esc(noWidow(s)).replace(
    /hello@myshiyun\.com/g,
    '<span class="selectable">hello@myshiyun.com</span>'
  );
const paras = (list: string[]) => list.map((p) => `<p>${set(p)}</p>`).join('');
const bullets = (list: string[]) => `<ul>${list.map((b) => `<li>${set(b)}</li>`).join('')}</ul>`;

/** About/Support blocks: an optional small display title (the Learn 小标题
 *  voice) above the body, [Name] becomes a link. */
const aboutBlock = (b: AboutBlock, lang: 'en' | 'cn' = 'en') => {
  if (b.fig === 'almanac')
    return `
    <figure class="doc-figure">
      ${curled(
        `<img src="${import.meta.env.BASE_URL}assets/about/almanac.jpg" alt="${esc(almanacCaption[lang])}" draggable="false" />`,
        '1400/1000' // the photo's own frame, uncropped
      )}
      <figcaption>${esc(almanacCaption[lang])}</figcaption>
    </figure>`;
  if (b.photo)
    return `
    <figure class="doc-figure doc-photo">
      ${curled(
        `<img src="${import.meta.env.BASE_URL}assets/about/${b.photo}" alt="${esc(b.alt ?? '')}" draggable="false" />`,
        b.ratio ?? 'auto' // the photo's own shape: shown whole, not cropped
      )}
    </figure>`;
  const body = set(b.text ?? '').replace(/\[([^\]]+)\]/g, (_, name: string) => {
    return `<a class="doc-link" href="${creditLinks[name] ?? '#'}" target="_blank" rel="noopener">${name}</a>`;
  });
  return `${b.head ? `<p class="learn-sub">${set(b.head)}</p>` : ''}<p>${body}</p>`;
};

/** An intro section's first paragraph takes Learn's big-sentence voice. */
const aboutColumn = (list: AboutBlock[], lang: 'en' | 'cn', intro?: true) =>
  list
    .map((b, i) =>
      intro && i === 0 && b.text && !b.head
        ? `<p class="learn-sentence">${set(b.text)}</p>`
        : aboutBlock(b, lang)
    )
    .join('');

const ABOUT_HTML = aboutSections
  .map(
    (s) => `
    <section class="doc-section${s.intro ? ' learn' : ''}" id="${s.id}">${
      s.intro
        ? ''
        : `
      <header class="doc-title">
        <span class="cn">${esc(s.titleCn)}</span>
        <span class="en">${esc(s.titleEn)}</span>
      </header>`
    }
      <div class="doc-en en">${aboutColumn(s.en, 'en', s.intro)}</div>
      <div class="doc-cn">${aboutColumn(s.cn, 'cn', s.intro)}</div>
    </section>`
  )
  .join('');

/** Support: the one place the email is a live mailto, not just selectable. */
const SUPPORT_HTML = `
    <header class="doc-title">
      <span class="cn">常见问题</span>
      <span class="en">Frequently Asked Questions</span>
    </header>
    <div class="doc-en en">${supportFaq.en.map((b) => aboutBlock(b, 'en')).join('')}</div>
    <div class="doc-cn">${supportFaq.cn.map((b) => aboutBlock(b, 'cn')).join('')}</div>`.replace(
  /<span class="selectable">hello@myshiyun\.com<\/span>/g,
  '<a class="doc-link selectable" href="mailto:hello@myshiyun.com">hello@myshiyun.com</a>'
);

// ─── Learn ───────────────────────────────────────────────────────────────────

const TAIJI_ALT = { en: 'Three Star Gods presenting a taiji diagram, Qing dynasty embroidery', cn: '三星太极献寿图刺绣局部' };

/**
 * The graph is drawn at true size for the column it lands in, so Learn's
 * markup is built per breakpoint rather than once. The switch is the COLUMN,
 * not the phone breakpoint: the body measures min(640,vw) − 40, so the full
 * 600 only exists from 640 up.
 */
const wideGraph = window.matchMedia('(min-width: 640px)');

function learnBlock(b: LearnBlock, lang: 'en' | 'cn'): string {
  if (b.fig === 'taiji')
    return `
    <figure class="doc-figure">
      ${curled(
        `<img src="${import.meta.env.BASE_URL}assets/learn/taiji.jpg" alt="${esc(TAIJI_ALT[lang])}" draggable="false" />`,
        '1200/675'
      )}
      <figcaption>${esc(taijiCaption[lang])}</figcaption>
    </figure>`;
  if (b.fig === 'elements') return elementsGraph(lang, !wideGraph.matches);
  if (b.fig === 'stems') return stemsFigure(lang);
  if (b.fig === 'lucky') return stemsFigure(lang, true);
  if (b.fig === 'zodiac') return zodiacFigure(lang);
  if (b.fig === 'hours') return hoursFigure(lang);
  if (b.fig === 'clash') return clashFigure(lang);
  if (b.fig === 'calendar') return calendarFigure(lang);
  if (b.fig === 'mix') return mixFigure(lang);
  if (b.fig === 'elemix') return elemixFigure(lang);
  if (b.fig === 'seasons') return seasonsFigure(lang);
  if (b.fig === 'pillars') return fourPillarsFigure(lang);
  if (b.fig === 'daymaster') return dayMasterFigure(lang);
  if (b.fig === 'terms') return termsFigure(lang);
  if (b.sub !== undefined) return `<p class="learn-sub">${esc(b.sub)}</p>`;
  return `<p>${learnP(b.p!)}</p>`;
}

/**
 * Learn's paragraphs carry references — the classics, the finds, the
 * compendium — written inline as `[text](https://…)`. They are turned into
 * links AFTER escaping and typesetting: the URL has no spaces for the widow
 * rule to bind on, and escaping leaves the brackets alone.
 */
const learnP = (p: string) =>
  set(p)
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a class="doc-link" href="$2" target="_blank" rel="noopener">$1</a>'
    )
    .replace(/\n/g, '<br />');

const learnHtml = () => `
    <section class="doc-section learn">
      <div class="doc-en en">
        <p class="learn-sentence">${set(learnIntro.sentenceEn)}</p>
        ${learnIntro.en.map((p) => `<p>${set(p)}</p>`).join('')}
      </div>
      <div class="doc-cn">
        <p class="learn-sentence">${set(learnIntro.sentenceCn).replace(/\n/g, '<br />')}</p>
        ${learnIntro.cn.map((p) => `<p>${set(p)}</p>`).join('')}
      </div>
    </section>
    ${learnSections
      .map(
        (s) => `
    <section class="doc-section learn" id="${s.id}">
      <header class="doc-title">
        <span class="cn">${esc(s.titleCn)}</span>
        <span class="en">${esc(s.titleEn)}</span>
      </header>
      <div class="doc-en en">${s.en.map((b) => learnBlock(b, 'en')).join('')}</div>
      <div class="doc-cn">${s.cn.map((b) => learnBlock(b, 'cn')).join('')}</div>
    </section>`
      )
      .join('')}`;

const DOC_HTML: Record<Exclude<Route, 'home'>, string> = {
  privacy: `
    <header class="doc-title">
      <span class="cn">隐私承诺</span>
      <span class="en">Privacy Policy</span>
    </header>
    <div class="doc-en en">
      ${paras(privacyEn.paras1)}${bullets(privacyEn.bullets)}${paras(privacyEn.paras2)}
    </div>
    <div class="doc-cn">
      ${paras(privacyCn.paras1)}${bullets(privacyCn.bullets)}${paras(privacyCn.paras2)}
    </div>
    <p class="doc-updated en">${set(privacyUpdated)}</p>
    <p class="doc-updated cn">${set(privacyUpdatedCn)}</p>`,
  about: ABOUT_HTML,
  support: SUPPORT_HTML,
  learn: '', // built per breakpoint — see docHtml()
};

/** Every render goes through here so Learn always gets the current layout. */
const docHtml = (route: Exclude<Route, 'home'>) =>
  route === 'learn' ? learnHtml() : DOC_HTML[route];

/** The one place the doc body is written, so figures that need a DOM pass
 *  after the markup lands (see calendar.ts) always get one. */
function writeDoc(route: Exclude<Route, 'home'>) {
  docBody.innerHTML = docHtml(route);
  mountCalendar(docBody);
  mountTerms(docBody);
}

const TITLES: Record<Route, string> = {
  home: '时运 Shiyun',
  about: '时运 · About',
  learn: '时运 · Learn',
  support: '时运 · FAQ',
  privacy: '时运 · Privacy',
};

// ─── Language ────────────────────────────────────────────────────────────────
// Doc pages read in ONE language; the links row's last tab toggles it. First visit
// follows the browser, after that the choice sticks. Home stays bilingual.

type Lang = 'en' | 'cn';
const LANG_KEY = 'shiyun-lang';

let lang: Lang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'cn') return saved;
  } catch {}
  return /^zh/i.test(navigator.language) ? 'cn' : 'en';
})();

const langTab = document.getElementById('langTab')!;

/** Everything the language touches outside the doc body: the body class the
 *  CSS hides columns by, the nav labels, the section rail, the toggle glyph. */
function applyLang() {
  body.classList.toggle('lang-en', lang === 'en');
  body.classList.toggle('lang-cn', lang === 'cn');
  links.querySelectorAll('a[data-route]').forEach((a) => {
    const label = navLabels[lang][a.getAttribute('data-route')!];
    // English LEARN is set a letter at a time, so home can make it hop (see
    // .hop in style.css). Chinese keeps its two characters whole.
    if (lang === 'en' && a.getAttribute('data-route') === 'learn') {
      a.innerHTML = [...label].map((ch, i) => `<span class="hop" style="--i:${i}">${ch}</span>`).join('');
      a.setAttribute('aria-label', label);
    } else {
      a.textContent = label;
      a.removeAttribute('aria-label');
    }
  });
  // The tab names the OTHER language, in that language's own face.
  langTab.textContent = lang === 'en' ? '中文' : 'English';
  langTab.classList.toggle('en', lang === 'cn');
  langTab.setAttribute('lang', lang === 'en' ? 'zh-Hans' : 'en');
  langTab.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
  buildSectionNav();
  placeCaret(current);
}

/**
 * Everything the language changes blurs out, flips, and blurs back in on one
 * beat: the page, the four nav labels, the section rail and the toggle's
 * glyph (not its circle). Each target is a stable node — applyLang rewrites
 * their contents, never the nodes — so one animation spans the swap.
 */
const SWAP_BLUR = 'blur(8px)';
function setLang(next: Lang) {
  if (next === lang) return;
  lang = next;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {}
  const g = ++gen;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hidden = { opacity: 0, filter: calm ? 'none' : SWAP_BLUR };
  const shown = { opacity: 1, filter: 'none' };
  const targets: Element[] = [docBody, sectionNavInner, langTab, ...links.querySelectorAll('a[data-route]'), ...document.querySelectorAll('.home .cta > span'), ...document.querySelectorAll('.clock .city > span')];
  const outs = targets.map((el) =>
    el.animate([shown, hidden], { duration: FADE, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }),
  );
  outs[0].finished.then(() => {
    // The language flips either way; only the return waits on an
    // uninterrupted swap (a route change mid-swap renders its own page).
    applyLang();
    cylinder.measure();
    spySections();
    for (const a of outs) a.cancel();
    if (g !== gen) return;
    for (const el of targets) {
      el.animate([hidden, shown], { duration: FADE, easing: 'cubic-bezier(0, 0, 0.2, 1)', fill: 'backwards' });
    }
  }, () => {});
}

// Action links have no href (no status-bar URL on hover), so Enter and Space
// press them the way a link or button would.
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if ((e.key === 'Enter' || e.key === ' ') && t.matches?.("a[role='button']:not([href])")) {
    e.preventDefault();
    t.click();
  }
});
langTab.addEventListener('click', (e) => {
  e.preventDefault();
  setLang(lang === 'en' ? 'cn' : 'en');
});

/** The header circles (and the logo link) only exist for the keyboard and
 *  screen readers while they are on screen (body.veiled, the doc pages); on
 *  home they stay out of the tab order. */
function syncHeaderFocus() {
  const shown = body.classList.contains('veiled');
  // Home's logotype is not a link (nowhere to go): out of the tab order there.
  const brand = document.getElementById('brandHome')!;
  if (shown) brand.removeAttribute('tabindex');
  else brand.setAttribute('tabindex', '-1');
  // And the reverse: home's two circles are hidden under a page, so they
  // leave the tab order (a ring on them would be invisible).
  for (const el of document.querySelectorAll<HTMLElement>('.home .cta')) {
    if (shown) {
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('tabindex', '-1');
    } else {
      el.removeAttribute('aria-hidden');
      el.removeAttribute('tabindex');
    }
  }
  for (const el of [getAppPill]) {
    if (shown) {
      el.removeAttribute('aria-hidden');
      el.removeAttribute('tabindex');
    } else {
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('tabindex', '-1');
    }
  }
}
new MutationObserver(syncHeaderFocus).observe(body, { attributes: true, attributeFilter: ['class'] });
syncHeaderFocus();

// ─── Routing ─────────────────────────────────────────────────────────────────

let current: Route = 'home';

/** Bumped on every route change: a timeout from an interrupted transition
 *  (fast clicks) must not fire its stale state over the new one. */
let gen = 0;

function routeFromLocation(): Route {
  const seg = location.pathname.replace(/\/+$/, '').split('/').pop() ?? '';
  return seg === 'about' || seg === 'learn' || seg === 'support' || seg === 'privacy'
    ? seg
    : 'home';
}

/** The selected link holds weight 500, same voice as its hover. */
function markActive(route: Route) {
  links.querySelectorAll('a').forEach((a) =>
    a.classList.toggle('active', a.getAttribute('data-route') === route)
  );
}

function placeCaret(route: Route) {
  if (route === 'home') return;
  const link = links.querySelector<HTMLElement>(`[data-route="${route}"]`);
  if (!link) return;
  // From layout, not the link's on-screen box: on phones the links are mid-
  // slide (spreading out) when this runs, and the caret belongs at the end.
  const row = links.getBoundingClientRect();
  caret.style.left = `${row.left + link.offsetLeft + link.offsetWidth / 2 - 4}px`;
}

/**
 * Arriving from home, the caret sits out the ride (hidden) and enters once
 * everything has landed: it RISES out of the hairline, cropped at the line —
 * its tip first. Snapped to its link first, with no sideways slide.
 */
function riseCaret(g: number) {
  caret.classList.add('waiting');
  window.setTimeout(() => {
    caret.classList.remove('waiting');
    if (g !== gen) return;
    caret.style.transition = 'none';
    placeCaret(current);
    caret.getBoundingClientRect();
    caret.style.transition = '';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // In step: as it rises d px, its bottom d px are clipped, so all that
    // shows is what has cleared the line.
    caret.animate(
      [
        { translate: '0 4px', clipPath: 'inset(0 0 4px 0)' },
        { translate: '0 0', clipPath: 'inset(0 0 0 0)' },
      ],
      { duration: FADE, easing: 'cubic-bezier(0, 0, 0.2, 1)' },
    );
  }, ARRIVE);
}

/** FLIP the links row between its two slots, measured off the first link. */
/** The subnav chrome that rides with the links row but has no second slot. */
const riders = [subnavRule]; // the caret is the rule's child and rides along

function flipLinks() {
  const before = links.firstElementChild!.getBoundingClientRect().top;
  // Each link's own x too: on phones the four sit grouped on home and spread
  // across the doc header, so they slide apart (or together) as the row rides.
  const items = [...links.querySelectorAll<HTMLElement>('a')];
  const xs = items.map((a) => a.getBoundingClientRect().left);
  const entering = body.classList.contains('at-home');
  /**
   * The row's slot rules transition its padding and top on their own (for the
   * condense). Left on through the toggle, the measurement below caught the
   * padding mid-transition, and adding `traveling` then cancelled it — the row
   * SNAPPED by the difference (21px on desktop) before riding. Off while it
   * is measured, so the offset matches what is drawn.
   */
  links.classList.add('flipping');
  body.classList.toggle('at-doc');
  body.classList.toggle('at-home');
  const after = links.firstElementChild!.getBoundingClientRect().top;
  const shift = before - after;
  items.forEach((a, i) => {
    const dx = xs[i] - a.getBoundingClientRect().left;
    a.style.transform = dx ? `translateX(${dx}px)` : '';
  });

  links.style.transform = `translateY(${shift}px)`;
  /**
   * The hairline and caret hold ONE layout spot in both slots, so they can't
   * FLIP like the row: entering, they start a row's travel below and ride up;
   * leaving, they start in place and ride down. Either way they move with the
   * links — fading them where they stand read as a separate, later event.
   */
  if (entering) for (const el of riders) el.style.transform = `translateY(${shift}px)`;
  links.getBoundingClientRect(); // commit the offset before transitioning off it
  links.classList.remove('flipping');

  for (const el of [links, ...riders]) el.classList.add('traveling');
  if (!entering) for (const el of riders) el.classList.add('leaving');
  links.style.transform = '';
  for (const a of items) a.style.transform = '';
  for (const el of riders) {
    if (entering) {
      el.style.transform = '';
      continue;
    }
    /**
     * Leaving, each rider is pushed clear of the viewport rather than the
     * row's distance: the row's travel left the hairline a few pixels short
     * of the bottom edge, where it stopped, waited out the rest of the
     * gesture and then blinked away — the caret's triangle most of all.
     * Measured live, so a chrome-away offset is already accounted for.
     */
    const r = el.getBoundingClientRect();
    el.style.transform = `translateY(${window.innerHeight - r.top + 8}px)`;
  }

  /**
   * Only the row's OWN transform ends the travel. transitionend bubbles, and
   * the links' anchors run a 200ms font-weight transition as the active page
   * changes — that child event used to land here first, strip `traveling`
   * mid-flight and SNAP the row to its slot at ~190ms while the hairline was
   * still riding: the two came apart, which is the doubling you could see.
   */
  const done = (e: TransitionEvent) => {
    if (e.target !== links || e.propertyName !== 'transform') return;
    links.removeEventListener('transitionend', done);
    links.classList.remove('traveling');
    // Leaving, the riders are cleared with the chrome itself (see exitDoc)
    // — resetting them here would flash the line back into place.
    if (entering) for (const el of riders) el.classList.remove('traveling');
  };
  links.addEventListener('transitionend', done);
}

function enterDoc(route: Exclude<Route, 'home'>) {
  const g = ++gen;
  writeDoc(route);
  docBody.style.opacity = '1';
  // A relay with no gap: the wheel and circles rise and clear while the row
  // and page start up slowly beneath them (--arrive-ease), so the incoming
  // page never crosses the outgoing clock.
  body.classList.add('veiled');
  // The hairline belongs TO the row: it resolves on its clock, not after it
  // (the caret is the one exception — see riseCaret). Set BEFORE the
  // flip: chrome-in carries the arrival curve, and the first layout read
  // below (placeCaret) starts the transitions with whatever is set by then.
  body.classList.remove('chrome-exit');
  body.classList.add('chrome-in');
  window.scrollTo(0, 0);
  doc.hidden = false;
  flipLinks();
  doc.style.transform = `translateY(${window.innerHeight}px)`;
  doc.getBoundingClientRect();
  doc.classList.add('traveling');
  doc.style.transform = '';
  placeCaret(route);
  riseCaret(g);
  window.setTimeout(() => {
    if (g !== gen) return;
    doc.classList.remove('traveling');
  }, ARRIVE);
}

function exitDoc() {
  const g = ++gen;
  // The band goes at once (it would mask the home stage); the hairline and
  // caret hold their ink through the ride down.
  body.classList.remove('chrome-in');
  body.classList.add('chrome-exit');
  flipLinks();
  doc.classList.add('traveling');
  // Clear the scrolled height too: one viewport of travel from deep in a page
  // only brings EARLIER content through the frame, over the arriving wheel.
  doc.style.transform = `translateY(${window.scrollY + window.innerHeight}px)`;
  // The wheel starts its descent early enough to arrive just as the row
  // lands — continuous both ways, no pause.
  window.setTimeout(() => {
    if (g === gen) body.classList.remove('veiled');
  }, FADE / 2);
  window.setTimeout(() => {
    if (g !== gen) return;
    doc.classList.remove('traveling');
    doc.style.transform = '';
    doc.hidden = true;
    docBody.style.opacity = '1'; // an interrupted swap may have left it at 0
    // The riders lose their ink here, but KEEP the offset that carried them
    // off the page: snapping them home in the same breath would play that
    // fade in full view. The next entry assigns their offset outright, and
    // applyInstant clears it for deep links.
    body.classList.remove('chrome-exit');
    for (const el of riders) el.classList.remove('traveling', 'leaving');
  }, TRAVEL);
}

/** Doc → doc: the caret rides over (like the app's 中文/EN tabs), content swaps. */
function swapDoc(route: Exclude<Route, 'home'>) {
  const g = ++gen;
  placeCaret(route);
  docBody.style.opacity = '0';
  // Wait out the WHOLE fade before swapping: cut it short and the old text is
  // still half there when the new markup lands. Then curl the fresh column
  // while it is invisible, so it is never seen flat.
  window.setTimeout(() => {
    if (g !== gen) return;
    writeDoc(route);
    window.scrollTo(0, 0);
    cylinder.measure();
    if (RAILS[route]) showSectionNav();
    docBody.style.opacity = '1';
  }, FADE);
}

/**
 * The hop on LEARN is an invitation, and once it has been taken up it stops:
 * a visitor who has opened Learn has learned. Remembered across visits.
 */
const LEARNED_KEY = 'shiyun.learned';
function markLearned() {
  if (body.classList.contains('learned')) return;
  body.classList.add('learned');
  try {
    localStorage.setItem(LEARNED_KEY, '1');
  } catch {
    /* private mode: the hop simply returns next visit */
  }
}
try {
  if (localStorage.getItem(LEARNED_KEY)) body.classList.add('learned');
} catch {
  /* no storage: the hop plays */
}

function navigate(route: Route, push: boolean) {
  if (route === 'learn') markLearned();
  if (route === current) return;
  const swapping = current !== 'home' && route !== 'home';
  if (current === 'home') enterDoc(route as Exclude<Route, 'home'>);
  else if (route === 'home') exitDoc();
  else swapDoc(route as Exclude<Route, 'home'>);
  markActive(route);
  current = route;
  syncSectionNav(route, swapping);
  document.title = TITLES[route];
  if (push) history.pushState(null, '', route === 'home' ? './' : `./${route}`);
}

/** Deep links and back/forward while veiled: settle the state without motion. */
function applyInstant(route: Route) {
  gen++;
  caret.classList.remove('waiting');
  for (const el of riders) {
    el.classList.remove('traveling', 'leaving');
    el.style.transform = '';
  }
  docBody.style.opacity = '1';
  body.classList.add('no-anim');
  body.classList.toggle('at-home', route === 'home');
  body.classList.toggle('at-doc', route !== 'home');
  body.classList.toggle('veiled', route !== 'home');
  body.classList.toggle('chrome-in', route !== 'home');
  body.classList.remove('chrome-exit');
  doc.hidden = route === 'home';
  if (route !== 'home') {
    writeDoc(route);
    placeCaret(route);
  }
  markActive(route);
  current = route;
  syncSectionNav(route);
  document.title = TITLES[route];
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove('no-anim')));
}

// ─── About's section nav: rail / sticky bar, scrollspy, chrome hide ─────────

const sectionNav = document.getElementById('sectionNav')!;
const sectionVeil = document.getElementById('sectionVeil')!;
const sectionNavInner = sectionNav.querySelector('.section-nav-inner')!;

/** The routes that carry a section rail, and what it lists. */
const RAILS: Partial<Record<Route, { id: string; nav: string; navCn: string }[]>> = {
  about: aboutSections,
  learn: learnSections,
};

function buildSectionNav() {
  sectionNavInner.innerHTML = (RAILS[current] ?? [])
    .map((s) => `<a href="#${s.id}" data-section="${s.id}">${esc(lang === 'cn' ? s.navCn : s.nav)}</a>`)
    .join('');
  // Fresh labels: forget where the bar was and let the next spy place it.
  lastActive = '';
  sectionNav.scrollLeft = 0;
}

sectionNavInner.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a[data-section]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.getAttribute('data-section')!)?.scrollIntoView({ behavior: 'smooth' });
});

/** The section whose start has passed the sticky line owns the bold. */
function spySections() {
  const list = RAILS[current];
  if (!list) return;
  const line = window.scrollY + 275; // where a jumped-to title comes to rest
  let active = list[0].id;
  for (const s of list) {
    const el = document.getElementById(s.id);
    if (el && el.offsetTop <= line) active = s.id;
  }
  // At the very bottom the LAST title can never reach the line — but the
  // whole closing section is on screen, so it owns the bold.
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    active = list[list.length - 1].id;
  }
  sectionNavInner.querySelectorAll('a').forEach((a) =>
    a.classList.toggle('active', a.getAttribute('data-section') === active)
  );
  if (active !== lastActive) {
    lastActive = active;
    centreLabel(active, true);
  }
}

/**
 * Phone and tablet read the rail as a scrolling bar wider than the screen.
 * Once the bold label has travelled past the middle, the bar carries it back
 * there — clamped at both ends, so the opening labels stay put on the left
 * and the closing ones are free to sit right of centre.
 */
let lastActive = '';
function centreLabel(id: string, smooth: boolean) {
  if (!window.matchMedia('(max-width: 1199px)').matches) return; // desktop rail
  const a = sectionNavInner.querySelector<HTMLElement>(`[data-section="${id}"]`);
  if (!a) return;
  const max = sectionNav.scrollWidth - sectionNav.clientWidth;
  if (max <= 0) return;
  const want = a.offsetLeft + a.offsetWidth / 2 - sectionNav.clientWidth / 2;
  const next = Math.max(0, Math.min(max, want));
  if (Math.abs(next - sectionNav.scrollLeft) < 1) return;
  sectionNav.scrollTo({ left: next, behavior: smooth ? 'smooth' : 'auto' });
}

/**
 * Mobile, any doc page: reading on (scrolling down) sends the logo header and
 * main nav away and the section bar (About, Learn) takes the top in their
 * place; any scroll up brings the chrome back down and the bar goes again,
 * so the two navs never share the screen. Desktop chrome never moves.
 */
let lastScrollY = 0;
function chromeOnScroll() {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const y = window.scrollY;
  const delta = y - lastScrollY;
  lastScrollY = y;
  if (current === 'home') {
    body.classList.remove('chrome-away', 'chrome-compact');
    return;
  }
  if (mobile) {
    body.classList.remove('chrome-compact');
    if (y < 60 || delta < -4) body.classList.remove('chrome-away');
    else if (delta > 4 && y > 160) body.classList.add('chrome-away');
    return;
  }
  // Desktop and tablet keep the row, condensed: 99 → 60, circles 48 → 36.
  body.classList.remove('chrome-away');
  if (y < 60 || delta < -4) body.classList.remove('chrome-compact');
  else if (delta > 4 && y > 160) body.classList.add('chrome-compact');
}

window.addEventListener('scroll', () => {
  spySections();
  chromeOnScroll();
}, { passive: true });

/** Cylinder focus for the long-form reads (About, Privacy). */
const cylinder = initCylinder(docBody);
initStems(docBody);
initZodiac(docBody);
initHours(docBody);
initMix(docBody);
initElemix(docBody);
initSeasons(docBody);
initPillars(docBody);

/**
 * Leaving: the rail fades WITH the column it belongs to, starting on the click
 * — dropped at the swap instead, it stayed lit through the whole fade and then
 * vanished in one frame.
 */
function hideSectionNav() {
  if (sectionNav.hidden) return;
  sectionNav.style.opacity = '0';
  sectionVeil.style.opacity = '0';
  window.setTimeout(() => {
    if (RAILS[current]) return; // came back before the fade was out
    sectionNav.hidden = true;
    sectionVeil.hidden = true;
  }, FADE);
}

/**
 * Arriving: the rail comes up WITH the new column, never ahead of it. Raised
 * at click time it appeared ~560ms early, which read as the page announcing
 * itself twice.
 */
function showSectionNav() {
  buildSectionNav(); // the rail lists the CURRENT route's sections
  sectionNav.hidden = false;
  sectionVeil.hidden = false;
  sectionNav.style.opacity = '0';
  sectionVeil.style.opacity = '0';
  // Commit the 0 with a layout read before asking for 1 — straight off
  // display:none the two land in one style resolution and no fade runs.
  sectionNav.getBoundingClientRect();
  sectionNav.style.opacity = '1';
  sectionVeil.style.opacity = '1';
  requestAnimationFrame(spySections);
}

/** Route-driven visibility for the section nav. `defer` = a doc→doc swap is
 *  in flight and will raise the rail itself, on the content's own beat.
 *  Hiding is never deferred: it belongs to the OUTGOING column. */
function syncSectionNav(route: Route, defer = false) {
  if (!RAILS[route]) hideSectionNav();
  else if (!defer) showSectionNav();
  body.classList.remove('chrome-away', 'chrome-compact'); // a new page opens full
  // The cylinder curl is retired: the doc pages scroll flat.
  cylinder.disable();
}

links.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a[data-route]');
  if (!a) return;
  e.preventDefault();
  navigate(a.getAttribute('data-route') as Route, true);
});

document.getElementById('brandHome')!.addEventListener('click', (e) => {
  e.preventDefault();
  navigate('home', true);
});

/**
 * Home has nothing to scroll, so a scroll gesture there reads as "go in":
 * one swipe up — or a wheel notch down — raises the doc pages at About, the
 * same travel a link click runs. Downward gestures do nothing; home is
 * already the top of the site.
 */
const PULL_IN = 48; // px of gesture before the page commits
let pulled = 0;
let pullLocked = false;
let pullTimer = 0;

/**
 * The gesture that raised the page must not also scroll it — a trackpad's
 * momentum runs on long after the flick, and About would arrive already
 * halfway down. So the lock holds the page still and every further event of
 * the SAME gesture pushes it out; it lifts once the wheel falls quiet.
 */
function holdPull(ms: number) {
  clearTimeout(pullTimer);
  pullTimer = window.setTimeout(() => {
    pullLocked = false;
    body.classList.remove('pulling');
  }, ms);
}

const overlayUp = () =>
  body.classList.contains('peeking') ||
  body.classList.contains('qr-peeking') ||
  body.classList.contains('qr-open') ||
  document.documentElement.classList.contains('video-open');

/** The last wheel step seen while locked: momentum only ever decays. */
let lastStep = 0;
/** When the lock was taken: a swipe's steps still RAMP UP for a moment after
 *  the pull commits, so growth is only read as a new swipe once the page's
 *  travel is over and the first gesture can only be decaying. */
let lockedAt = 0;

function pullFromHome(delta: number) {
  if (pullLocked) {
    // Momentum decays, so a step that GROWS is a new swipe, not the tail of
    // the one that raised the page: let it go — the reader wants to read.
    const step = Math.abs(delta);
    const settled = performance.now() - lockedAt > TRAVEL;
    if (settled && lastStep && step > lastStep * 1.5 + 4) {
      pullLocked = false;
      body.classList.remove('pulling');
      clearTimeout(pullTimer);
      lastStep = 0;
      return;
    }
    lastStep = step;
    holdPull(300); // still the same gesture: keep the page still
    return;
  }
  lastStep = 0;
  if (current !== 'home' || overlayUp()) {
    pulled = 0;
    return;
  }
  if (delta <= 0) {
    pulled = 0; // a downward twitch resets the run
    return;
  }
  pulled += delta;
  if (pulled < PULL_IN) return;
  pulled = 0;
  pullLocked = true; // one page per gesture, not one per wheel event
  lockedAt = performance.now();
  lastStep = Math.abs(delta);
  body.classList.add('pulling');
  holdPull(TRAVEL);
  navigate('about', true);
}

window.addEventListener('wheel', (e) => pullFromHome(e.deltaY), { passive: true });
/**
 * A trackpad's momentum is latched to the page before the pull commits, and
 * a scroller that is already moving does not always honour an overflow that
 * turns hidden under it. So while the lock holds, the page is pinned back to
 * the top on every scroll the browser still lets through.
 */
window.addEventListener(
  'scroll',
  () => {
    if (pullLocked && window.scrollY !== 0) window.scrollTo(0, 0);
  },
  { passive: true }
);

let touchY = 0;
window.addEventListener(
  'touchstart',
  (e) => {
    touchY = e.touches[0].clientY;
    pulled = 0;
  },
  { passive: true }
);
/**
 * A finger is not a wheel: `overflow: hidden` on the body does not stop iOS
 * from panning the page under a touch that is still down, so the swipe that
 * raised About went on to scroll it. While the pull holds, the rest of the
 * same touch is cancelled outright — the listener is non-passive for that
 * one call — and the hold lasts until the finger lifts, not a timer.
 */
window.addEventListener(
  'touchmove',
  (e) => {
    if (pullLocked) {
      e.preventDefault();
      holdPull(TRAVEL);
      return;
    }
    // iOS decides on the FIRST move whether a touch is a pan, and once it is
    // one, later cancels are ignored. Home has nothing to scroll, so every
    // move there is cancelled from the outset — the touch never becomes a
    // pan, and is still ours when the pull commits partway through it.
    const onHome = current === 'home' && !overlayUp();
    if (onHome && e.cancelable) e.preventDefault();
    const y = e.touches[0].clientY;
    pullFromHome(touchY - y); // finger travelling up = positive
    touchY = y;
  },
  { passive: false }
);
window.addEventListener('touchend', () => { if (pullLocked) holdPull(TRAVEL); }, { passive: true });

window.addEventListener('popstate', () => navigate(routeFromLocation(), false));

// No "Save image as…" on the artwork (a deterrent; the files still ship).
document.addEventListener('contextmenu', (e) => {
  if ((e.target as HTMLElement).closest?.('img, svg')) e.preventDefault();
});

window.addEventListener('resize', () => {
  placeCaret(current);
  centreLabel(lastActive, false); // the bar's width changed under the bold
});

/** Crossing it re-lays the Five Elements graph, which is drawn for its column
 *  rather than scaled into it. */
wideGraph.addEventListener('change', () => {
  if (current !== 'learn') return;
  const y = window.scrollY;
  writeDoc('learn');
  window.scrollTo(0, y);
  cylinder.measure();
});

applyLang();
applyInstant(routeFromLocation());
playIntro(wheel); // home's arrival sequence, when the visit lands on home
if (routeFromLocation() === 'learn') markLearned(); // arriving straight on Learn counts too
