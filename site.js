// Shared site controls. Only the language preference is stored; form data is not.
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
function closeMenu() { nav?.classList.remove('is-open'); menu?.setAttribute('aria-expanded', 'false'); }
menu?.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); menu.setAttribute('aria-expanded', String(open)); });
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav?.classList.contains('is-open')) { closeMenu(); menu?.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);

let language = 'zh-Hant', converter, converterPromise;
const records = new WeakMap(), attrRecords = new WeakMap();
const skipped = 'script,style,textarea,input,[data-no-translate]';
const attrs = ['aria-label', 'alt', 'title', 'placeholder'];
const controls = [...document.querySelectorAll('[data-language]')];
const languageStatus = document.querySelector('#language-status');
const observer = new MutationObserver(() => { if (language === 'zh-Hans') translatePage(); });
function sourceFor(node, current, map) {
  const previous = map.get(node);
  if (previous && current === previous.display) return previous.source;
  return current;
}
function translateText(node) {
  if (!node.parentElement || node.parentElement.closest(skipped) || !node.nodeValue.trim()) return;
  const source = sourceFor(node, node.nodeValue, records);
  const display = language === 'zh-Hans' ? converter(source) : source;
  records.set(node, { source, display });
  if (node.nodeValue !== display) node.nodeValue = display;
}
function translatePage() {
  observer.disconnect();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) translateText(node);
  document.body.querySelectorAll('[aria-label],[alt],[title],[placeholder]').forEach(el => {
    if (el.closest('[data-no-translate]')) return;
    const previous = attrRecords.get(el) || {};
    for (const attr of attrs) {
      if (!el.hasAttribute(attr)) continue;
      const current = el.getAttribute(attr), record = previous[attr];
      const source = record && current === record.display ? record.source : current;
      const display = language === 'zh-Hans' ? converter(source) : source;
      previous[attr] = { source, display };
      if (current !== display) el.setAttribute(attr, display);
    }
    attrRecords.set(el, previous);
  });
  const titleNode = document.querySelector('title')?.firstChild;
  if (titleNode) {
    const source = sourceFor(titleNode, titleNode.nodeValue, records);
    const display = language === 'zh-Hans' ? converter(source) : source;
    records.set(titleNode, { source, display });
    titleNode.nodeValue = display;
  }
  observer.observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attrs });
}
async function setLanguage(next) {
  if (!['zh-Hant', 'zh-Hans'].includes(next)) return;
  controls.forEach(button => button.disabled = true);
  try {
    if (next === 'zh-Hans' && !converter) {
      converterPromise ??= import('./vendor/opencc/t2cn.js');
      const module = await converterPromise;
      converter = module.Converter({ from:'tw', to:'cn' });
    }
    language = next;
    document.documentElement.lang = next;
    translatePage();
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === next)));
    try { localStorage.setItem('graceroot-language', next); } catch { /* A blocked preference store does not prevent browsing. */ }
    if (languageStatus) languageStatus.textContent = next === 'zh-Hans' ? '已切换为简体中文' : '已切換為繁體中文';
    document.dispatchEvent(new CustomEvent('site:languagechange', { detail:{language:next} }));
  } catch {
    converterPromise = undefined;
    if (languageStatus) languageStatus.textContent = '語言切換暫時無法完成，請稍後再試。';
  } finally { controls.forEach(button => button.disabled = false); }
}
globalThis.siteText = { toDisplay:text => language === 'zh-Hans' && converter ? converter(text) : text, get language() { return language; } };
controls.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language)));
try { if (localStorage.getItem('graceroot-language') === 'zh-Hans') setLanguage('zh-Hans'); } catch { /* Use the document language. */ }
