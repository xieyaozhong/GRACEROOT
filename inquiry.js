const form = document.querySelector('#inquiry-preparation-form');
const status = document.querySelector('#inquiry-status');
const directions = ['skincare','wellness','brand','distribution','discuss'];
const copy = key => document.querySelector(`[data-inquiry-copy="${key}"]`).textContent;
let statusKey = '';
function showStatus(key, error=false) { statusKey=key; status.textContent=key?copy(key):''; status.classList.toggle('is-error',error); }
function chooseDirection(type, scroll=false) {
  if(!directions.includes(type)) return;
  form.elements.namedItem('type').value=type;
  if(scroll) { document.querySelector('#inquiry-form').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); form.elements.namedItem('type').focus({preventScroll:true}); }
}
chooseDirection(new URLSearchParams(location.search).get('type'));
document.querySelectorAll('[data-inquiry-type]').forEach(button=>button.addEventListener('click',()=>chooseDirection(button.dataset.inquiryType,true)));
form.addEventListener('input',event=>{ event.target.setCustomValidity?.(''); showStatus(''); });
form.addEventListener('submit',event=>{
  event.preventDefault();
  for(const name of ['company','idea']) { const field=form.elements.namedItem(name); field.setCustomValidity(field.value.trim()?'':copy('required')); }
  if(!form.reportValidity()) return;
  const lines=[copy('title'),'',copy('notice'),''];
  for(const name of ['type','company','idea','market','time','quantity','budget','format','contact']) {
    const field=form.elements.namedItem(name);
    const value=field.tagName==='SELECT'?field.selectedOptions[0].textContent:field.value.trim();
    lines.push(`${document.querySelector(`[data-inquiry-label="${name}"]`).textContent}：${value||copy('empty')}`,'');
  }
  lines.push(copy('privacy'));
  let url,link;
  try {
    url=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    link=document.createElement('a'); link.href=url; link.download='graceroot-product-brief.txt'; link.hidden=true;
    document.body.append(link); link.click(); showStatus('downloaded');
  } catch { showStatus('failed',true); }
  finally { link?.remove(); if(url)setTimeout(()=>URL.revokeObjectURL(url),10000); }
});
form.addEventListener('reset',()=>{
  for(const field of form.elements)field.setCustomValidity?.('');
  showStatus('reset');
});
document.addEventListener('site:languagechange',()=>{
  if(statusKey)showStatus(statusKey,status.classList.contains('is-error'));
  for(const field of form.elements)field.setCustomValidity?.('');
});
document.querySelector('#inquiry-download').disabled=false;
