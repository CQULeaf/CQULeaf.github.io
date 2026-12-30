/* ============================================
   Table of Contents Generator & Highlighter
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
  const tocContent = document.getElementById('toc-content');
  const blogPost = document.querySelector('.blog-post');

  if (!tocContent || !blogPost) return;

  const sidebar = document.getElementById('toc-sidebar');
  const headings = blogPost.querySelectorAll('h2, h3, h4');
  if (!headings.length) return;

  const links = [];
  // Create TOC list
  const tocList = document.createElement('ul');
  const parents = [];

  headings.forEach(function(heading, index) {
    // Generate ID if not present
    if (!heading.id) {
      heading.id = 'heading-' + index;
    }

    const level = parseInt(heading.tagName.substring(1));

    const li = document.createElement('li');
    li.className = 'toc-level-' + level;
    const a = document.createElement('a');
    a.href = '#' + heading.id;
    a.textContent = heading.textContent;
    a.dataset.target = heading.id;

    links.push(a);

    // Let native fragment navigation handle history and keyboard focus.
    a.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!sidebar.classList.contains('toc-fixed')) sidebar.open = false;
    });

    li.appendChild(a);
    while (parents.length && parents[parents.length - 1].level >= level) {
      parents.pop();
    }
    let list = tocList;
    if (parents.length) {
      const parent = parents[parents.length - 1].li;
      list = parent.querySelector('ul');
      if (!list) {
        list = document.createElement('ul');
        parent.appendChild(list);
      }
    }
    list.appendChild(li);
    parents.push({ level, li });
  });

  tocContent.appendChild(tocList);

  sidebar.hidden = false;

  let active = null;
  let topOffset;
  function highlight() {
    let next = null;
    if (blogPost.getBoundingClientRect().bottom > topOffset) {
      for (let i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top > topOffset) break;
        next = links[i];
      }
    }
    if (active === next) return;
    if (active) {
      active.classList.remove('active');
      active.removeAttribute('aria-current');
    }
    active = next;
    if (active) {
      active.classList.add('active');
      active.setAttribute('aria-current', 'location');
      if (sidebar.open && sidebar.classList.contains('toc-fixed')) {
        const item = active.getBoundingClientRect();
        const box = sidebar.getBoundingClientRect();
        if (item.top < box.top) sidebar.scrollTop += item.top - box.top;
        if (item.bottom > box.bottom) sidebar.scrollTop += item.bottom - box.bottom;
      }
    }
  }

  function layout() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const gutter = blogPost.getBoundingClientRect().left;
    // Keep one rem clear on both sides of the 16rem panel.
    const fixed = gutter >= 18 * rem;
    if (fixed !== sidebar.classList.contains('toc-fixed')) {
      sidebar.classList.toggle('toc-fixed', fixed);
      sidebar.open = fixed;
    }
    sidebar.style.left = fixed ? (gutter - 17 * rem) + 'px' : '';
    topOffset = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + rem / 2;
    highlight();
  }

  layout();
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  window.addEventListener('hashchange', highlight);
  window.addEventListener('scroll', highlight, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(layout).observe(blogPost);
  }
});
