'use strict';

const root = document.documentElement;
const one = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
root.classList.add('js');

function setupTheme() {
  const button = one('.mode');
  const color = one('meta[name="theme-color"]');
  function update() {
    const dark = root.dataset.theme === 'dark';
    one('use', button).setAttribute('href', dark ? '#sun' : '#moon');
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    color.content = getComputedStyle(root).getPropertyValue('--paper').trim();
  }
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('shafim-appearance', root.dataset.theme); } catch { /* Use this session only. */ }
    update();
  });
  update();
}

function setupNavigation() {
  const nav = one('#primary-nav');
  const more = one('.more-nav');
  const toggle = one('.menu-toggle');
  const links = all('a[href^="#"]', nav);
  const mobile = matchMedia('(max-width: 880px)');
  function menu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    one('use', toggle).setAttribute('href', open ? '#close' : '#menu');
    if (!open) more.open = false;
  }
  toggle.addEventListener('click', () => {
    menu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) links[0].focus({ preventScroll: true });
  });
  mobile.addEventListener('change', () => menu(false));
  document.addEventListener('click', event => {
    if (!more.contains(event.target)) more.open = false;
    if (toggle.contains(event.target)) return;
    if (!nav.contains(event.target) || event.target.closest('a')) menu(false);
  });
  document.addEventListener('focusin', event => {
    if (!more.contains(event.target)) more.open = false;
    if (!nav.contains(event.target) && !toggle.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (more.open) {
      more.open = false;
      one('summary', more).focus();
    } else if (nav.classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });

  const contact = one('.header-actions a');
  const sections = [...links, contact].map(link => [link, one(link.hash)]);
  const archive = one('.archive');
  const header = one('.site-header');
  let current;
  function selectCurrent() {
    header.classList.toggle('scrolled', scrollY > 28);
    const marker = header.offsetHeight + 48;
    const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
    const inArchive = archive.getBoundingClientRect().top <= marker;
    let next = null;
    let nearest = -Infinity;
    for (const [link, section] of sections) {
      const { top } = section.getBoundingClientRect();
      if (top > marker || top < nearest) continue;
      if (inArchive && !more.contains(link) && link !== contact) continue;
      if (section.matches('.collection:not([open])')) continue;
      next = link;
      nearest = top;
    }
    if (bottom) next = contact;
    more.classList.toggle('current', next !== contact && (inArchive || more.contains(next)));
    if (current === next) return;
    for (const [link] of sections) link.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }
  selectCurrent();
  window.addEventListener('scroll', selectCurrent, { passive: true });
  window.addEventListener('resize', selectCurrent);
  archive.addEventListener('animationend', event => {
    if (event.target === archive) selectCurrent();
  });
  document.addEventListener('toggle', selectCurrent, true);
}

function setupClock() {
  const clock = document.createElement('time');
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', hour12: true
  });
  function tick() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = time.format(now);
  }
  tick();
  one('.location').append(clock);
  window.setInterval(tick, 15000);
}

// A section stays readable without JavaScript. Filtering only changes what is shown.
function setupFilters(scope, selector, { limit = Infinity, status, empty } = {}) {
  const buttons = all('[data-filter]', scope);
  const input = one('input[type="search"]', scope);
  const items = all(selector, scope);
  const terms = input ? items.map(item => [
    item.dataset.categories, item.dataset.keywords, ...all('h3, p, li', item).map(node => node.textContent)
  ].join(' ').toLowerCase()) : [];
  let category = 'all';
  let max = limit;
  function render() {
    const words = input?.value.trim().toLowerCase().split(/\s+/) || [];
    let count = 0;
    items.forEach((item, i) => {
      const match = category === 'all' || item.dataset.categories.split(' ').includes(category);
      item.hidden = i >= max || !match || !words.every(word => terms[i].includes(word));
      if (!item.hidden) count++;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(category === button.dataset.filter)));
    if (status) status.textContent = count + ' of ' + items.length + ' projects shown';
    if (empty) empty.hidden = count !== 0;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    render();
  }));
  input?.addEventListener('input', render);
  render();
  return function reset(newLimit = Infinity) {
    category = 'all';
    max = newLimit;
    if (input) input.value = '';
    render();
  };
}

