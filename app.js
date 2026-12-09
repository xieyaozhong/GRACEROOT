import { PRODUCTS, productsIn } from './product-catalog.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="assets/icons.svg#i-${name}"/></svg>`;
const requestedProduct = new URLSearchParams(location.search).get('product');
let selected = Object.hasOwn(PRODUCTS, requestedProduct) ? requestedProduct : 'niaier';
let shownCollection = null, viewer, viewerPromise, modulePromise, rotating = false;
const lastInCollection = {};
const chosen = {};
const tabs = [...document.querySelectorAll('.product-tabs [role="tab"]')];
const chips = $('#model-chips');
const bodySwatches = $('#body-swatches');
const accentSwatches = $('#accent-swatches');
const customColor = $('#custom-color');
const customSwatch = customColor.closest('.swatch-custom');
const controls = ['#zoom-out', '#zoom-in', '#reset-view', '#auto-rotate'];
const getModule = () => modulePromise ??= import('./product-viewer.js');
const status = text => { $('#model-status').textContent = text; };

/* ---------- Colour state ---------- */
function colorsFor(id) {
  chosen[id] ??= { body: { ...PRODUCTS[id].body[0] }, accent: { ...PRODUCTS[id].accent[0] } };
  return chosen[id];
}
const viewerColors = id => { const colors = colorsFor(id); return { body: colors.body.hex, accent: colors.accent }; };
function swatchMarkup(list) {
  return list.map((item, index) => `<button type="button" class="swatch${item.finish === 'metal' ? ' is-metal' : ''}" role="radio" aria-checked="false" tabindex="-1" data-index="${index}" style="--swatch:${item.hex}" aria-label="${item.name}" title="${item.name}"></button>`).join('');
}
function markSwatches(group, list, current) {
  const buttons = [...group.querySelectorAll('[role="radio"]')];
  let active = null;
  buttons.forEach((button, index) => {
    const on = !current.custom && list[index].hex === current.hex;
    button.setAttribute('aria-checked', String(on));
    button.tabIndex = -1;
    if (on) active = button;
  });
  (active || buttons[0]).tabIndex = 0;
}
function showColors() {
  const product = PRODUCTS[selected], colors = colorsFor(selected);
  markSwatches(bodySwatches, product.body, colors.body);
  markSwatches(accentSwatches, product.accent, colors.accent);
  customSwatch.classList.toggle('is-active', Boolean(colors.body.custom));
  customColor.value = colors.body.hex;
  $('#body-name').textContent = colors.body.custom ? `自訂 ${colors.body.hex.toUpperCase()}` : colors.body.name;
  $('#accent-name').textContent = colors.accent.name;
}
function applyColors() {
  showColors();
  viewer?.setColors(viewerColors(selected));
}

