// Highlight and copy locally. The original pre/code pair works without JavaScript.
(function () {
  if (window.Prism) Prism.highlightAll();
  const zh = document.documentElement.lang.startsWith('zh');
  for (const code of document.querySelectorAll('.blog-post pre > code')) {
    const pre = code.parentNode;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    const tools = document.createElement('div');
    tools.className = 'code-tools';

    const language = code.className.match(/(?:^|\s)language-([\w-]+)/);
    const label = document.createElement('span');
    label.textContent = language ? language[1] : '';
    tools.append(label);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', zh ? 'Copy · 复制代码' : 'Copy code to clipboard');
    const status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = zh ? '已复制' : 'Copied!';
        button.textContent = 'Copied!';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = zh ? '请手动复制选中的代码' : 'Copy the selected code manually';
        button.textContent = 'Error';
      }
      reset = setTimeout(() => {
        status.textContent = '';
        button.textContent = 'Copy';
      }, 2000);
    });
    tools.append(button, status);
    pre.before(wrapper);
    wrapper.append(tools, pre);
    pre.tabIndex = 0;
  }
})();
