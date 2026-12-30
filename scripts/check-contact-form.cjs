// Run with node scripts/check-contact-form.cjs. No requests leave this process.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync(__dirname + '/../assets/js/contact-form.js', 'utf8');

async function check(outcome) {
  const listeners = {};
  const message = { value: 'Draft', maxLength: 500, addEventListener() {} };
  const label = { textContent: 'Send' };
  const button = { querySelector: () => label };
  const status = {};
  const counter = {};
  const alternative = {};
  const form = {
    action: 'https://example.invalid/',
    elements: { content: message },
    dataset: { sending: 'busy', success: 'sent', error: 'failed', network: 'offline', timeout: 'timeout' },
    querySelector: () => button,
    querySelectorAll: () => [message],
    addEventListener(event, fn) { listeners[event] = fn; },
    reset() { message.value = ''; }
  };
  const ids = {
    'contact-form': form, 'contact-count': counter,
    'contact-status': status, 'contact-alternative': alternative
  };
  let calls = 0;
  let expire;
  async function fetch(url, options) {
    calls++;
    assert.equal(url, form.action);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Accept, 'application/json');
    if (outcome === 'offline') throw new TypeError('offline');
    if (outcome === 'timeout') {
      return new Promise((resolve, reject) => {
        options.signal.addEventListener('abort', () => reject(options.signal.reason));
      });
    }
    return { ok: outcome === 'sent', json: async () => ({ ok: true }) };
  }

  vm.runInNewContext(script, {
    document: { getElementById: id => ids[id] },
    window: { fetch, AbortController }, fetch, AbortController, FormData: class {},
    setTimeout(fn) { expire = fn; },
    clearTimeout() { expire = null; }
  });

  const event = { preventDefault() {} };
  const request = listeners.submit(event);
  assert.equal(button.disabled, true);
  assert.equal(message.readOnly, true);
  assert.equal(label.textContent, 'busy');
  const duplicate = listeners.submit(event);
  assert.equal(calls, 1);
  if (outcome === 'timeout') expire();
  await Promise.all([request, duplicate]);
  assert.equal(expire, null);
  assert.equal(button.disabled, false);
  assert.equal(message.readOnly, false);
  assert.equal(label.textContent, 'Send');
  assert.equal(status.textContent, outcome);
  assert.equal(alternative.hidden, outcome === 'sent');
  assert.equal(message.value, outcome === 'sent' ? '' : 'Draft');
  assert.equal(counter.textContent, outcome === 'sent' ? '0/500' : '5/500');
  listeners.input();
  assert.equal(status.textContent, '');
}

(async () => {
  for (const result of ['sent', 'failed', 'offline', 'timeout']) await check(result);
  console.log('Contact form OK: success, rejection, offline, timeout, duplicate submit and draft preservation.');
})();