/* ---------- Product and collection ---------- */
function renderChips(collection) {
  if (shownCollection === collection) return;
  shownCollection = collection;
  chips.innerHTML = productsIn(collection).map(id => `<button type="button" class="model-chip" role="radio" aria-checked="false" tabindex="-1" data-product="${id}">${icon(PRODUCTS[id].icon)}${PRODUCTS[id].chip}</button>`).join('');
}
function updateProduct(id) {
  if (!PRODUCTS[id]) return;
  selected = id;
  const product = PRODUCTS[id], collection = product.collection;
  lastInCollection[collection] = id;
  renderChips(collection);
  chips.querySelectorAll('[role="radio"]').forEach(chip => {
    const on = chip.dataset.product === id;
    chip.setAttribute('aria-checked', String(on));
    chip.tabIndex = on ? 0 : -1;
  });
  tabs.forEach(tab => {
    const on = tab.dataset.collection === collection;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
  });
  $('#viewer-brand').textContent = collection === 'oem' ? 'OEM Template' : product.brand;
  $('.viewer-wrap').dataset.product = collection;
  $('#product-viewer').setAttribute('aria-label', `${product.brand} ${product.chip} 3D 互動展示`);
  for (const [target, value] of Object.entries({ 'product-type': product.category, 'product-name': product.title, 'product-copy': product.copy, 'product-form': product.form, 'product-material': product.material, 'body-label': product.bodyLabel, 'accent-label': product.accentLabel })) document.getElementById(target).textContent = value;
  bodySwatches.innerHTML = swatchMarkup(product.body);
  accentSwatches.innerHTML = swatchMarkup(product.accent);
  showColors();
  $('#product-details').setAttribute('aria-labelledby', `tab-${collection}`);
  status('');
}
function failedViewer() {
  $('.viewer-wrap').classList.remove('is-ready');
  $('#viewer-loading').textContent = '此裝置暫時無法顯示 3D；仍可下載預設配色的模型，在 3D 軟體中開啟。';
  controls.forEach(selector => $(selector).disabled = true);
}
async function ensureViewer() {
  if (viewerPromise) return viewerPromise;
  viewerPromise = (async () => {
    try {
      const module = await getModule();
      viewer = await module.initProductViewer({
        container: $('#product-viewer'), product: selected, colors: viewerColors(selected),
        onReady() { $('.viewer-wrap').classList.add('is-ready'); controls.forEach(selector => $(selector).disabled = false); },
        onError: failedViewer
      });
      viewer.setAutoRotate(false);
      return viewer;
    } catch (error) { failedViewer(); console.warn('Product display unavailable:', error.message); return null; }
  })();
  return viewerPromise;
}
async function selectProduct(id, scroll = false) {
  if (!PRODUCTS[id]) return;
  updateProduct(id);
  if (viewer) viewer.setProduct(id, viewerColors(id)); else await ensureViewer();
  if (scroll) $('#atelier').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

/* ---------- Keyboard-friendly groups ---------- */
function arrowKeys(items, event) {
  const index = items.indexOf(document.activeElement);
  if (index < 0) return null;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') return items[(index + 1) % items.length];
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') return items[(index + items.length - 1) % items.length];
  if (event.key === 'Home') return items[0];
  if (event.key === 'End') return items.at(-1);
  return null;
}
function radioGroup(group, pick) {
  group.addEventListener('click', event => { const item = event.target.closest('[role="radio"]'); if (item) pick(item); });
  group.addEventListener('keydown', event => {
    const next = arrowKeys([...group.querySelectorAll('[role="radio"]')], event);
    if (!next) return;
    event.preventDefault(); pick(next); next.focus();
  });
}
const openCollection = collection => selectProduct(lastInCollection[collection] || productsIn(collection)[0]);
tabs.forEach(tab => {
  tab.addEventListener('click', () => openCollection(tab.dataset.collection));
  tab.addEventListener('keydown', event => {
    const next = arrowKeys(tabs, event);
    if (!next) return;
    event.preventDefault(); next.focus(); openCollection(next.dataset.collection);
  });
});
radioGroup(chips, chip => { if (chip.dataset.product !== selected) selectProduct(chip.dataset.product); });
radioGroup(bodySwatches, swatch => { colorsFor(selected).body = { ...PRODUCTS[selected].body[swatch.dataset.index] }; applyColors(); });
radioGroup(accentSwatches, swatch => { colorsFor(selected).accent = { ...PRODUCTS[selected].accent[swatch.dataset.index] }; applyColors(); });
customColor.addEventListener('input', () => { colorsFor(selected).body = { name: '自訂', hex: customColor.value, custom: true }; applyColors(); });
$('#reset-colors').addEventListener('click', () => { delete chosen[selected]; applyColors(); status('已還原預設配色'); });

document.querySelectorAll('[data-view-product]').forEach(button => button.addEventListener('click', () => selectProduct(button.dataset.viewProduct, true)));
$('#zoom-in').addEventListener('click', () => viewer?.zoomIn());
$('#zoom-out').addEventListener('click', () => viewer?.zoomOut());
$('#reset-view').addEventListener('click', () => { viewer?.reset(); status('已回到初始視角'); });
$('#auto-rotate').addEventListener('click', () => { rotating = !rotating; viewer?.setAutoRotate(rotating); $('#auto-rotate').setAttribute('aria-pressed', String(rotating)); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => { if (event.matches) { rotating = false; viewer?.setAutoRotate(false); $('#auto-rotate').setAttribute('aria-pressed', 'false'); } });

function downloadFile(href, name) { const link = document.createElement('a'); link.href = href; link.download = name; document.body.append(link); link.click(); link.remove(); }
$('#download-model').disabled = false;
$('#download-model').addEventListener('click', async () => {
  const product = PRODUCTS[selected], colors = colorsFor(selected);
  const label = `${product.brand} ${product.chip}`;
  const isDefault = colors.body.hex === product.body[0].hex && colors.accent.hex === product.accent[0].hex;
  if (viewer) {
    try {
      const name = isDefault ? product.file : product.file.replace(/\.glb$/, `-${colors.body.hex.slice(1)}-${colors.accent.hex.slice(1)}.glb`);
      await viewer.download(name);
      status(`${label}（${$('#body-name').textContent}／${colors.accent.name}）已開始下載`);
      return;
    } catch { /* Fall back to the prepared file below. */ }
  }
  downloadFile(`assets/models/${product.file}`, product.file);
  status(`${label} 預設配色模型已開始下載`);
});
$('#download-brief').addEventListener('click', () => {
  const brief = '﻿綠維康生技｜合作需求清單\n\n此清單供您自行整理需求，不會上傳或傳送任何資料。正式聯絡方式確認後公布。\n\n品牌／公司名稱：\n合作方向：保養品 OEM／ODM、保健食品 OEM／ODM、品牌開發、通路合作\n產品想法與用途：\n目標客群與市場：\n預期劑型／包裝方向：\n希望討論的配方與原料需求：\n預計數量與預算範圍：\n期望時程：\n現有品牌或產品資料：\n其他希望討論的事項：\n\n備註：網頁商品與 3D 模型皆為設計概念，非量產規格或報價。\n';
  const url = URL.createObjectURL(new Blob([globalThis.siteText?.toDisplay(brief) ?? brief], { type: 'text/plain;charset=utf-8' }));
  downloadFile(url, '綠維康生技-合作需求清單.txt'); setTimeout(() => URL.revokeObjectURL(url), 10000);
});

const previews = [];
updateProduct(selected);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(async entry => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    if (entry.target.id === 'product-viewer') { ensureViewer(); return; }
    try { const module = await getModule(); const preview = module.mountProductPreview(entry.target, entry.target.dataset.preview); previews.push(preview); entry.target.classList.add('is-ready'); }
    catch { /* Brand wordmarks remain as an accessible static fallback. */ }
  }), { rootMargin: '300px' });
  document.querySelectorAll('[data-preview], #product-viewer').forEach(element => observer.observe(element));
} else { ensureViewer(); }