function setupProjects() {
  const section = one('#projects');
  const grid = one('#projects-grid');
  const story = one('#project-story');
  const featured = typeof story.showModal === 'function';
  if (featured) {
    grid.classList.add('featured');
    const visual = one('.story-visual', story);
    const copy = one('.story-text', story);
    for (const button of all('.open-story', grid)) {
      const project = button.closest('.project');
      const name = one('h3', project).textContent;
      button.setAttribute('aria-label', 'View project details for ' + name);
      button.addEventListener('click', () => {
        const heading = document.createElement('h2');
        heading.id = 'story-title';
        heading.textContent = name;
        const photo = one('.project-preview img', project).cloneNode();
        photo.loading = 'eager';
        visual.replaceChildren(photo);
        const links = one('.project-links', project).cloneNode(true);
        one('button', links).remove();
        const notes = all('.project-notes p', project).map(p => p.cloneNode(true));
        copy.replaceChildren(one('.project-kind', project).cloneNode(true), heading,
          one('ul', project).cloneNode(true), ...notes, links);
        story.dataset.project = project.id;
        story.showModal();
        story.scrollTop = 0;
      });
    }
    one('button', story).addEventListener('click', () => story.close());
    story.addEventListener('click', event => {
      if (event.target === story) story.close();
    });
  }
  const toolbar = one('#project-filters');
  const toggle = one('.all-projects');
  const label = one('span', toggle);
  const title = one('#projects-title');
  const count = all('.project', section).length;
  const reset = setupFilters(section, '.project', {
    limit: 3, status: one('#project-status'), empty: one('.empty-results')
  });
  function expand(showAll) {
    toolbar.hidden = !showAll;
    toggle.setAttribute('aria-expanded', String(showAll));
    grid.classList.toggle('featured', featured && !showAll);
    title.firstChild.nodeValue = showAll ? 'All ' : 'Selected ';
    label.textContent = showAll ? 'Show selected' : 'View all ' + count + ' projects';
    one('use', toggle).setAttribute('href', showAll ? '#close' : '#right');
    reset(showAll ? Infinity : 3);
  }
  toggle.addEventListener('click', () => expand(toolbar.hidden));
  one('.empty-results button')?.addEventListener('click', () => {
    reset();
    one('input', toolbar).focus();
  });
  return function revealProject(target) {
    if (target.matches('.project') && target.hidden) expand(true);
  };
}

// Open collections and reveal filtered items before the browser scrolls to a bookmark.
function setupBookmarks(revealProject) {
  const resetCertificates = setupFilters(one('#certificates'), '.certificate');
  setupFilters(one('#badges'), '.badge');
  setupFilters(one('#memories'), '.photo-grid a');

  // Keep one collection open and return to its cover when the reader closes it.
  const covers = all('.collection-tile');
  const collections = all('.collection');
  for (const section of collections) {
    const summary = one('summary', section);
    const cover = covers.find(link => link.hash === '#' + section.id);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'text-action collection-back';
    close.innerHTML = '<svg class="icon back" aria-hidden="true"><use href="#down"/></svg> Back to collections';
    section.append(close);
    function collapse(event) {
      event.preventDefault();
      section.open = false;
      history.replaceState(null, '', '#explore');
      one('#explore').scrollIntoView();
      cover.focus({preventScroll: true});
    }
    close.addEventListener('click', collapse);
    summary.addEventListener('click', collapse);
    section.addEventListener('toggle', () => cover.setAttribute('aria-expanded', String(section.open)));
  }

  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const collection = target.closest('.collection');
    if (collection || hash === '#explore') {
      for (const section of collections) section.open = section === collection;
    }
    if (target.matches('.certificate') && target.hidden) resetCertificates();
    revealProject(target);
    return target;
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    reveal(link.hash);
  });
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    const wasHidden = target?.hidden || target?.closest('.collection:not([open])');
    reveal(location.hash);
    if (wasHidden) target.scrollIntoView();
  });
  const initial = reveal(location.hash);
  if (initial) requestAnimationFrame(() => initial.scrollIntoView({ behavior: 'instant' }));
}

