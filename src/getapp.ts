/**
 * The Get app flow (Figma "Download" section, 1450:2694) — the Preview flow's
 * sibling, without a player. HOVER swaps the wheel for a circle in the hour's
 * element color holding a white QR card; PRESS expands it to cover the screen
 * (same 400ms expressive ride), and the bottom rank brings a Web App /
 * TestFlight switch and a glass close, with a two-line caption under the
 * card. Close/Esc reverses everything back to the wheel.
 */

const TRAVEL = 400;
const FADE = 300;

/**
 * The two ways in, each with its own QR (public/assets) and caption. The App
 * Store listing is still pending; when it lands, TestFlight gives way to it.
 */
const TARGETS = {
  web: {
    url: 'https://app.myshiyun.com',
    qr: 'webapp-link.svg',
    alt: '时运网页版 Shiyun web app',
    cn: '扫码后根据步骤添加到手机主屏幕',
    en: 'Add Shiyun to Phone Home Screen',
  },
  testflight: {
    url: 'https://testflight.apple.com/join/4Mw7bsSu',
    qr: 'beta-link.svg',
    alt: '时运测试版 Shiyun beta on TestFlight',
    cn: '扫码安装苹果测试版',
    en: 'Try Shiyun as an iOS app',
  },
} as const;
type Target = keyof typeof TARGETS;

type State = 'idle' | 'peek' | 'expanded';

export function initGetApp(button: HTMLElement, wheel: HTMLElement): { open: () => void } {
  const layer = document.createElement('div');
  layer.className = 'qr-layer';
  layer.hidden = true;
  const base = import.meta.env.BASE_URL;
  const order: Target[] = ['web', 'testflight'];
  layer.innerHTML = `
    <div class="qr-circle">
      <div class="qr-card">
        ${order
          .map(
            (t) =>
              `<img data-target="${t}" src="${base}assets/${TARGETS[t].qr}" alt="${TARGETS[t].alt}" draggable="false" />`
          )
          .join('')}
      </div>
      ${order
        .map(
          (t) => `
      <p class="qr-caption" data-target="${t}">
        <span class="cn">${TARGETS[t].cn}</span>
        <span class="en">${TARGETS[t].en}</span>
      </p>`
        )
        .join('')}
    </div>
    <div class="qr-switch" role="group" aria-label="获取方式 Ways to get Shiyun">
      <span class="qr-thumb" aria-hidden="true"></span>
      <button type="button" class="en" data-target="web">Web App</button>
      <button type="button" class="en" data-target="testflight">TestFlight</button>
    </div>
    <button class="qr-close" type="button" aria-label="关闭 Close">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" />
      </svg>
    </button>`;
  document.body.appendChild(layer);

  const circle = layer.querySelector<HTMLElement>('.qr-circle')!;
  const closeBtn = layer.querySelector<HTMLElement>('.qr-close')!;

  let state: State = 'idle';

  /** Web App leads; the switch swaps QR and caption in place. */
  function choose(t: Target) {
    layer.dataset.target = t;
    layer.querySelectorAll<HTMLButtonElement>('.qr-switch button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.target === t))
    );
  }
  choose('web');
  layer.querySelectorAll<HTMLButtonElement>('.qr-switch button').forEach((b) =>
    b.addEventListener('click', () => choose(b.dataset.target as Target))
  );

  function boxAtWheel() {
    const r = wheel.getBoundingClientRect();
    circle.style.left = `${r.left}px`;
    circle.style.top = `${r.top}px`;
    circle.style.width = `${r.width}px`;
    circle.style.height = `${r.height}px`;
  }

  function boxFullscreen() {
    const side = Math.hypot(window.innerWidth, window.innerHeight) * 1.1; // overshoot: the arc must clear the corners, not graze them
    circle.style.left = `${(window.innerWidth - side) / 2}px`;
    circle.style.top = `${(window.innerHeight - side) / 2}px`;
    circle.style.width = `${side}px`;
    circle.style.height = `${side}px`;
  }

  function peek() {
    if (state !== 'idle') return;
    state = 'peek';
    layer.hidden = false;
    boxAtWheel();
    circle.getBoundingClientRect();
    layer.classList.add('peek');
    document.body.classList.add('qr-peeking');
  }

  function unpeek() {
    if (state !== 'peek') return;
    state = 'idle';
    layer.classList.remove('peek');
    document.body.classList.remove('qr-peeking');
    document.body.classList.add('unpeeking');
    window.setTimeout(() => {
      document.body.classList.remove('unpeeking');
      if (state === 'idle') layer.hidden = true;
    }, FADE);
  }

  function expand() {
    if (state === 'expanded') return;
    if (state === 'idle') peek();
    state = 'expanded';
    document.body.classList.add('qr-open');
    requestAnimationFrame(() => {
      boxFullscreen();
      layer.classList.add('expanded');
    });
    window.setTimeout(() => {
      if (state === 'expanded') layer.classList.add('ready');
    }, TRAVEL);
  }

  function collapse() {
    if (state !== 'expanded') return;
    state = 'peek';
    layer.classList.remove('ready', 'expanded');
    document.body.classList.remove('qr-open');
    boxAtWheel();
    window.setTimeout(() => {
      if (state === 'peek') unpeek();
    }, TRAVEL);
  }

  const hoverable = window.matchMedia('(hover: hover)');

  /**
   * The one entry every Get app button shares: a phone can't scan its own
   * screen, so touch devices go straight to the web app (it installs to the
   * Home Screen from there); everyone else gets the QR takeover.
   */
  function open() {
    if (!hoverable.matches) {
      window.location.href = TARGETS.web.url;
      return;
    }
    expand();
  }

  button.addEventListener('mouseenter', () => {
    if (hoverable.matches) peek();
  });
  button.addEventListener('mouseleave', () => unpeek());
  button.addEventListener('click', (e) => {
    e.preventDefault();
    open();
  });
  closeBtn.addEventListener('click', collapse);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') collapse();
  });
  window.addEventListener('resize', () => {
    if (state === 'expanded') boxFullscreen();
    else if (state === 'peek') boxAtWheel();
  });

  return { open };
}
