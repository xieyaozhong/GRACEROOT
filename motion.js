// Calm motion layer shared by every page.
// Inspired by Awwwards-recognised natural skincare sites (TrueKind, Koba Skincare, Uruoi):
// line-by-line headline reveals, images rising out of their frames, botanical strokes that draw
// themselves, gentle parallax and small, tactile hover responses.
// Nothing depends on this file: without it, or with reduced motion, the original static site remains.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const EASE = 'cubic-bezier(.22,1,.36,1)';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const lerp = (from, to, amount) => from + (to - from) * amount;
let motionOn = !reduced.matches;
document.documentElement.classList.add('has-motion');

/* One requestAnimationFrame loop that only keeps running while something is still moving. */
const tasks = new Set();
let frame = 0, scrollDirty = true;
const request = () => { if (!frame) frame = requestAnimationFrame(run); };
function run() {
  frame = 0;
  let again = false;
  for (const task of tasks) if (task() === true) again = true;
  scrollDirty = false;
  if (again) request();
}
addEventListener('scroll', () => { scrollDirty = true; request(); }, { passive: true });
addEventListener('resize', () => { scrollDirty = true; request(); });

/* Header: reading progress, soft shadow, and tucking away while reading downwards. */
const header = $('.site-header');
const nav = $('#main-nav');
if (header) {
  const bar = document.createElement('span');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  header.append(bar);
  header.addEventListener('focusin', () => header.classList.remove('is-tucked'));
  let lastY = scrollY;
  tasks.add(() => {
    if (!scrollDirty) return;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.style.setProperty('--progress', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    header.classList.toggle('is-scrolled', y > 8);
    const delta = y - lastY;
    const keyboardInside = header.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    if (!motionOn || nav?.classList.contains('is-open') || keyboardInside || y < 160) header.classList.remove('is-tucked');
    else if (y > innerHeight * .7 && delta > 4) header.classList.add('is-tucked');
    else if (delta < -4) header.classList.remove('is-tucked');
    lastY = y;
  });
}

/* Scroll reveals. Each element waits on a "trigger" that never moves or clips itself:
   an element that starts shifted down or clipped could otherwise stay invisible to the observer. */
const waiting = new Map();
function reveal(element) {
  element.classList.add('is-in');
  if (element.classList.contains('draw-svg')) element.classList.add('is-drawn');
}
function release(trigger) {
  waiting.get(trigger)?.forEach(reveal);
  waiting.delete(trigger);
  observer?.unobserve(trigger);
}
const observer = motionOn && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) release(entry.target);
}, { rootMargin: '0px 0px -6% 0px', threshold: .06 }) : null;
// At the very end of the page, anything still waiting on screen is shown at once.
tasks.add(() => {
  if (!scrollDirty || !waiting.size) return;
  if (scrollY + innerHeight < document.documentElement.scrollHeight - 48) return;
  for (const trigger of [...waiting.keys()]) if (trigger.getBoundingClientRect().top < innerHeight) release(trigger);
});

function tag(element, className, delay = 0, trigger = element) {
  if (!observer || !element || element.dataset.motion !== undefined) return;
  if (className === 'reveal' && element.parentElement?.closest('.reveal, .reveal-clip')) return;
  element.dataset.motion = '';
  if (className) element.classList.add(className);
  if (delay) element.style.setProperty('--delay', `${delay}ms`);
  if (!waiting.has(trigger)) { waiting.set(trigger, []); observer.observe(trigger); }
  waiting.get(trigger).push(element);
}
function stagger(selector, className = 'reveal', step = 110, base = 0) {
  const counts = new Map();
  for (const element of $$(selector)) {
    const index = counts.get(element.parentElement) ?? 0;
    counts.set(element.parentElement, index + 1);
    tag(element, className, base + Math.min(index, 6) * step);
  }
}
// Wrap each <br>-separated line of a heading so it can rise out of its own mask.
// Existing text nodes are moved, not copied, so the 繁／简 switch keeps working.
function splitLines(heading) {
  if (heading.classList.contains('split') || heading.querySelector('.line')) return;
  const segments = [[]];
  for (const node of [...heading.childNodes]) node.nodeName === 'BR' ? segments.push([]) : segments.at(-1).push(node);
  let index = 0;
  for (const segment of segments) {
    if (!segment.some(node => node.textContent.trim())) continue;
    const line = document.createElement('span');
    const inner = document.createElement('span');
    line.className = 'line';
    inner.className = 'line-inner';
    inner.style.setProperty('--li', index++);
    segment[0].before(line);
    line.append(inner);
    inner.append(...segment);
  }
  heading.classList.add('split');
}
function drawRule(element, side, delay = 0) {
  if (!observer || !element) return;
  const style = getComputedStyle(element);
  const width = parseFloat(style[`border${side}Width`]);
  if (!width) return;
  element.style.setProperty('--rule', style[`border${side}Color`]);
  element.style.setProperty('--rule-w', `${width}px`);
  element.classList.add(side === 'Top' ? 'draw-top' : 'draw-bottom');
  if (element.dataset.motion === undefined) tag(element, '', delay);
}
function frameImage(image) {
  if (image.parentElement.classList.contains('media-frame')) return image.parentElement;
  const frameElement = document.createElement('span');
  frameElement.className = 'media-frame';
  image.before(frameElement);
  frameElement.append(image);
  return frameElement;
}

