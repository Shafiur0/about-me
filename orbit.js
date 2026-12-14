// A perspective ring of photos. The front photograph is also a link to the lightbox.
(() => {
  'use strict';
  const root = document.documentElement;
  const gallery = document.querySelector('.sculpture');
  const stage = gallery.querySelector('.art-stage');
  const scene = gallery.querySelector('.photo-scene');
  const reel = scene.querySelector('.photo-reel');
  const slides = [...reel.querySelectorAll('a')];
  const marks = gallery.querySelector('.reel-index');
  const pause = gallery.querySelector('.motion');
  const count = slides.length;
  const dots = slides.map(() => marks.appendChild(document.createElement('i')));
  const modulo = n => ((n % count) + count) % count;
  const distance = n => modulo(n + count / 2) - count / 2;
  const clamp = n => Math.max(0, Math.min(n, 1));
  const paused = () => root.classList.contains('paused');
  let size, top, active = -1, position = 0, target = 0;
  let visible = false, hovering = false, drag, blockClick = false;
  let autoTimer, scrollTimer, frame = 0, lastTime, scrollFrame = 0;
  let scrollPosition = 0, scrollOrigin = 0;

  function select(index) {
    if (active === index) return;
    const focused = slides.includes(document.activeElement);
    active = index;
    if (focused) {
      slides[index].removeAttribute('aria-hidden');
      slides[index].focus({ preventScroll: true });
    }
    slides.forEach((slide,i) => {
      dots[i].classList.toggle('active', i === active);
      slide.tabIndex = i === active ? 0 : -1;
      if (i === active) {
        slide.setAttribute('aria-current', 'true');
        slide.removeAttribute('aria-hidden');
      } else {
        slide.removeAttribute('aria-current');
        slide.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function render() {
    select(modulo(Math.round(position)));
    slides.forEach((slide,i) => {
      const delta = distance(i - position);
      const depth = Math.abs(delta);
      const angle = delta * 2 * Math.PI / count;
      const x = Math.sin(angle) * size * .526;
      const z = (Math.cos(angle) - 1) * size * .49;
      const y = (1 - Math.cos(angle)) * size * .028;
      const yaw = Math.sin(angle) * 47;
      slide.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + yaw + 'deg)';
      slide.style.setProperty('--shade', .46 * clamp(depth));
      slide.style.opacity = clamp((1.74 - depth) * 1.9);
      slide.style.pointerEvents = depth < 1.4 ? '' : 'none';
    });
  }

  function tick(now) {
    const dt = Math.min(65, now - lastTime);
    lastTime = now;
    position += (target - position) * (1 - Math.exp(-dt / 155));
    const settled = Math.abs(position - target) < .001;
    if (settled) position = target;
    render();
    frame = settled ? 0 : requestAnimationFrame(tick);
  }
  function go(next) {
    target = next;
    if (paused() || !visible || drag) {
      cancelAnimationFrame(frame);
      frame = 0;
      position = target;
      render();
    } else if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function canAnimate() {
    return visible && !paused() && !scene.hidden && !document.hidden && !document.querySelector('dialog[open]');
  }
  function autoplay() {
    clearTimeout(autoTimer);
    if (canAnimate() && !drag && !hovering && !reel.querySelector(':focus-visible')) {
      autoTimer = setTimeout(() => step(1), 5200);
    }
  }
  function step(by) {
    clearTimeout(scrollTimer);
    const next = Math.round(target) + by;
    scrollOrigin = next - Math.round(scrollPosition);
    go(next);
    autoplay();
  }
  gallery.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  reel.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') step(1);
    else if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === ' ') pause.click();
    else return;
    event.preventDefault();
  });
  reel.addEventListener('pointerenter', event => {
    hovering = event.pointerType === 'mouse';
    autoplay();
  });
  reel.addEventListener('pointerleave', () => { hovering = false; autoplay(); });
  reel.addEventListener('focusin', () => queueMicrotask(autoplay));
  reel.addEventListener('focusout', () => queueMicrotask(autoplay));
  reel.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    else hovering = false;
    clearTimeout(scrollTimer);
    blockClick = false;
    drag = { id: event.pointerId, x: event.clientX, position };
    go(position);
    autoplay();
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    if (!blockClick && Math.abs(dx) < 6) return;
    if (!blockClick) {
      if (!event.buttons) { release(event); return; }
      blockClick = true;
      reel.setPointerCapture(event.pointerId);
      reel.classList.add('dragging');
    }
    go(drag.position - dx / (size * .4));
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    const start = drag.position;
    drag = null;
    reel.classList.remove('dragging');
    const change = position - start;
    const advance = Math.abs(change) > .23 && Math.abs(change) < .5;
    go(Math.round(advance ? start + Math.sign(change) : position));
    scrollOrigin = target - Math.round(scrollPosition);
    autoplay();
  }
  window.addEventListener('pointerup', release);
  // Touch begins with implicit capture on the link before the reel takes over.
  reel.addEventListener('lostpointercapture', event => {
    if (event.target === reel) release(event);
  });
  window.addEventListener('pointercancel', release);
  reel.addEventListener('click', event => {
    const index = slides.indexOf(event.target.closest('a'));
    if ((!event.detail || !blockClick) && index === active) return;
    event.preventDefault();
    event.stopPropagation();
    if (!blockClick && index !== -1) step(distance(index - active));
    blockClick = false;
  });

  // Scrub the ring as it exits the viewport. Let the browser handle page scrolling.
  function scrollOffset() {
    const begin = Math.max(0, top - size * .8);
    return clamp((scrollY - begin) / (size * 1.12)) * 3;
  }
  function scrub() {
    scrollFrame = 0;
    const offset = scrollOffset();
    const delta = offset - scrollPosition;
    scrollPosition = offset;
    if (!delta || !canAnimate() || drag || reel.querySelector(':focus-visible')) return;
    go(scrollOrigin + offset);
    clearTimeout(autoTimer);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      go(Math.round(target));
      autoplay();
    }, 180);
  }
  function measure() {
    if (scene.hidden) return;
    size = reel.offsetWidth;
    top = gallery.getBoundingClientRect().top + scrollY + stage.offsetTop;
    scrollPosition = scrollOffset();
    scrollOrigin = Math.round(target) - Math.round(scrollPosition);
    reel.style.setProperty('--perspective', size * 1.58 + 'px');
    render();
  }
  function sync() {
    if (!canAnimate()) {
      clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      frame = 0;
      target = position = Math.round(position);
      render();
    }
    autoplay();
  }
  new ResizeObserver(measure).observe(reel);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) measure();
    sync();
  }).observe(scene);
  const watch = new MutationObserver(() => {
    if (canAnimate()) measure();
    sync();
  });
  watch.observe(root, { attributeFilter: ['class'] });
  watch.observe(scene, { attributeFilter: ['hidden'] });
  document.querySelectorAll('dialog').forEach(dialog => watch.observe(dialog, { attributeFilter: ['open'] }));
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('scroll', () => {
    if (visible && !scrollFrame) scrollFrame = requestAnimationFrame(scrub);
  }, { passive: true });
  measure();
})();
