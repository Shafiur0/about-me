(() => {
  const ribbon = document.querySelector('.skills-ribbon');
  if (!ribbon) return;
  const list = ribbon.querySelector('ul');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  list.after(copy);
  ribbon.classList.add('rolling');

  const toggle = ribbon.querySelector('button');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const stopped = ribbon.classList.toggle('stopped');
    toggle.querySelector('use').setAttribute('href', stopped ? '#play' : '#pause');
    toggle.setAttribute('aria-label', stopped ? 'Resume skill logos' : 'Pause skill logos');
  });
})();