function setupReveals() {
  // Brand cards: image rises out of its frame, then labels and copy follow.
  for (const card of $$('.brand-card')) {
    const index = [...card.parentElement.children].indexOf(card);
    const base = Math.min(index, 3) * 140;
    const image = $('.brand-art .material-brand-photo', card);
    if (image) tag(frameImage(image), 'reveal-clip', base, card);
    tag($('.art-category', card), 'reveal', base + 250, card);
    tag($('.art-action', card), 'reveal', base + 350, card);
    tag($('.brand-description', card), 'reveal', base + 420, card);
  }
  for (const media of $$('.material-feature figure, .about-art, .viewer-wrap')) tag(media, 'reveal-clip', 0, media.parentElement);

  const blocks = [
    ['.entry-item', 130], ['.material-feature-copy > *', 90], ['.material-duo article', 140],
    ['.product-information', 0], ['.about-copy > :not(.eyebrow):not(h2)', 90],
    ['.material-tech-grid article', 110], ['.service', 80],
    ['.home-partners-inner > div:last-child > *', 90], ['.contact-copy > *', 90],
    ['.footer-top > *', 90],
    ['.store-toolbar > *', 100], ['.store-result', 0], ['.market-empty', 0], ['.store-faq details', 80],
    ['.page-crosslink .shell > *', 120],
    ['.inquiry-direction-grid article', 110], ['.inquiry-process li', 110],
    ['.inquiry-intro > :not(h2):not(.eyebrow)', 90], ['.inquiry-privacy', 0], ['.inquiry-form', 0],
    ['.partners-notice', 0], ['.partners-directions article', 120], ['.partners-process li', 110],
    ['.partners-preparation-intro > :not(h2)', 90], ['.partners-local-note', 0], ['.partners-form', 0],
    ['.partners-calculator-intro > :not(h2)', 90], ['.partners-calculator', 0], ['.partners-closing', 0],
    ['.concept-note, main section > .fine-print', 0],
  ];
  for (const [selector, step] of blocks) stagger(selector, 'reveal', step);

  // Section headings: eyebrow, then the headline line by line, then the side note.
  for (const heading of $$('main h2')) {
    if (heading.closest('.hero, .page-hero, .partners-hero, .reveal, [data-motion]')) continue;
    splitLines(heading);
    tag(heading, '', 90);
  }
  for (const eyebrow of $$('main :is(.eyebrow, .partners-eyebrow)')) {
    if (!eyebrow.closest('.hero, .page-hero, .partners-hero')) tag(eyebrow, 'reveal');
  }
  stagger('main :is(.heading-note, .partners-section-heading > p)', 'reveal', 0, 220);

  const wordmark = $('.footer-wordmark');
  if (wordmark && observer) { splitLines(wordmark); tag(wordmark, '', 0, wordmark.parentElement); }

  // Hairlines that draw themselves.
  drawRule($('.services-list'), 'Top');
  $$('.material-tech-grid article').forEach((article, index) => drawRule(article, 'Top', index * 110));
  $$('.service').forEach((service, index) => drawRule(service, 'Bottom', 150 + index * 80));
  $$('.inquiry-process li').forEach((item, index) => drawRule(item, 'Top', index * 110));
  drawRule($('.concept-note'), 'Top');

  // Botanical line art draws stroke by stroke (DrawSVG-style, without a library).
  for (const svg of $$('.botanical-mark svg, .contact-botanical svg, .partners-botanical')) {
    $$('path', svg).forEach((path, index) => { path.setAttribute('pathLength', '1'); path.style.setProperty('--i', index); });
    svg.classList.add('draw-svg');
    tag(svg, '', 0);
  }
}

