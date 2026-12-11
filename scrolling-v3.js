(() => {
  // The portfolio and standalone preview share the same gallery and motion.
  const viewport = document.querySelector('.v3-viewport');
  if (!viewport) return;
  const gallery = viewport.closest('.v3-gallery');
  const embedded = Boolean(gallery);
  const host = gallery || document.body;
  const siteHeader = document.querySelector('.site-header');
  const designNavigation = document.querySelector(embedded ? '.site-header a[href="#design"]' : '.v3-design');
  const track = document.querySelector('.v3-track');
  const canvas = document.querySelector('.v3-canvas');
  const map = document.querySelector('.v3-map-plane');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const assets = {
    pattern: 'assets/wireframe-11/untitled25.png',
    scanner: 'assets/wireframe-4/image-9.png',
    circularPhoto: 'assets/wireframe-4/image-21.png',
    modules: 'assets/wireframe-4/image-11.png',
    nmdp: 'assets/wireframe-4/image-15.png',
    hypersquare: 'assets/wireframe-4/image-20.png',
    circular: 'assets/wireframe-4/image-19.png',
    ring: 'assets/rectangle-reveal-test/frame-14-image36.png'
  };
  const playBox = { x: 9739, y: 140, w: 260, h: 952 };
  const slots = [
    { id: '94:557', panel: true, x: 205, y: 223, w: 1333, h: 712, border: true },
    { id: '94:556', image: 'pattern', crop: true, x: 1876, y: 305, w: 1453, h: 594 },
    { id: '90:498', image: 'scanner', x: 305, y: 270, w: 435, h: 623 },
    { id: '90:497', panel: true, x: 1876, y: 305, w: 1453, h: 594 },
    { id: '90:506', image: 'circularPhoto', x: 1885, y: 151, w: 1444, h: 964 },
    { id: '90:496', panel: true, x: 3572, y: 403, w: 1316, h: 378 },
    { id: '90:499', image: 'modules', x: 3628, y: 358, w: 876, h: 467 },
    { id: '90:501', panel: true, x: 5378, y: 313, w: 890, h: 558 },
    { id: '90:521', panel: true, x: 6928, y: 313, w: 890, h: 558 },
    { id: '118:121', panel: true, x: 8263, y: 243, w: 890, h: 712 },
    { id: '90:502', image: 'nmdp', x: 5536, y: 500, w: 571, h: 186 },
    { id: '90:510', image: 'nmdp', x: 5536, y: 500, w: 571, h: 186 },
    { id: '90:511', image: 'hypersquare', x: 6993, y: 534, w: 759, h: 115 },
    { id: '90:500', panel: true, ...playBox },
    { id: '90:514', text: 'PLAY→', ...playBox },
    { id: '101:28', image: 'circular', x: 1876, y: 135, w: 1463, h: 976 },
    { id: '118:119', image: 'ring', x: 8312, y: 534, w: 469, h: 383 }
  ];
  const projects = window.designProjects;
  const setBox = (node, slot) => {
    for (const key of ['x', 'y', 'w', 'h']) node.style.setProperty(`--${key}`, slot[key]);
    node.dataset.figmaNode = slot.id;
  };
  for (const slot of slots) {
    const node = document.createElement(slot.image && !slot.crop ? 'img' : slot.text ? 'a' : 'div');
    node.className = 'v3-slot';
    setBox(node, slot);
    if (slot.panel) {
      node.classList.add('v3-panel');
      if (slot.border) node.style.border = '1px solid #000';
    } else if (slot.text) {
      node.classList.add('v3-play-link');
      node.textContent = slot.text;
      node.href = 'play-v2.html';
    } else {
      const img = slot.crop ? document.createElement('img') : node;
      img.src = assets[slot.image];
      img.alt = '';
      img.draggable = false;
      if (slot.crop) { node.classList.add('v3-crop'); node.append(img); }
    }
    canvas.append(node);
  }

  const ENTRY_HOLD_MS = 650;
  const PAUSE_MS = 35;
  const RELEASE_DISTANCE = 32;
  const SNAP_DELAY = 110;
  const RETURN_GESTURE_MS = 220;
  let scale = 1;
  let galleryStart = 0;
  let stops = [];
  let maxScroll = 0;
  let target = 0;
  let gate = null;
  let mode = 'idle';
  let entryHoldUntil = 0;
  let frame = 0;
  let lastFrame = 0;
  let jumpStart = 0;
  let jumpFrom = 0;
  let jumpDuration = 0;
  let jumpIndex = 0;
  let hoverTimer = 0;
  let snapTimer = 0;
  let touching = false;
  let lastWheel = 0;
  let homeReturn = null;
  let returnCooldownUntil = 0;
  const upwardGesture = [];
  const buttons = [];
  const clamp = value => Math.max(0, Math.min(maxScroll, value));
  const isActive = () => !embedded || window.scrollY >= galleryStart - 2;
  const setPosition = value => {
    viewport.scrollLeft = clamp(value);
    if (embedded) window.scrollTo({ top: galleryStart + clamp(value), behavior: 'instant' });
  };
  const nearestIndex = value => stops.reduce((best, stop, index) => Math.abs(stop - value) < Math.abs(stops[best] - value) ? index : best, 0);
  const updateIndicator = () => {
    if (!stops.length) return;
    const index = nearestIndex(viewport.scrollLeft);
    viewport.dataset.currentRectangle = String(projects[index]?.rectangle || 'play');
    viewport.dataset.scrollState = performance.now() < entryHoldUntil ? 'entry-hold' : gate ? 'resisting' : mode;
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  };
  const cancelMotion = () => {
    entryHoldUntil = 0;
    clearTimeout(snapTimer);
    snapTimer = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    mode = 'idle';
    homeReturn = null;
    upwardGesture.length = 0;
    target = viewport.scrollLeft;
  };
  const finishReturnHome = () => {
    homeReturn = null;
    mode = 'idle';
    target = stops[0];
    viewport.scrollLeft = target;
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Reloading after returning home should not reopen a deep-linked project.
    const url = new URL(location.href);
    url.searchParams.delete('project');
    url.hash = '';
    history.replaceState(history.state, '', url);
  };
  const returnHome = now => {
    clearTimeout(hoverTimer);
    cancelMotion();
    gate = null;
    target = stops[0];
    if (reducedMotion.matches) {
      finishReturnHome();
      updatePage();
      return;
    }
    const distance = Math.abs(viewport.scrollLeft - target);
    homeReturn = {
      start: now,
      from: viewport.scrollLeft,
      horizontalMs: distance > 2 ? Math.min(430, 260 + distance * .025) : 0,
      pauseMs: distance > 2 ? 65 : 0,
      verticalMs: 420
    };
    mode = 'return-home';
    run();
  };
  const isStrongUpwardGesture = (event, unit, now) => {
    // Use a short burst, not accumulated travel: slow browsing never adds up
    // to an accidental return, and a horizontal trackpad swipe stays horizontal.
    if (now < returnCooldownUntil || event.deltaY >= 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      upwardGesture.length = 0;
      return false;
    }
    upwardGesture.push({ time: now, distance: -event.deltaY * unit });
    while (upwardGesture.length && now - upwardGesture[0].time > RETURN_GESTURE_MS) upwardGesture.shift();
    const distance = upwardGesture.reduce((sum, sample) => sum + sample.distance, 0);
    const peak = upwardGesture.reduce((max, sample) => Math.max(max, sample.distance), 0);
    const threshold = Math.max(320, Math.min(440, viewport.clientHeight * .28));
    return peak >= 48 && distance >= threshold;
  };
  const settleGate = now => { if (gate && gate.settledAt === null) gate.settledAt = now; };
  const animate = now => {
    const elapsed = Math.min(40, now - lastFrame || 16);
    lastFrame = now;
    if (mode === 'return-home') {
      const journey = homeReturn;
      const sinceStart = now - journey.start;
      if (sinceStart < journey.horizontalMs) {
        const progress = sinceStart / journey.horizontalMs;
        setPosition(journey.from + (stops[0] - journey.from) * (1 - (1 - progress) ** 3));
      } else if (sinceStart < journey.horizontalMs + journey.pauseMs) {
        setPosition(stops[0]);
      } else {
        const progress = Math.min(1, (sinceStart - journey.horizontalMs - journey.pauseMs) / journey.verticalMs);
        const eased = progress * progress * (3 - 2 * progress);
        viewport.scrollLeft = stops[0];
        window.scrollTo({ top: (galleryStart + stops[0]) * (1 - eased), behavior: 'instant' });
        if (progress >= 1) finishReturnHome();
      }
    } else if (mode === 'jump' || mode === 'snap') {
      const progress = Math.min(1, (now - jumpStart) / jumpDuration);
      const snapping = mode === 'snap';
      const eased = snapping ? 1 - (1 - progress) ** 3 : progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      setPosition(jumpFrom + (target - jumpFrom) * eased);
      if (progress >= 1) {
        mode = 'idle';
        gate = snapping ? null : { index: jumpIndex, direction: 0, pressure: 0, settledAt: now };
      }
    } else if (mode === 'wheel') {
      const difference = target - viewport.scrollLeft;
      // Allow for fractional scroll positions rounded by browser zoom.
      if (Math.abs(difference) < 2) {
        setPosition(target);
        mode = 'idle';
        settleGate(now);
      } else {
        setPosition(viewport.scrollLeft + difference * (1 - Math.exp(-elapsed / 32)));
      }
    }
    let waitingForRelease = false;
    if (gate && gate.settledAt !== null && gate.pressure >= RELEASE_DISTANCE) {
      if (now - gate.settledAt >= PAUSE_MS) {
        // Carry the user's input through the brief pause instead of swallowing it.
        const carried = gate.direction * Math.min(gate.pressure, viewport.clientWidth * .65);
        gate = null;
        moveBy(carried);
      } else waitingForRelease = true;
    }
    updateIndicator();
    frame = mode !== 'idle' || waitingForRelease ? requestAnimationFrame(animate) : 0;
  };
  const run = () => { if (!frame) { lastFrame = performance.now(); frame = requestAnimationFrame(animate); } };
  const jumpTo = (index, snapping = false) => {
    clearTimeout(hoverTimer);
    cancelMotion();
    gate = null;
    jumpIndex = Math.max(0, Math.min(stops.length - 1, index));
    target = stops[jumpIndex];
    jumpFrom = viewport.scrollLeft;
    if (reducedMotion.matches || Math.abs(target - jumpFrom) < 1) {
      setPosition(target);
      gate = snapping ? null : { index: jumpIndex, direction: 0, pressure: 0, settledAt: performance.now() };
      updateIndicator();
      return;
    }
    jumpStart = performance.now();
    jumpDuration = snapping ? Math.min(280, 190 + Math.abs(target - jumpFrom) * .05) : Math.min(500, 260 + Math.abs(target - jumpFrom) * .035);
    mode = snapping ? 'snap' : 'jump';
    run();
  };
  const scheduleSnap = (delay = SNAP_DELAY) => {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      snapTimer = 0;
      if (!isActive() || touching || mode === 'jump' || mode === 'snap' || mode === 'return-home' || document.querySelector('dialog[open]')) return;
      // Preserve queued input, then merge the wheel tail directly into centering.
      if (gate && gate.pressure >= RELEASE_DISTANCE) { scheduleSnap(32); return; }
      const index = nearestIndex(mode === 'wheel' ? target : viewport.scrollLeft);
      if (Math.abs(stops[index] - viewport.scrollLeft) > 2) jumpTo(index, true);
    }, delay);
  };

  projects.forEach((project, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'v3-jump';
    setBox(button, project.mini);
    button.dataset.rectangle = project.rectangle;
    button.setAttribute('aria-label', `Rectangle ${project.mini.name}: ${project.title}`);
    button.setAttribute('aria-controls', viewport.id);
    button.setAttribute('aria-current', 'false');
    const label = document.createElement('span');
    label.className = 'v3-jump-label';
    label.textContent = project.mini.label;
    label.setAttribute('aria-hidden', 'true');
    button.append(label);
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || mode === 'return-home') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => jumpTo(index), 35);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) jumpTo(index); });
    button.addEventListener('click', () => jumpTo(index));
    buttons.push(button);
    map.append(button);
    if (embedded && project.href) {
      const panel = slots.find(slot => slot.id === project.panel);
      const link = document.createElement('a');
      link.className = 'v3-slot v3-project-link';
      setBox(link, panel);
      link.removeAttribute('data-figma-node');
      link.href = project.href;
      link.setAttribute('aria-label', `Open ${project.title}`);
      link.addEventListener('focus', () => { if (link.matches(':focus-visible')) jumpTo(index); });
      canvas.append(link);
    }
  });

  const moveBy = delta => {
    const direction = Math.sign(delta);
    const proposed = clamp(target + delta);
    const captureDistance = Math.min(24, 24 * scale);
    const candidates = stops.map((position, index) => ({ position, index })).filter(stop => direction > 0 ? stop.position > target + 2 && stop.position <= proposed + captureDistance : stop.position < target - 2 && stop.position >= proposed - captureDistance);
    const crossing = direction > 0 ? candidates[0] : candidates.at(-1);
    if (crossing) {
      target = crossing.position;
      gate = { index: crossing.index, direction, pressure: 0, settledAt: null };
    } else target = proposed;
    mode = 'wheel';
    run();
  };
  const onWheel = event => {
    if (event.ctrlKey || document.body.classList.contains('intro-active') || document.querySelector('dialog[open]')) return;
    const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!raw) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
    let delta = Math.max(-viewport.clientWidth, Math.min(viewport.clientWidth, raw * unit));
    const now = performance.now();
    if (mode === 'return-home') {
      if (delta < 0) {
        event.preventDefault();
        return; // Ignore the triggering gesture's momentum during the return.
      }
      cancelMotion(); // A deliberate downward gesture immediately takes over.
      gate = null;
      returnCooldownUntil = now + 650;
    }
    if (embedded && !isActive()) {
      upwardGesture.length = 0;
      if (delta > 0 && window.scrollY + delta >= galleryStart) {
        event.preventDefault();
        cancelMotion();
        gate = null;
        target = stops[0];
        setPosition(target);
        entryHoldUntil = now + ENTRY_HOLD_MS;
        updateIndicator();
      }
      return;
    }
    // Absorb arrival momentum so the first project can be seen before travel.
    // Do not bank this input: releasing the hold must not cause a sudden jump.
    if (entryHoldUntil && delta > 0 && now < entryHoldUntil) {
      event.preventDefault();
      lastWheel = now;
      setPosition(stops[0]);
      updateIndicator();
      return;
    }
    entryHoldUntil = 0;
    if (embedded && isStrongUpwardGesture(event, unit, now)) {
      event.preventDefault();
      returnHome(now);
      return;
    }
    if (embedded && delta < 0 && viewport.scrollLeft <= stops[0] + 2 && target <= stops[0] + 2) {
      cancelMotion();
      gate = null;
      return; // At the beginning, an upward gesture returns to the landing page.
    }
    event.preventDefault();
    if (mode === 'jump' || mode === 'snap') { cancelMotion(); gate = null; }
    if (gate) {
      const direction = Math.sign(delta);
      if (gate.direction && direction !== gate.direction) {
        gate = null;
        cancelMotion();
      } else {
        gate.pressure += Math.abs(delta);
        gate.direction = direction;
        const held = gate.settledAt === null ? 0 : now - gate.settledAt;
        const newGesture = now - lastWheel > 160;
        if (gate.settledAt === null || held < PAUSE_MS || (!newGesture && gate.pressure < RELEASE_DISTANCE)) {
          lastWheel = now;
          updateIndicator();
          run();
          scheduleSnap();
          return;
        }
        delta = direction * Math.min(gate.pressure, viewport.clientWidth * .65);
        gate = null;
      }
    }
    lastWheel = now;
    moveBy(delta);
    scheduleSnap();
  };
  window.addEventListener('wheel', onWheel, { passive: false });
  viewport.addEventListener('scroll', () => {
    if (!embedded && mode === 'idle') {
      target = viewport.scrollLeft;
      if (!touching) scheduleSnap();
    }
    updateIndicator();
  }, { passive: true });
  viewport.addEventListener('pointerdown', event => {
    if (!embedded && event.pointerType === 'touch') { touching = true; cancelMotion(); gate = null; }
  });
  const releaseTouch = () => { if (touching) { touching = false; scheduleSnap(); } };
  if (!embedded) {
    window.addEventListener('pointerup', releaseTouch, { passive: true });
    window.addEventListener('pointercancel', releaseTouch, { passive: true });
  }
  const onKey = event => {
    if (document.querySelector('dialog[open]') || (embedded && !isActive())) return;
    if (event.target.closest('button, input, textarea, select, [contenteditable]')) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'].includes(event.key)) return;
    const backwards = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key);
    if (embedded && (event.key === 'Home' || (backwards && viewport.scrollLeft <= stops[0] + 2))) {
      cancelMotion();
      gate = null;
      return;
    }
    event.preventDefault();
    if (event.key === 'Escape') { cancelMotion(); gate = null; updateIndicator(); return; }
    const current = nearestIndex(viewport.scrollLeft);
    jumpTo(event.key === 'Home' ? 0 : event.key === 'End' ? stops.length - 1 : current + (backwards ? -1 : 1));
  };
  (embedded ? window : viewport).addEventListener('keydown', onKey);
  const updatePage = () => {
    if (!embedded) return;
    const active = isActive();
    // Mark Design as soon as its first project arrives below the fixed header.
    const designVisible = galleryStart - window.scrollY <= (siteHeader?.offsetHeight || 0) + 2;
    if (designVisible) designNavigation?.setAttribute('aria-current', 'location');
    else designNavigation?.removeAttribute('aria-current');
    gallery.classList.toggle('is-gallery-active', active);
    map.parentElement.inert = !active;
    if (!active && mode !== 'idle' && mode !== 'return-home') { cancelMotion(); gate = null; }
    viewport.scrollLeft = active ? clamp(window.scrollY - galleryStart) : stops[0];
    if (mode === 'idle') {
      target = viewport.scrollLeft;
      if (active && !touching) scheduleSnap();
    }
    updateIndicator();
  };
  const resize = () => {
    const wasActive = embedded && stops.length && isActive();
    const current = stops.length ? nearestIndex(viewport.scrollLeft) : 0;
    cancelMotion();
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    scale = Math.min(width / 1728, height / 1092);
    const left = Math.max(0, (width - 1728 * scale) / 2);
    const top = Math.max(0, (height - 1092 * scale) / 2);
    host.style.setProperty('--v3-scale', scale);
    host.style.setProperty('--v3-left', `${left}px`);
    host.style.setProperty('--v3-top', `${top}px`);
    host.style.setProperty('--v3-map-bottom', `${Math.max(18, 50 * scale)}px`);
    track.style.width = `${9999 * scale + left * 2}px`;
    maxScroll = Math.max(0, 9999 * scale + left * 2 - width);
    stops = projects.map(project => {
      const panel = slots.find(slot => slot.id === project.panel);
      return clamp(left + (panel.x + panel.w / 2) * scale - width / 2);
    });
    stops.push(maxScroll);
    target = stops[current];
    viewport.scrollLeft = target;
    gate = null;
    if (embedded) {
      gallery.style.height = `${height + maxScroll}px`;
      galleryStart = gallery.getBoundingClientRect().top + window.scrollY;
      if (wasActive) setPosition(target);
      updatePage();
    }
    updateIndicator();
  };
  window.addEventListener('resize', resize, { passive: true });
  document.querySelector(embedded ? '.site-header a[href="#design"]' : '.v3-design').addEventListener('click', event => {
    event.preventDefault();
    if (embedded && !isActive()) {
      cancelMotion();
      gate = null;
      viewport.scrollLeft = stops[0];
      window.scrollTo({ top: galleryStart + stops[0], behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    } else jumpTo(0);
  });
  if (embedded) {
    window.addEventListener('scroll', updatePage, { passive: true });
    window.addEventListener('pageshow', updatePage);
    document.querySelector('.wordmark').addEventListener('click', () => { cancelMotion(); gate = null; });
    document.querySelector('.about-trigger').addEventListener('click', () => { cancelMotion(); gate = null; });
    window.addEventListener('touchstart', () => { touching = true; cancelMotion(); gate = null; }, { passive: true });
    window.addEventListener('touchend', releaseTouch, { passive: true });
    window.addEventListener('touchcancel', releaseTouch, { passive: true });
    canvas.querySelector('.v3-play-link').addEventListener('focus', () => jumpTo(stops.length - 1));
  }
  resize();
  if (!embedded) designNavigation?.setAttribute('aria-current', 'page');
  // Footer links for projects without a case-study page open their exact gallery panel.
  const requestedSlug = new URLSearchParams(location.search).get('project');
  const requestedIndex = projects.findIndex(project => project.slug === requestedSlug);
  if (requestedIndex >= 0) {
    const openRequestedProject = () => {
      cancelMotion();
      gate = null;
      target = stops[requestedIndex];
      setPosition(target);
      updatePage();
      updateIndicator();
    };
    if (document.readyState === 'complete') openRequestedProject();
    else window.addEventListener('pageshow', openRequestedProject, { once: true });
  }
})();
