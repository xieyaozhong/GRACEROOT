const $ = (selector) => document.querySelector(selector);
const menu = $('.menu-toggle'), nav = $('#main-nav');
function closeMenu() { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); menu.setAttribute('aria-expanded', String(open)); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); menu.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
window.matchMedia('(min-width: 681px)').addEventListener('change', closeMenu);

const products = {
  grace: { brand: 'GRACEROOT', category: 'FAITH & LIFE · OBJECT CONCEPT', title: '把心意，寫進日常。', copy: '象牙白書封、深綠布紋書脊與細緻金色十字。用一冊安靜的筆記本，承載思考、記錄與祝福。', form: '精裝筆記本', material: '織紋書封 · 金色細節', color: '象牙白與森林綠', hex: '#6c7959', file: 'graceroot-journal-concept.glb' },
  niaier: { brand: 'Niaier', category: 'PERSONAL CARE · PACKAGING CONCEPT', title: '溫柔，有了形狀。', copy: '圓潤的瓶肩、霧面粉膚色與細緻金屬頸圈。以安靜的線條，呈現 Niaier 對日常保養的想像。', form: '壓頭瓶', material: '霧面瓶身 · 香檳金頸圈', color: '柔霧粉膚', hex: '#d2a99b', file: 'niaier-pump-bottle-concept.glb' },
  yanyu: { brand: 'YAN YU', category: 'NEST & WELLNESS · PACKAGING CONCEPT', title: '珍重，每一份日常。', copy: '透亮的厚壁玻璃、香檳金瓶蓋與輕盈的米白標籤。以光線穿透器物的層次，描繪燕遇的精緻日常。', form: '玻璃罐', material: '透明玻璃 · 細紋金屬蓋', color: '透亮琥珀金', hex: '#bf9d5d', file: 'yanyu-glass-jar-concept.glb' }
};
let selected = 'niaier', viewer, viewerPromise, modulePromise, rotating = false;
const tabs = [...document.querySelectorAll('.product-tabs [role="tab"]')];
const controls = ['#zoom-out', '#zoom-in', '#reset-view', '#auto-rotate'];
const getModule = () => modulePromise ??= import('./product-viewer.js');
function updateProduct(id) {
  if (!products[id]) return;
  selected = id;
  const p = products[id];
  $('#viewer-brand').textContent = p.brand;
  $('.viewer-wrap').dataset.product = id;
  $('#product-viewer').setAttribute('aria-label', `${p.brand} 商品 3D 互動展示`);
  for (const [target, value] of Object.entries({ 'product-type': p.category, 'product-name': p.title, 'product-copy': p.copy, 'product-form': p.form, 'product-material': p.material, 'product-color': p.color })) document.getElementById(target).textContent = value;
  $('#color-dot').style.backgroundColor = p.hex;
  tabs.forEach(tab => { const active = tab.dataset.product === id; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; });
  $('#product-details').setAttribute('aria-labelledby', `tab-${id}`);
  $('#model-status').textContent = '';
}
function failedViewer() {
  $('.viewer-wrap').classList.remove('is-ready');
  $('#viewer-loading').textContent = '此裝置暫時無法顯示 3D；仍可下載模型，在 3D 軟體中開啟。';
  controls.forEach(s => $(s).disabled = true);
}
async function ensureViewer() {
  if (viewerPromise) return viewerPromise;
  viewerPromise = (async () => {
    try {
      const module = await getModule();
      viewer = await module.initProductViewer({ container: $('#product-viewer'), onReady() { $('.viewer-wrap').classList.add('is-ready'); controls.forEach(s => $(s).disabled = false); }, onError: failedViewer });
      viewer.setAutoRotate(false);
      if (selected !== 'niaier') viewer.setProduct(selected);
      return viewer;
    } catch (error) { failedViewer(); console.warn('Product display unavailable:', error.message); return null; }
  })();
  return viewerPromise;
}
async function selectProduct(id, scroll = false) {
  updateProduct(id);
  if (viewer) viewer.setProduct(id); else await ensureViewer();
  if (scroll) $('#atelier').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectProduct(tab.dataset.product));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault(); tabs[next].focus(); selectProduct(tabs[next].dataset.product);
  });
});
document.querySelectorAll('[data-view-product]').forEach(button => button.addEventListener('click', () => selectProduct(button.dataset.viewProduct, true)));
$('#zoom-in').addEventListener('click', () => viewer?.zoomIn());
$('#zoom-out').addEventListener('click', () => viewer?.zoomOut());
$('#reset-view').addEventListener('click', () => { viewer?.reset(); $('#model-status').textContent = '已回到初始視角'; });
$('#auto-rotate').addEventListener('click', () => { rotating = !rotating; viewer?.setAutoRotate(rotating); $('#auto-rotate').setAttribute('aria-pressed', String(rotating)); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => { if (event.matches) { rotating = false; viewer?.setAutoRotate(false); $('#auto-rotate').setAttribute('aria-pressed', 'false'); } });
function downloadFile(href, name) { const link = document.createElement('a'); link.href = href; link.download = name; document.body.append(link); link.click(); link.remove(); }
$('#download-model').disabled = false;
$('#download-model').addEventListener('click', () => { const p = products[selected]; downloadFile(`assets/models/${p.file}`, p.file); $('#model-status').textContent = `${p.brand} 概念模型已開始下載`; });
$('#download-brief').addEventListener('click', () => {
  const brief = '\uFEFF綠維康生技｜合作需求清單\n\n此清單供您自行整理需求，不會上傳或傳送任何資料。正式聯絡方式確認後公布。\n\n品牌／公司名稱：\n合作方向：保養品 OEM／ODM、保健食品 OEM／ODM、品牌開發、通路合作\n產品想法與用途：\n目標客群與市場：\n預期劑型／包裝方向：\n希望討論的配方與原料需求：\n預計數量與預算範圍：\n期望時程：\n現有品牌或產品資料：\n其他希望討論的事項：\n\n備註：網頁商品與 3D 模型皆為設計概念，非量產規格或報價。\n';
  const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
  downloadFile(url, '綠維康生技-合作需求清單.txt'); setTimeout(() => URL.revokeObjectURL(url), 10000);
});
const previews = [];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(async entry => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    if (entry.target.id === 'product-viewer') { ensureViewer(); return; }
    try { const module = await getModule(); const preview = module.mountProductPreview(entry.target, entry.target.dataset.preview); previews.push(preview); entry.target.classList.add('is-ready'); }
    catch { /* Brand wordmarks remain as an accessible static fallback. */ }
  }), { rootMargin: '300px' });
  document.querySelectorAll('[data-preview], #product-viewer').forEach(el => observer.observe(el));
} else { ensureViewer(); }