/* Parallax: images drift slower than the page inside their frames. */
const parallax = [];
function addParallax(element, amount, reference = element) { if (element && reference) parallax.push({ element, amount, reference }); }
tasks.add(() => {
  if (!scrollDirty || !motionOn) return;
  const half = innerHeight / 2;
  for (const { element, amount, reference } of parallax) {
    const rect = reference.getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > innerHeight + 80) continue;
    const progress = (rect.top + rect.height / 2 - half) / (half + rect.height / 2);
    element.style.setProperty('--py', `${(-progress * amount).toFixed(2)}px`);
  }
});
function setupParallax() {
  const heroFigure = $('.hero-figure');
  addParallax($('img', heroFigure ?? document.createElement('i')), 14, heroFigure);
  const storeFigure = $('.store-hero figure');
  if (storeFigure) addParallax($('img', storeFigure), 12, storeFigure);
  for (const frameElement of $$('.brand-art .media-frame')) addParallax($('img', frameElement), 16, frameElement);
  const about = $('.about-art');
  addParallax($('.botanical-mark', about ?? document), 42, about);
  addParallax($('.about-art-word', about ?? document), 18, about);

  // The hero still life leans slightly toward the pointer.
  const heroImage = $('img', heroFigure ?? document.createElement('i'));
  if (heroImage && finePointer.matches) {
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const hero = heroFigure.closest('.hero');
    hero.addEventListener('pointermove', event => {
      const rect = heroFigure.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - .5) * -14;
      targetY = ((event.clientY - rect.top) / rect.height - .5) * -10;
      request();
    });
    hero.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; request(); });
    tasks.add(() => {
      if (!motionOn) return;
      x = lerp(x, targetX, .07); y = lerp(y, targetY, .07);
      heroImage.style.setProperty('--hx', `${x.toFixed(2)}px`);
      heroImage.style.setProperty('--hy', `${y.toFixed(2)}px`);
      return Math.abs(x - targetX) > .05 || Math.abs(y - targetY) > .05;
    });
  }
}

/* Brand strip: a ribbon that moves with the visitor's scrolling and rests when they stop. */
function setupRibbon() {
  const strip = $('.brand-strip');
  if (!strip || !motionOn) return;
  const group = document.createElement('div');
  group.className = 'marquee-group';
  group.append(...strip.childNodes);
  const separator = $('i', group);
  if (separator) group.append(separator.cloneNode(true));
  const track = document.createElement('div');
  track.className = 'marquee-track';
  track.append(group);
  const viewport = document.createElement('div');
  viewport.className = 'marquee-viewport';
  viewport.append(track);
  strip.append(viewport);
  strip.classList.add('is-marquee');
  let width = 0, offset = 0, velocity = 0, lastY = scrollY;
  const fill = () => {
    $$('[data-ribbon-copy]', track).forEach(copy => copy.remove());
    width = group.getBoundingClientRect().width || 1;
    const copies = Math.ceil(viewport.clientWidth / width) + 1;
    for (let index = 0; index < copies; index++) {
      const copy = group.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('data-ribbon-copy', '');
      copy.setAttribute('data-no-translate', '');
      track.append(copy);
    }
  };
  fill();
  addEventListener('resize', fill);
  document.fonts?.ready.then(fill);
  document.addEventListener('site:languagechange', fill);
  tasks.add(() => {
    const delta = scrollY - lastY;
    lastY = scrollY;
    if (!motionOn) return;
    velocity = lerp(velocity, Math.max(-40, Math.min(40, delta)), .12);
    offset = ((offset + velocity * .55) % width + width) % width;
    track.style.transform = `translate3d(${(-offset).toFixed(2)}px,0,0)`;
    return Math.abs(velocity) > .02;
  });
}

/* Atelier: sliding tab indicator and a soft crossfade when the product changes. */
function setupAtelier() {
  const list = $('.product-tabs');
  if (list) {
    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    list.append(indicator);
    list.classList.add('has-indicator');
    const place = () => {
      const tab = $('[aria-selected="true"]', list);
      if (!tab) return;
      indicator.style.setProperty('--x', `${tab.offsetLeft}px`);
      indicator.style.setProperty('--w', `${tab.offsetWidth}px`);
    };
    new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    addEventListener('resize', place);
    document.fonts?.ready.then(place);
    place();
  }
  const details = $('#product-details');
  if (details) new MutationObserver(() => {
    if (!motionOn) return;
    [...details.children].forEach((child, index) => child.animate(
      [{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
      { duration: 700, delay: index * 70, easing: EASE, fill: 'backwards' }));
  }).observe(details, { attributes: true, attributeFilter: ['aria-labelledby'] });
}

/* Accordions open and close with their real height instead of jumping. */
function setupDetails() {
  for (const details of $$('main details')) {
    const summary = $(':scope > summary', details);
    if (!summary) continue;
    let animation = null;
    summary.addEventListener('click', event => {
      if (!motionOn || !details.animate) return;
      event.preventDefault();
      const start = details.getBoundingClientRect().height;
      const opening = !details.open || details.dataset.state === 'closing';
      animation?.cancel();
      details.style.overflow = 'hidden';
      let end;
      if (opening) {
        details.dataset.state = 'opening';
        details.open = true;
        end = details.getBoundingClientRect().height;
        [...details.children].filter(child => child !== summary).forEach(child => child.animate(
          [{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }],
          { duration: 600, delay: 90, easing: EASE, fill: 'backwards' }));
      } else {
        details.dataset.state = 'closing';
        const style = getComputedStyle(details);
        end = summary.getBoundingClientRect().height + ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, key) => sum + parseFloat(style[key]), 0);
      }
      const current = animation = details.animate({ height: [`${start}px`, `${end}px`] }, { duration: 560, easing: EASE });
      current.onfinish = () => {
        if (animation !== current) return;
        if (!opening) details.open = false;
        details.style.overflow = '';
        delete details.dataset.state;
        animation = null;
      };
    });
  }
}