function setupAboutGallery() {
  const gallery = one('.about-gallery');
  const toggle = one('.orb-toggle', gallery);
  const group = one('#about-photos', gallery);
  const photos = all('a', group);
  const hint = one('.orb-hint', gallery);

  function split(open) {
    if (!open && group.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    group.inert = !open;
    hint.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Merge photos' : 'Split into ' + photos.length + ' photos');
    toggle.title = open ? 'Merge photos' : '';
  }

  split(false);
  toggle.addEventListener('click', () => split(group.inert));
  gallery.addEventListener('keydown', event => {
    if (group.inert || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      split(false);
      return;
    }
    const current = photos.indexOf(event.target);
    const last = photos.length - 1;
    const destinations = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current <= 0 ? last : current - 1,
      Home: 0, End: last
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    photos[destinations[event.key]].focus({ preventScroll: true });
  });
}

// Start at the clicked sphere and reveal the uncropped photograph as it grows.
function expandAboutPhoto(link, image) {
  if (root.classList.contains('paused') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const source = link.getBoundingClientRect();
  const frame = image.getBoundingClientRect();
  const thumb = one('img', link);
  const ratio = thumb.naturalWidth / thumb.naturalHeight;
  if (!ratio || !frame.width || !image.animate) return;
  const width = Math.min(frame.width, frame.height * ratio);
  const height = width / ratio;
  const diameter = Math.min(width, height);
  const scale = source.width / diameter;
  const [px, py] = getComputedStyle(thumb).objectPosition.split(' ').map(parseFloat);
  const dx = (width - diameter) * (px / 100 - .5);
  const dy = (height - diameter) * (py / 100 - .5);
  const x = source.x + source.width / 2 - frame.x - frame.width / 2 - dx * scale;
  const y = source.y + source.height / 2 - frame.y - frame.height / 2 - dy * scale;
  const h = (frame.height - diameter) / 2;
  const w = (frame.width - diameter) / 2;
  image.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${h + dy}px ${w - dx}px ${h - dy}px ${w + dx}px round ${diameter / 2}px)` },
    { transform: 'none', clipPath: `inset(${(frame.height - height) / 2}px ${(frame.width - width) / 2}px round 0px)` }
  ], { duration: 430, easing: 'cubic-bezier(.17,.8,.28,1)' });
}

function setupViewer() {
  const dialog = one('#viewer');
  if (typeof dialog.showModal !== 'function') return;
  const stage = one('#viewer-stage');
  const caption = one('#viewer-caption');
  const count = one('#viewer-count');
  const original = one('#viewer-original');
  const prev = one('[data-prev]', dialog);
  const next = one('[data-next]', dialog);
  let group = [];
  let index = 0;

  function display(position) {
    index = (position + group.length) % group.length;
    const item = group[index];
    const video = item.dataset.video;
    const title = item.dataset.caption || item.textContent.trim();
    caption.textContent = title;
    original.href = item.href;
    one('span', original).textContent = video ? 'Watch on YouTube' : 'Open original';
    prev.hidden = next.hidden = group.length < 2;
    count.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
    if (video) {
      const frame = document.createElement('iframe');
      frame.title = title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + video + '?autoplay=1&rel=0';
      stage.replaceChildren(frame);
    } else {
      const image = new Image();
      image.alt = one('img', item)?.alt || title;
      image.src = item.href;
      stage.replaceChildren(image);
    }
  }

  // The knot has its own order and also includes memories outside the grid.
  one('#knot').addEventListener('open-album', ({ detail }) => {
    const links = all('a[data-view="photos"], a[data-view="crew"]');
    group = detail.photos.map(({src, caption}) => {
      const link = links.find(item => item.getAttribute('href') === src);
      if (link) return link;
      const extra = document.createElement('a');
      extra.href = src;
      extra.dataset.caption = caption || 'Photo from my collection';
      return extra;
    });
    display(detail.index);
    dialog.showModal();
  });

  document.addEventListener('click', event => {
    let item = event.target.closest('a[data-view], a[data-video]');
    if (!item || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (item.dataset.view === 'project') item = one('.project-preview', item.closest('.project'));
    group = item.dataset.video ? [item] : all('a[data-view]').filter(link =>
      item.dataset.view === link.dataset.view && !link.closest('[hidden]')
    );
    display(group.indexOf(item));
    dialog.showModal();
    if (item.dataset.view === 'about') expandAboutPhoto(item, stage.firstElementChild);
  });
  one('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === stage) dialog.close();
  });
  dialog.addEventListener('close', () => {
    stage.replaceChildren();
    group = [];
  });
  prev.addEventListener('click', () => display(index - 1));
  next.addEventListener('click', () => display(index + 1));
  dialog.addEventListener('keydown', event => {
    if (group.length < 2) return;
    if (event.key === 'ArrowRight') display(index + 1);
    if (event.key === 'ArrowLeft') display(index - 1);
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start || group.length < 2) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) display(index + (dx < 0 ? 1 : -1));
    start = null;
  }, { passive: true });
}

function setupContact() {
  const email = one('.email-line a');
  const button = one('#copy-email');
  const result = one('#copy-result');
  const form = one('#contact-form');
  const status = one('.draft-status');
  const message = form.elements.message;
  const count = one('.message-count', form);
  function updateCount() {
    count.textContent = message.value.length + ' / ' + message.maxLength;
  }
  updateCount();
  message.addEventListener('input', updateCount);
  window.addEventListener('pageshow', updateCount);
  let timeout;
  button.addEventListener('click', async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(email.textContent);
      result.textContent = 'Email copied';
      one('use', button).setAttribute('href', '#check');
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      result.textContent = 'Email selected. Use Copy to save it.';
    }
    timeout = setTimeout(() => {
      result.textContent = '';
      one('use', button).setAttribute('href', '#copy');
    }, 3000);
  });
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const { name, email: sender } = form.elements;
    if (name.value.trim().length < 2) name.setCustomValidity('Please enter your name.');
    if (message.value.trim().length < 10) message.setCustomValidity('Please write at least 10 characters.');
    if (!form.reportValidity()) return;
    const subject = 'Portfolio message from ' + name.value.trim();
    const body = message.value.trim() + '\n\n' + name.value.trim() + '\n' + sender.value.trim();
    status.textContent = 'If no email app opens, you can copy my address above. Your message is still here.';
    window.location.href = email.href + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}

function setupWaveLights(motion, enabled) {
  const wave = one('.contact-waves');
  const orb = one('#wave-orb', wave);
  const layer = one('.contact-sparks', wave);
  const animations = [];
  // Undo the wave's non-uniform stretching so every orb stays round.
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const scale = Math.min(1, Math.max(.62, width / 1000));
    const box = wave.viewBox.baseVal;
    orb.setAttribute('transform', `scale(${scale * box.width / width} ${scale * box.height / height})`);
  }).observe(wave);

  for (const path of all('path[id]', wave)) {
    const length = path.getTotalLength();
    const start = path.getPointAtLength(0).x;
    const end = path.getPointAtLength(length).x;
    // Time by horizontal position so different curve lengths never cause drift.
    const frames = Array.from({ length: 121 }, (_, i) => {
      const { x, y } = path.getPointAtLength(length * i / 120);
      return { offset: (x - start) / (end - start), transform: `translate(${x}px, ${y}px)` };
    });
    for (let i = 0; i < 3; i++) {
      const ball = document.createElementNS(wave.namespaceURI, 'use');
      ball.setAttribute('href', '#wave-orb');
      layer.append(ball);
      const animation = ball.animate(frames, { duration: 12000, iterations: Infinity });
      animation.currentTime = 850 + i * 4000;
      animations.push(animation);
    }
  }
  let visible = false;
  function sync() {
    const running = visible && !document.hidden && enabled();
    for (const animation of animations) running ? animation.play() : animation.pause();
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(wave);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  sync();
}

function setupEffects() {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const enabled = () => motion.matches && !root.classList.contains('paused');
  setupWaveLights(motion, enabled);

  // The first strike starts in CSS. Automatic and manual replays share one guard.
  const brand = one('.brand');
  function finishStrike(event) {
    if (event.animationName === 'mark-reveal') brand.classList.remove('is-striking', 'is-replay');
  }
  function replayStrike() {
    if (document.hidden || !enabled() || brand.classList.contains('is-striking')) return;
    brand.classList.add('is-striking', 'is-replay');
  }
  brand.addEventListener('animationend', finishStrike);
  brand.addEventListener('animationcancel', finishStrike);
  brand.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') replayStrike();
  });
  brand.addEventListener('click', replayStrike);
  window.setInterval(replayStrike, 3000);
  // A slow deferred script may have missed the first animationend event.
  if (!enabled() || !one('img', brand).getAnimations?.().length) brand.classList.remove('is-striking');

  if ('IntersectionObserver' in window) {
    // Start the footer sequence from the first bolt each time it comes into view.
    const footerMark = one('.footer-mark');
    let inView = false;
    const syncFooter = () => footerMark.classList.toggle('is-charging', inView && !document.hidden);
    const footerObserver = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .8;
      syncFooter();
    }, { threshold: .8 });
    footerObserver.observe(footerMark);
    document.addEventListener('visibilitychange', syncFooter);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (enabled() && entry.boundingClientRect.top > 0) entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 18px' });
    all('.section-heading, .projects-grid, .about-layout, #skills, .highlights, .archive, .contact-grid').forEach(element => observer.observe(element));
  }

  const halo = document.createElement('div');
  halo.className = 'pointer-halo';
  halo.setAttribute('aria-hidden', 'true');
  document.body.append(halo);
  let active, frame, x, y, over, hide;
  function resetTilt() {
    if (!active) return;
    for (const name of ['--rx','--ry','--x','--y']) active.style.removeProperty(name);
    active = null;
  }
  function reset() {
    resetTilt();
    cancelAnimationFrame(frame);
    frame = 0;
    halo.classList.remove('visible');
  }
  function paint() {
    frame = 0;
    const card = over.closest('.project');
    if (active !== card) resetTilt();
    if (card) {
      active = card;
      const box = card.getBoundingClientRect();
      const dx = (x - box.left) / box.width;
      const dy = (y - box.top) / box.height;
      card.style.setProperty('--rx', (0.5 - dy) * 7 + 'deg');
      card.style.setProperty('--ry', (dx - 0.5) * 8 + 'deg');
      card.style.setProperty('--x', dx * 100 + '%');
      card.style.setProperty('--y', dy * 100 + '%');
    }
    const link = over.closest('a,button,summary');
    halo.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (link ? 1.45 : 1) + ')';
    halo.classList.toggle('over', !!link);
    halo.classList.toggle('visible', !over.closest('input,textarea,dialog,#knot,.photo-scene'));
    clearTimeout(hide);
    hide = setTimeout(() => halo.classList.remove('visible'), 1100);
  }
  document.addEventListener('pointermove', event => {
    if (!pointer.matches || !enabled() || event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    over = event.target;
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  root.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', reset, { passive: true });
  motion.addEventListener('change', reset);
  if (/Mac|iPhone|iPad/.test(navigator.platform)) one('.command-trigger kbd').textContent = '⌘';
}

setupTheme();
setupClock();
setupBookmarks(setupProjects());
setupNavigation();
setupAboutGallery();
setupViewer();
setupContact();
setupEffects();
one('#year').textContent = new Date().getFullYear();
