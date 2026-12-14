(() => {
  'use strict';

  const dialog = document.createElement('dialog');
  const triggers = document.querySelectorAll('.command-trigger');
  if (!dialog.showModal) {
    triggers.forEach(button => { button.hidden = true; });
    return;
  }

  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  dialog.id = 'command-palette';
  dialog.setAttribute('aria-label', 'Command palette');
  dialog.innerHTML = `
    <div class="palette-search">
      ${icon('search')}
      <input type="text" role="combobox" aria-label="Search the portfolio" aria-autocomplete="list"
        aria-controls="palette-results" aria-expanded="true" placeholder="Search projects, pages, and more…"
        autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" autofocus>
      <button type="button" aria-label="Close command palette"><kbd>Esc</kbd>${icon('close')}</button>
    </div>
    <div id="palette-results" role="listbox" aria-label="Results"></div>
    <p class="palette-empty" role="status" hidden>No matches found. Try a project name or skill.</p>
    <div class="palette-hints" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Open</span>
    </div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#palette-results');
  const empty = dialog.querySelector('.palette-empty');
  const entries = [];

  // Real links let the page's bookmark handler open collections and reveal filtered projects.
  function add(label, href, kind, keywords = '', symbol = 'right') {
    if (!href) return;
    const action = typeof href === 'function';
    const link = document.createElement(action ? 'button' : 'a');
    if (action) {
      link.type = 'button';
      link.addEventListener('click', href);
    } else if (href instanceof HTMLAnchorElement) {
      link.href = href.href;
      link.target = href.target;
      link.rel = href.rel;
    } else link.href = href;
    link.id = 'command-' + entries.length;
    link.tabIndex = -1;
    link.setAttribute('role', 'option');
    link.setAttribute('aria-selected', 'false');
    link.innerHTML = '<span></span><small></small>' + icon(symbol);
    link.querySelector('span').textContent = label;
    link.querySelector('small').textContent = kind;
    entries.push({ link, title: label.toLowerCase(), text: [label, kind, keywords].join(' ').toLowerCase() });
  }

  add('Home', '#home', 'Page', 'start top shafim');
  add('Projects', '#projects', 'Page', 'work portfolio');
  add('About me', '#biography', 'Page', 'bio education');
  add('Technical skills', '#skills', 'Page', 'technology stack');
  add('Timeline', '#achievements', 'Page', 'experience highlights achievements awards');
  add('Contact', '#contact', 'Page', 'talk message');
  add('View CV', document.querySelector('a.hero-cv[href]'), 'Action', 'resume résumé pdf Google Drive download', 'up-right');
  const email = document.querySelector('a[href^="mailto:"]')?.getAttribute('href');
  add('Email Shafim', email, 'Action', email, 'email');
  const mode = document.querySelector('.mode');
  if (mode) add('Toggle theme', () => mode.click(), 'Action', 'light dark mode appearance', 'sun');

  for (const section of document.querySelectorAll('.collection[id]')) {
    const title = section.querySelector('summary h3').textContent.replace(/\s*\d+\s*$/, '');
    add(title, '#' + section.id, 'Archive', section.id);
  }
  for (const project of document.querySelectorAll('.project[id]')) {
    const tags = [...project.querySelectorAll('li')].map(tag => tag.textContent);
    add(project.querySelector('h3').textContent, '#' + project.id, 'Project',
      [project.dataset.keywords, project.dataset.categories, ...tags].join(' '));
  }
  for (const certificate of document.querySelectorAll('.certificate[id]')) {
    add(certificate.querySelector('h4').textContent, '#' + certificate.id, 'Certificate', certificate.querySelector('p')?.textContent);
  }

  let matches = [];
  let selected;
  function select(link, scroll = true) {
    selected?.setAttribute('aria-selected', 'false');
    selected = link;
    if (!selected) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    selected.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', selected.id);
    if (scroll) selected.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  function search() {
    const query = input.value.toLowerCase().trim();
    const words = query.split(/\s+/);
    matches = entries
      .filter(({ text }) => words.every(word => word.length === 2 ? text.split(/[^\p{L}\d]+/u).some(part => part.startsWith(word)) : text.includes(word)))
      .sort((a, b) => b.title.startsWith(query) - a.title.startsWith(query))
      .map(entry => entry.link);
    results.replaceChildren(...matches);
    results.scrollTop = 0;
    empty.hidden = !!matches.length;
    select(matches[0], false);
  }
  function open() {
    if (document.querySelector('dialog[open]')) return;
    input.value = '';
    dialog.showModal();
    search();
    input.focus({ preventScroll: true });
  }
  triggers.forEach(button => {
    button.setAttribute('aria-controls', dialog.id);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');
    button.addEventListener('click', open);
  });
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (!event.repeat) dialog.open ? dialog.close() : open();
  });
  input.addEventListener('input', search);
  input.addEventListener('keydown', event => {
    if (!selected || event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      selected.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = matches.indexOf(selected) + (event.key === 'ArrowDown' ? 1 : -1);
      select(matches[(next + matches.length) % matches.length]);
    }
  });
  results.addEventListener('pointermove', event => {
    const link = event.target.closest('[role="option"]');
    if (event.pointerType === 'mouse' && link && link !== selected) select(link, false);
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('button, a')) dialog.close();
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
})();
