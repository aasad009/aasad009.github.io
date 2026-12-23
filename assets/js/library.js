(() => {
  'use strict';
  const menu = document.querySelector('.compact-menu');
  if (menu) {
    document.addEventListener('click', event => {
      if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (menu.open && event.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
  }
  const root = document.querySelector('[data-archive]');
  if (!root) return;

  const fa = document.documentElement.lang === 'fa';
  const form = root.querySelector('.finder');
  const query = form.elements.q;
  const output = root.querySelector('output');
  const empty = root.querySelector('.no-results');
  const filterButtons = [...form.querySelectorAll('[data-filter]')];
  const language = document.querySelector('.language-switch');
  const normalize = text => text.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15))
    .replace(/[^\p{L}\p{N}]+/gu, '');
  const entries = [...root.querySelectorAll('[data-library-item]')].map(el => ({
    el, text: normalize(el.dataset.search + ' ' + el.textContent)
  }));
  let topic = '';
  function update(sync) {
    const terms = query.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    let count = 0;
    for (const {el, text} of entries) {
      el.hidden = (topic && el.dataset.topic !== topic) || !terms.every(term => text.includes(term));
      if (!el.hidden) count++;
    }
    filterButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === topic)));
    output.textContent = fa ? count.toLocaleString('fa-IR') + ' مطلب' : count + (count === 1 ? ' result' : ' results');
    empty.hidden = count > 0;
    const url = new URL(location.href);
    if (sync) {
      url.hash = '';
      if (topic) url.searchParams.set('topic', topic); else url.searchParams.delete('topic');
      if (query.value.trim()) url.searchParams.set('q', query.value.trim()); else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
    if (language) {
      const target = new URL(language.href);
      target.search = url.search;
      target.hash = url.hash;
      language.href = target.href;
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    topic = filterButtons.some(b => b.dataset.filter === params.get('topic')) ? params.get('topic') : '';
    query.value = params.get('q') || '';
    update(false);
  }
  form.hidden = false;
  query.addEventListener('input', () => update(true));
  form.addEventListener('submit', event => { event.preventDefault(); update(true); });
  form.addEventListener('reset', event => {
    event.preventDefault();
    query.value = '';
    topic = '';
    update(true);
    query.focus();
  });
  filterButtons.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.filter;
    update(true);
  }));
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
})();
