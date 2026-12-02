// Public partnership preparation tools. No network requests or persistent storage.
// Amounts are integer cents; rates are integer basis points (10% = 1000).
export function calculateCommission(netCents, rateBasisPoints, refundCents) {
  if (![netCents, rateBasisPoints, refundCents].every(Number.isSafeInteger) ||
      netCents < 0 || netCents > 9999999999 || rateBasisPoints < 0 ||
      rateBasisPoints > 10000 || refundCents < 0 || refundCents > netCents) {
    throw new RangeError('Invalid commission calculation inputs.');
  }
  const roundedDollars = cents => Math.floor((cents * rateBasisPoints + 500000) / 1000000);
  const original = roundedDollars(netCents);
  const remaining = roundedDollars(netCents - refundCents);
  return { original, reversal: original - remaining, remaining };
}

function parseHundredths(value) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const result = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'));
  return Number.isSafeInteger(result) ? result : null;
}

function initPartnersPage(root) {
  const copy = key => root.querySelector(`[data-partner-copy="${key}"]`)?.textContent.trim() || '';
  const form = root.querySelector('#partner-preparation-form');
  const downloadButton = root.querySelector('#partner-download');
  const formStatus = root.querySelector('#partner-form-status');
  let formStatusKey = '';

  function setStatus(key, error = false) {
    formStatusKey = key;
    formStatus.textContent = key ? copy(key) : '';
    formStatus.classList.toggle('is-error', error);
  }

  function validatePreparation() {
    for (const name of ['name', 'focus']) {
      const input = form.elements.namedItem(name);
      input.setCustomValidity(input.value.trim() ? '' : copy('required'));
    }
    const social = form.elements.namedItem('social');
    social.setCustomValidity('');
    if (social.value.trim()) {
      try {
        const url = new URL(social.value.trim());
        if (!['https:', 'http:'].includes(url.protocol) || !url.hostname) throw new Error('Unsupported URL');
      } catch {
        social.setCustomValidity(copy('invalidUrl'));
      }
    }
    return form.reportValidity();
  }

  function readField(name) {
    const field = form.elements.namedItem(name);
    if (field.tagName === 'SELECT') return field.selectedOptions[0]?.textContent.trim() || copy('notProvided');
    return field.value.trim() || copy('notProvided');
  }

  form.addEventListener('input', event => {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    if (formStatusKey) setStatus('');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validatePreparation()) return;
    const lines = [copy('downloadTitle'), '', copy('downloadNotice'), '', '────────────────────────'];
    for (const name of ['name', 'social', 'focus', 'market', 'direction', 'contact', 'idea']) {
      const label = root.querySelector(`[data-partner-label="${name}"]`).textContent.trim();
      lines.push(`${label}：${readField(name)}`, '');
    }
    lines.push('────────────────────────', copy('downloadPrivacy'));
    let url;
    let link;
    try {
      const blob = new Blob(['\uFEFF', lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
      url = URL.createObjectURL(blob);
      link = document.createElement('a');
      link.href = url;
      link.download = 'graceroot-partner-preparation.txt';
      link.hidden = true;
      document.body.append(link);
      link.click();
      setStatus('downloadSuccess');
    } catch {
      setStatus('downloadError', true);
    } finally {
      link?.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
  });

  form.addEventListener('reset', () => {
    for (const field of form.elements) {
      if (typeof field.setCustomValidity === 'function') field.setCustomValidity('');
    }
    setStatus('cleared');
  });
  downloadButton.disabled = false;

  const netInput = root.querySelector('#commission-net');
  const rateInput = root.querySelector('#commission-rate');
  const refundInput = root.querySelector('#commission-refund');
  const errorOutput = root.querySelector('#commission-error');
  const outputs = {
    original: root.querySelector('#commission-original'),
    reversal: root.querySelector('#commission-reversal'),
    remaining: root.querySelector('#commission-remaining')
  };
  const inputs = [netInput, rateInput, refundInput];
  const money = value => `NT$ ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)}`;

  function updateCalculator() {
    const net = parseHundredths(netInput.value);
    const rate = parseHundredths(rateInput.value);
    const refund = parseHundredths(refundInput.value);
    const validNet = net !== null && net >= 0 && net <= 9999999999;
    const validRate = rate !== null && rate >= 0 && rate <= 10000;
    const validRefund = refund !== null && refund >= 0 && refund <= 9999999999;
    inputs.forEach(input => input.removeAttribute('aria-invalid'));
    netInput.setAttribute('aria-invalid', String(!validNet));
    rateInput.setAttribute('aria-invalid', String(!validRate));
    refundInput.setAttribute('aria-invalid', String(!validRefund || (validNet && refund > net)));
    refundInput.max = validNet ? (net / 100).toFixed(2) : '99999999.99';
    let error = '';
    if (!validNet || !validRate || !validRefund) error = 'invalidNumber';
    else if (refund > net) error = 'refundTooLarge';
    errorOutput.textContent = error ? copy(error) : '';
    if (error) {
      Object.values(outputs).forEach(output => { output.textContent = '—'; });
      return;
    }
    const result = calculateCommission(net, rate, refund);
    for (const [key, output] of Object.entries(outputs)) output.textContent = money(result[key]);
  }
  inputs.forEach(input => input.addEventListener('input', updateCalculator));
  updateCalculator();

  // The shared translator owns all displayed copy; reread translated templates
  // when the document language changes, including dynamic validation messages.
  const languageObserver = new MutationObserver(() => {
    queueMicrotask(() => {
      if (formStatusKey) formStatus.textContent = copy(formStatusKey);
      updateCalculator();
      for (const name of ['name', 'focus', 'social']) form.elements.namedItem(name).setCustomValidity('');
    });
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('.partners-page');
  if (root) initPartnersPage(root);
}
