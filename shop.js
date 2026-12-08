const params = new URLSearchParams(location.search);
const brands = ['all','grace','niaier','yanyu'];
let selected = brands.includes(params.get('brand')) ? params.get('brand') : 'all';
const market = document.querySelector('#market-select');
market.value = params.get('market') === 'CN' ? 'CN' : 'TW';
const filters = [...document.querySelectorAll('[data-brand-filter]')];
const cards = [...document.querySelectorAll('[data-brand]')];
function updateStore(updateUrl = true) {
  const openMarket = market.value === 'TW';
  document.querySelector('#store-grid').hidden = !openMarket;
  document.querySelector('#brand-filter').hidden = !openMarket;
  document.querySelector('#market-empty').hidden = openMarket;
  document.querySelector('#store-concept-note').hidden = !openMarket;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brandFilter === selected)));
  cards.forEach(card => card.hidden = selected !== 'all' && card.dataset.brand !== selected);
  const count = selected === 'all' ? 3 : 1;
  document.querySelector('#store-result').textContent = openMarket ? `台灣品牌館 · ${count} 個品牌 · 商品籌備中` : '中國大陸市場 · 尚未開放選購';
  if (updateUrl) {
    const url = new URL(location.href);
    if (selected === 'all') url.searchParams.delete('brand'); else url.searchParams.set('brand',selected);
    if (openMarket) url.searchParams.delete('market'); else url.searchParams.set('market','CN');
    history.replaceState(null,'',url);
  }
}
filters.forEach(button => button.addEventListener('click', () => { selected = button.dataset.brandFilter; updateStore(); }));
market.addEventListener('change', () => updateStore());
document.querySelector('#return-taiwan').addEventListener('click', () => { market.value='TW'; updateStore(); market.focus(); });
updateStore(false);
