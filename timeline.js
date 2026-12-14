(() => {
  'use strict';

  const list = document.querySelector('#achievements .highlights');
  if (!list) return;

  // Keep the original image and event anchors so previews and bookmarks still work.
  const stories = {
    'cert_14.jpg': {
      label: 'NASA Space Apps', icon: 'orbit-icon',
      text: 'With Team Delta Detectives, I built My Climate Story so students could explore 45 years of NASA climate data in Bangla.',
      action: 'Explore My Climate Story'
    },
    'achievement7.png': {
      label: 'BUP CSE Fest', icon: 'trophy',
      text: 'My teammates and I reached the final ten as Cortex Crew at the Bangladesh University of Professionals.',
      action: 'View certificate'
    },
    'achievement5.jpg': {
      label: 'IEEE ICADHI', icon: 'trophy',
      text: 'Cortex Crew took second place in the AI & Digital Health Innovations Project Showcase.',
      action: 'View event', certificate: 'certificate-2'
    },
    'achievement1.png': {
      label: 'SQA & Testing Club', icon: 'people',
      text: 'I help organize software testing workshops and hackathons for students at Daffodil International University.',
      action: 'View announcement'
    },
    'achievement2.jpg': {
      label: 'CSC CYBERWAR', icon: 'trophy',
      text: 'My team, Darktrace3, won first place in the project showcase on Cyber Security Awareness Day.',
      action: 'View event', certificate: 'certificate-1'
    },
    'cert_6.png': {
      label: 'Codetrap CP', icon: 'code',
      text: 'I placed 27th nationally in the competitive programming contest at Sylhet Engineering College on April 24, 2025.',
      action: 'View contest', certificate: 'certificate-6'
    }
  };

  const rows = Array.from(list.querySelectorAll('.highlight'));
  const icon = name => '<svg aria-hidden="true" class="icon"><use href="#' + name + '"/></svg>';
  const rail = document.createElement('div');
  rail.className = 'milestones';
  rail.setAttribute('role', 'tablist');
  rail.setAttribute('aria-label', 'Achievements by date');
  const stage = document.createElement('div');
  stage.className = 'story-stage';
  const sky = list.querySelector('#story-sky').content.firstElementChild;
  stage.append(sky);
  const actions = document.createElement('div');
  actions.className = 'story-actions';
  actions.innerHTML = '<button type="button" class="icon-button" aria-label="Previous achievement">' + icon('right') + '</button>' +
    '<span aria-live="polite" aria-atomic="true"></span>' +
    '<button type="button" class="icon-button" aria-label="Next achievement">' + icon('right') + '</button>';
  const progress = actions.querySelector('span');
  const controls = rows.map((row, index) => {
    const media = row.querySelector('[data-view]');
    const title = row.querySelector('h3');
    const action = title.querySelector('a');
    const event = row.querySelector('p').textContent.split(' · ')[0];
    const story = stories[media.getAttribute('href')];
    const trigger = document.createElement('button');
    const body = document.createElement('div');
    const institution = document.createElement('div');
    const detail = document.createElement('p');
    const links = document.createElement('div');
    const label = document.createElement('span');
    const date = row.querySelector('.mono');
    const heading = action.textContent.trim();

    row.id ||= 'event-panel-' + index;
    row.setAttribute('role', 'tabpanel');
    trigger.id = 'milestone-' + index;
    trigger.type = 'button';
    trigger.setAttribute('role', 'tab');
    trigger.setAttribute('aria-controls', row.id);
    row.setAttribute('aria-labelledby', trigger.id);
    trigger.setAttribute('aria-label', date.textContent + ' · ' + event + ' · ' + heading);
    label.textContent = story.label;
    trigger.append(date, label);
    rail.append(trigger);

    body.className = 'story-copy';
    institution.className = 'event-source';
    institution.innerHTML = icon(story.icon);
    institution.append(event);
    title.textContent = heading;
    media.insertAdjacentHTML('beforeend', icon('expand'));
    detail.textContent = story.text;
    links.className = 'event-links';
    action.replaceChildren(story.action, action.querySelector('svg'));
    links.append(action);
    if (story.certificate) {
      const certificate = document.createElement('a');
      certificate.href = '#' + story.certificate;
      certificate.innerHTML = 'View certificate' + icon('right');
      links.append(certificate);
    }
    body.append(institution, title, detail, links);
    row.replaceChildren(body, media);
    stage.append(row);
    return trigger;
  });
  stage.append(actions);
  list.replaceChildren(rail, stage);
  list.classList.add('interactive');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const twoDigits = n => String(n).padStart(2, '0');
  const count = rows.length;
  const wrap = n => (n % count + count) % count;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'icon-button timeline-motion';
  actions.append(toggle);
  const [previous, next] = actions.querySelectorAll('button');
  let current = 0, position = 0, stopped = false, visible = false, hovering = false;
  let frame = 0, slide = 0, lastTime = 0, lastScroll = 0;

  // A separate observer starts the entrance as the heading comes into view,
  // even when the timeline below it is still offscreen.
  const guardian = document.querySelector('.timeline-dragon');
  const part = name => guardian.querySelector('.td-' + name);
  const rise = part('rise'), head = part('head'), jaw = part('jaw');
  const wings = [part('wing-l'), part('wing-r')];
  const fire = part('fire'), charge = part('charge'), embers = part('embers');
  const wisps = part('wisps');
  const plume = part('plume'), lash = part('lash'), core = part('core'), hot = part('hot');
  const smooth = (a,b,t) => {
    const k = Math.max(0,Math.min(1,(t-a)/(b-a)));
    return k*k*(3-2*k);
  };
  const {sin, cos} = Math;
  let dragonVisible = false, dragonFrame = 0, dragonStart = 0, lastPose = 0;

  // Waves travel away from the jaw. Each layer curls upward more as it cools.
  function breathe(t, power) {
    const length = (369 + 12*sin(14*t) + 10*cos(21*t)) * power;
    const point = (x,y) => (-x*length).toFixed(1) + ' ' + y.toFixed(1);
    function ribbon(reach, thickness, phase, lift) {
      const p = (u,offset) => {
        const x = reach*u;
        const wave = sin(13*x - 12*t + phase) + .58*sin(23*x - 19*t + phase);
        const middle = 36*(1-Math.exp(-4*x)) - lift*x*x + wave*(2+9*x);
        return point(x, power*(middle + offset*thickness));
      };
      return 'M0 0C'+p(.17,-.58)+' '+p(.26,-.18)+' '+p(.38,-.96)+
        'Q'+p(.33,-.26)+' '+p(.49,-.71)+'C'+p(.62,-1.3)+' '+p(.62,-.54)+' '+p(.79,-1.37)+
        'Q'+p(.75,-.55)+' '+p(.68,-.28)+'C'+p(.85,-.75)+' '+p(.89,.19)+' '+p(1,-.68)+
        'Q'+p(.88,.41)+' '+p(.7,.28)+'Q'+p(.79,.46)+' '+p(.85,.33)+
        'C'+p(.7,.98)+' '+p(.61,.45)+' '+p(.47,.76)+'Q'+p(.55,.41)+' '+p(.56,.14)+
        'C'+p(.35,1)+' '+p(.2,.54)+' 0 2Z';
    }
    plume.setAttribute('d',ribbon(1,32,0,37));
    lash.setAttribute('d',ribbon(.95,14,1.9,55));
    core.setAttribute('d',ribbon(.91,17,.64,24));
    hot.setAttribute('d',ribbon(.56,6,1.4,15));
    // Separate curling tongues break off the upper edge of the flame.
    let tips = '';
    for (let i=0;i<8;i++) {
      const age = (t*1.2+i*.376)%1;
      const x = .16 + .57*age + .08*sin(i*12);
      const y = 23 - 19*age + 9*cos(8*t+i*37);
      const height = sin(age*Math.PI)*(34 + 22*sin(3*i+1));
      const tip = (dx,dy) => point(x+dx/370,power*(y+dy*height));
      tips += 'M'+tip(-40,.12)+'C'+tip(30,.25)+' '+tip(4,-.35)+' '+tip(52,-.56)+
        'Q'+tip(75,-.69)+' '+tip(70,-1)+'C'+tip(101,-.55)+' '+tip(38,-.57)+' '+tip(42,-.14)+
        'Q'+tip(16,.27)+' '+tip(-40,.12)+'Z';
    }
    wisps.setAttribute('d',tips);
    let sparks = '';
    for (let i=0;i<21;i++) {
      const u = (t*(.66+.17*sin(7*i)) + i*.618) % 1;
      const x = .12 + .93*u;
      const y = power*(14 + sin(23*i)*24 - (19 + 65*cos(i)**2)*u*u + 6*sin(9*u+i));
      const size = Math.sin(u*Math.PI)*(1.4+.65*sin(i));
      sparks += 'M'+point(x,y)+'q'+(-4*size).toFixed(1)+' 0 '+(-7*size).toFixed(1)+' -5q1 6 '+(7*size).toFixed(1)+' 5Z';
    }
    embers.setAttribute('d',sparks);
  }

  function pose(t) {
    const phase = t % 6.4;
    const entrance = smooth(0,1.05,t);
    const drawIn = smooth(.92,1.5,phase) - smooth(1.5,1.95,phase);
    const power = smooth(1.64,2.26,phase) - smooth(3.17,3.94,phase);
    const breath = smooth(1.45,1.9,phase) - smooth(3.71,4.2,phase);
    const lift = (1-entrance)*171 - 4*sin(2.4*t) - 7*drawIn;
    const spread = .48 + .52*smooth(.23,1.12,t) + .025*sin(3.4*t) + .035*breath;
    rise.setAttribute('transform','translate(0 '+lift+')');
    for (const wing of wings) {
      wing.setAttribute('transform','translate(137 133) rotate(' + (4*sin(3.4*t)+4*breath-28*(1-entrance)) + ') scale('+spread+' 1) translate(-137 -133)');
    }
    const angle = 10*drawIn - 5*breath + 1.6*sin(t*2);
    head.setAttribute('transform','rotate('+angle+' 147 94)');
    fire.setAttribute('transform','rotate('+(-angle)+')');
    jaw.setAttribute('transform','rotate('+(-14*breath)+' 115 98)');
    charge.setAttribute('opacity',Math.min(1,drawIn + breath));
    fire.setAttribute('opacity',smooth(0,.38,power));
    if (power > 0) breathe(t,power);
  }
  function fly(now) {
    if (now-lastPose >= 32) {
      pose((now-dragonStart)/1000);
      lastPose = now;
    }
    dragonFrame = requestAnimationFrame(fly);
  }
  function syncDragon() {
    const play = dragonVisible && !toggle.hidden && !stopped && !document.hidden && !document.querySelector('dialog[open]');
    if (play && !dragonFrame) {
      dragonStart = performance.now();
      pose(0);
      dragonFrame = requestAnimationFrame(fly);
    } else if (!play) {
      cancelAnimationFrame(dragonFrame);
      dragonFrame = 0;
      // Keep it tucked away until the user reaches the heading from above.
      const approaching = !dragonVisible && !toggle.hidden && !stopped && guardian.getBoundingClientRect().top > 0;
      pose(approaching ? 0 : 5);
    }
  }
  new IntersectionObserver(([entry]) => {
    dragonVisible = entry.isIntersecting;
    syncDragon();
  }, {rootMargin: '0px 0px -5%'}).observe(guardian);

  function show(index) {
    current = wrap(index);
    controls.forEach((button, i) => {
      button.setAttribute('aria-selected', String(current === i));
      button.tabIndex = current === i ? 0 : -1;
      rows[i].inert = current !== i;
    });
    progress.innerHTML = '<b>' + twoDigits(current + 1) + '</b> / ' + twoDigits(count);
    progress.setAttribute('aria-label', controls[current].getAttribute('aria-label'));
  }

  // Move each real tab around the loop, wrapping only beyond the faded edges.
  // This keeps one keyboard target and one accessible label per achievement.
  function paint() {
    controls.forEach((button, i) => {
      const distance = wrap(i - position + count / 2) - count / 2;
      button.style.transform = 'translate3d(' + (100 * distance) + '%,0,0)';
    });
  }
  function center(animate = false) {
    cancelAnimationFrame(slide);
    if (toggle.hidden) {
      const tab = controls[current];
      rail.scrollLeft = tab.offsetLeft + (tab.clientWidth - rail.clientWidth) / 2;
      return;
    }
    const from = position;
    const distance = wrap(current - from + count / 2) - count / 2;
    if (!animate || !distance) {
      position = current;
      paint();
      return;
    }
    // Travel the shortest distance even when crossing from the last date to the first.
    const start = performance.now();
    function move(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 360));
      position = wrap(from + distance * (1 - (1 - t) ** 3));
      paint();
      if (t < 1) slide = requestAnimationFrame(move);
    }
    slide = requestAnimationFrame(move);
  }
  function tick(now) {
    const elapsed = Math.min(now - lastTime, 64);
    const scroll = Math.max(-.15, Math.min(.15, (scrollY - lastScroll) / innerHeight));
    lastTime = now;
    lastScroll = scrollY;
    position = wrap(position + elapsed / 8000 + scroll * 1.15);
    const nearest = wrap(Math.round(position));
    if (nearest !== current) show(nearest);
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    syncDragon();
    cancelAnimationFrame(frame);
    const canAnimate = !toggle.hidden && visible && !document.hidden && !document.querySelector('dialog[open]');
    // Selecting or hovering a story holds the date rail, while its sky keeps moving.
    sky.classList.toggle('still', !canAnimate);
    const running = canAnimate && !stopped && !hovering;
    progress.setAttribute('aria-live', running ? 'off' : 'polite');
    if (running) {
      cancelAnimationFrame(slide);
      lastScroll = scrollY;
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function pause(value) {
    stopped = value;
    toggle.innerHTML = icon(stopped ? 'play' : 'pause');
    toggle.setAttribute('aria-label', stopped ? 'Resume timeline' : 'Pause timeline');
    sync();
  }
  function configure() {
    toggle.hidden = reduced.matches || root.classList.contains('paused');
    rail.classList.toggle('circulating', !toggle.hidden);
    controls.forEach(button => button.style.removeProperty('transform'));
    rail.scrollLeft = 0;
    center();
    sync();
  }
  function choose(index, focus = false) {
    pause(true);
    show(index);
    center(!focus && visible);
    if (focus) controls[current].focus({preventScroll: true});
  }
  controls.forEach((button, i) => {
    button.addEventListener('click', () => choose(i));
    button.addEventListener('keydown', event => {
      const destination = {ArrowLeft: i-1, ArrowRight: i+1, Home: 0, End: count-1}[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      choose(destination, true);
    });
  });
  previous.addEventListener('click', () => choose(current - 1));
  next.addEventListener('click', () => choose(current + 1));
  toggle.addEventListener('click', () => pause(!stopped));
  list.addEventListener('focusin', event => {
    if (event.target !== toggle && !stopped) pause(true);
  });
  [rail, ...stage.querySelectorAll('a')].forEach(target => {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') { hovering = true; sync(); }
    });
    target.addEventListener('pointerleave', () => { hovering = false; sync(); });
  });
  let start;
  list.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  list.addEventListener('touchend', event => {
    if (!start || (toggle.hidden && rail.contains(event.target))) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(52, Math.abs(dy)*1.6)) choose(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive: true});
  function revealBookmark() {
    const index = rows.findIndex(row => '#' + row.id === location.hash);
    if (index >= 0) choose(index);
  }
  window.addEventListener('hashchange', revealBookmark);
  document.addEventListener('visibilitychange', sync);
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('toggle', sync));
  reduced.addEventListener('change', configure);
  new MutationObserver(configure).observe(root, {attributes: true, attributeFilter: ['class']});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(list);
  show(0);
  pause(false);
  configure();
  revealBookmark();
})();