/* Pointer niceties for mouse and trackpad users. */
function setupPointer() {
  if (!finePointer.matches) return;
  // Buttons lean a few pixels toward the pointer.
  for (const button of $$('.button')) {
    button.addEventListener('pointermove', event => {
      if (!motionOn) return;
      const rect = button.getBoundingClientRect();
      button.style.translate = `${(((event.clientX - rect.left) / rect.width) - .5) * 10}px ${(((event.clientY - rect.top) / rect.height) - .5) * 8}px`;
    });
    button.addEventListener('pointerleave', () => { button.style.translate = ''; });
  }
  // A quiet "探索" bubble follows the pointer across brand photographs.
  const frames = $$('.brand-art .media-frame');
  if (frames.length && motionOn) {
    const bubble = document.createElement('span');
    bubble.className = 'cursor-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    bubble.textContent = '探索';
    document.body.append(bubble);
    document.documentElement.classList.add('has-bubble');
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const show = event => {
      targetX = event.clientX; targetY = event.clientY;
      if (!bubble.classList.contains('is-on')) { x = targetX; y = targetY; }
      bubble.classList.add('is-on');
      request();
    };
    for (const frameElement of frames) {
      frameElement.addEventListener('pointerenter', show);
      frameElement.addEventListener('pointermove', show);
      frameElement.addEventListener('pointerleave', () => bubble.classList.remove('is-on'));
    }
    addEventListener('scroll', () => bubble.classList.remove('is-on'), { passive: true });
    tasks.add(() => {
      x = lerp(x, targetX, .22); y = lerp(y, targetY, .22);
      bubble.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      return Math.abs(x - targetX) > .3 || Math.abs(y - targetY) > .3;
    });
  }
  // Light in the closing section follows the pointer, like sun through leaves.
  const contact = $('.contact-section');
  contact?.addEventListener('pointermove', event => {
    if (!motionOn) return;
    const rect = contact.getBoundingClientRect();
    contact.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
    contact.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
  });
}

/* Shop filter: cards settle back in when the selection changes. */
function setupShop() {
  for (const button of $$('[data-brand-filter]')) button.addEventListener('click', () => {
    if (!motionOn) return;
    $$('.store-card:not([hidden])').forEach((card, index) => card.animate(
      [{ opacity: 0, translate: '0 22px' }, { opacity: 1, translate: '0 0' }],
      { duration: 750, delay: index * 90, easing: EASE, fill: 'backwards' }));
  });
}

/* Inertial scrolling for mouse and trackpad users (keyboard and touch stay native). */
async function setupSmoothScroll() {
  if (!motionOn || !finePointer.matches) return;
  try {
    const { default: Lenis } = await import('./vendor/lenis/lenis.js');
    const lenis = new Lenis({ lerp: .085, wheelMultiplier: .95, autoRaf: true });
    // Same-page anchors glide instead of jumping; Lenis honours the existing scroll-padding-top.
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href*="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', url.hash);
      lenis.scrollTo(target, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) });
    });
    if (document.documentElement.classList.contains('intro')) {
      lenis.stop();
      setTimeout(() => lenis.start(), 2000);
    }
    reduced.addEventListener('change', event => { if (event.matches) lenis.destroy(); });
  } catch { /* Native scrolling remains. */ }
}

setupReveals();
setupSmoothScroll();
setupParallax();
setupRibbon();
setupAtelier();
setupDetails();
setupPointer();
setupShop();
request();

reduced.addEventListener('change', event => {
  motionOn = !event.matches;
  if (!motionOn) {
    header?.classList.remove('is-tucked');
    [...waiting.keys()].forEach(release);
  }
});
