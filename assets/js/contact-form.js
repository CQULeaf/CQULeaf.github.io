(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;

  const message = form.elements.content;
  const counter = document.getElementById('contact-count');
  function updateCount() {
    counter.textContent = message.value.length + '/' + message.maxLength;
  }
  message.addEventListener('input', updateCount);
  counter.hidden = false;
  updateCount();

  // Leave the plain HTML POST available without fetch or request cancellation.
  if (!window.fetch || !window.AbortController) return;

  const submit = form.querySelector('.submit-btn');
  const label = submit.querySelector('.btn-text');
  const initialLabel = label.textContent;
  const status = document.getElementById('contact-status');
  const alternative = document.getElementById('contact-alternative');
  const fields = form.querySelectorAll('.floating-input');

  function feedback(state) {
    status.textContent = form.dataset[state] || '';
    alternative.hidden = !state || state === 'success';
  }

  form.addEventListener('input', () => feedback(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;

    const data = new FormData(form);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    feedback('');
    submit.disabled = true;
    label.textContent = form.dataset.sending;
    fields.forEach(field => { field.readOnly = true; });

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal
      });
      if (!response.ok || response.redirected) {
        feedback('error');
        return;
      }
      const result = await response.json();
      if (result.ok === false || result.errors?.length) {
        feedback('error');
        return;
      }
      form.reset();
      updateCount();
      feedback('success');
    } catch (error) {
      feedback(error.name === 'AbortError' ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
      fields.forEach(field => { field.readOnly = false; });
      submit.disabled = false;
      label.textContent = initialLabel;
    }
  });
})();
