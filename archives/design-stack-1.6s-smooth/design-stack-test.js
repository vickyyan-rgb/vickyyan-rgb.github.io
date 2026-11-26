(() => {
  // Isolated, disposable stack-and-unfold preview. No production files changed.
  const viewport = document.querySelector('.v3-viewport');
  if (!viewport) return;
  const gallery = viewport.closest('.v3-gallery');
  const embedded = Boolean(gallery);
  const host = gallery || document.body;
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
    { id: '90:500', panel: true, x: 9664, y: 140, w: 335, h: 952 },
    { id: '90:514', text: 'PLAY→', x: 9747, y: 401, w: 170, h: 30 },
    { id: '101:28', image: 'circular', x: 1876, y: 135, w: 1463, h: 976 },
    { id: '118:119', image: 'ring', x: 8312, y: 534, w: 469, h: 383 }
  ];
  const projects = [
    { rectangle: 18, panel: '94:557', title: 'Block / Sketch', href: 'project-block-sketch.html', mini: { id: '118:135', name: 18, x: 0, y: 0, w: 53, h: 29 } },
    { rectangle: 14, panel: '90:497', title: 'You / Me / We / It', href: 'project-you-me-we-it.html', mini: { id: '118:137', name: 95, x: 62, y: 4, w: 57, h: 24 } },
    { rectangle: 13, panel: '90:496', title: 'Embodied Cognition', href: 'project-embodied-cognition.html', mini: { id: '118:138', name: 96, x: 128, y: 7, w: 52, h: 15 } },
    { rectangle: 16, panel: '90:501', title: 'NMDP', mini: { id: '118:139', name: 97, x: 189, y: 4, w: 35, h: 22 } },
    { rectangle: 17, panel: '90:521', title: 'HyperSquare', mini: { id: '118:140', name: 17, x: 233, y: 3, w: 36, h: 22 } },
    { rectangle: 19, panel: '118:121', title: 'Circular study', mini: { id: '118:141', name: 19, x: 278, y: 0, w: 35, h: 29 } }
  ];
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

  const projectLayers = [
    ['94:557', '90:498'],
    ['94:556', '90:497', '90:506', '101:28'],
    ['90:496', '90:499'],
    ['90:501', '90:502', '90:510'],
    ['90:521', '90:511'],
    ['118:121', '118:119']
  ];
  const cards = projectLayers.map((ids, index) => {
    const members = slots.filter(slot => ids.includes(slot.id));
    const box = {
      x: Math.min(...members.map(slot => slot.x)),
      y: Math.min(...members.map(slot => slot.y)),
      right: Math.max(...members.map(slot => slot.x + slot.w)),
      bottom: Math.max(...members.map(slot => slot.y + slot.h))
    };
    box.w = box.right - box.x;
    box.h = box.bottom - box.y;
    const node = document.createElement('div');
    node.className = 'stack-project';
    node.dataset.project = String(index + 1);
    Object.assign(node.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
    members.forEach(slot => {
      const layer = canvas.querySelector(`[data-figma-node="${slot.id}"]`);
      layer.style.setProperty('--x', slot.x - box.x);
      layer.style.setProperty('--y', slot.y - box.y);
      node.append(layer);
    });
    canvas.append(node);
    const panel = slots.find(slot => slot.id === projects[index].panel);
    return { node, box, panel, images: [...node.querySelectorAll('img')] };
  });
  let stackLayout = null;
  const PAUSE_MS = 35;
  const RELEASE_DISTANCE = 32;
  const SNAP_DELAY = 110;
  let scale = 1;
  let galleryStart = 0;
  let stops = [];
  let maxScroll = 0;
  let target = 0;
  let gate = null;
  let mode = 'idle';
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
  let tourPlayed = false;
  let tourStart = 0;
  // 1600 ms total, including spreading, docking, and the first-project entrance.
  const tourTiming = { lead: 40, slide: 600, hold: 0, dock: 600, reveal: 360 };
  const buttons = [];
  const clamp = value => Math.max(0, Math.min(maxScroll, value));
  const isActive = () => !embedded || window.scrollY >= galleryStart - 2;
  const setPosition = value => {
    viewport.scrollLeft = clamp(value);
    if (embedded) window.scrollTo({ top: galleryStart + clamp(value), behavior: 'instant' });
  };
  const nearestIndex = value => stops.reduce((best, stop, index) => Math.abs(stop - value) < Math.abs(stops[best] - value) ? index : best, 0);
  const clearStack = () => {
    cards.forEach(card => {
      ['transform', 'z-index', 'opacity'].forEach(property => card.node.style.removeProperty(property));
      card.images.forEach(image => image.style.removeProperty('opacity'));
    });
    host.classList.remove('is-stack-prepared', 'is-icons-ready');
  };
  const measureStack = (left, top) => {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const margin = Math.max(20, width * .065);
    const gap = Math.max(10, width * .014);
    const smallScale = Math.min((width - 2 * margin - 5 * gap) / cards.reduce((sum, card) => sum + card.box.w, 0), height * .37 / 976);
    let x = margin;
    const centers = cards.map(card => {
      const center = x + (card.panel.x + card.panel.w / 2 - card.box.x) * smallScale;
      x += card.box.w * smallScale + gap;
      return center;
    });
    const mapLeft = (width - 313 * scale) / 2;
    const mapTop = height - Math.max(18, 50 * scale) - 29 * scale;
    const icons = projects.map(project => ({
      x: mapLeft + (project.mini.x + project.mini.w / 2) * scale,
      y: mapTop + (project.mini.y + project.mini.h / 2) * scale,
      sx: project.mini.w / slots.find(slot => slot.id === project.panel).w,
      sy: project.mini.h / slots.find(slot => slot.id === project.panel).h
    }));
    stackLayout = { left, top, smallScale, centers, icons, y: height * .52 };
  };
  const renderStack = time => {
    if (!stackLayout) return;
    const unfoldEnd = tourTiming.lead + tourTiming.slide;
    const dockStart = unfoldEnd + tourTiming.hold;
    const revealStart = dockStart + tourTiming.dock;
    const bounded = value => Math.max(0, Math.min(1, value));
    const smooth = value => value * value * (3 - 2 * value);
    // Continuous velocity and acceleration, without a catch or mid-motion pause.
    const spreadEase = value => value ** 3 * (value * (value * 6 - 15) + 10);
    const { left, top, smallScale, centers, icons, y } = stackLayout;
    if (time >= revealStart) {
      // The same rectangles have arrived at the real navigation coordinates.
      // Hand them off to the buttons, then reveal the full-size first project.
      host.classList.add('is-icons-ready');
      const reveal = smooth(bounded((time - revealStart) / tourTiming.reveal));
      cards.forEach((card, index) => {
        card.node.style.removeProperty('transform');
        card.node.style.removeProperty('z-index');
        card.node.style.opacity = String(index === 0 ? reveal : 0);
        card.images.forEach(image => image.style.removeProperty('opacity'));
      });
      viewport.dataset.tourPhase = 'revealing-first';
      return time >= revealStart + tourTiming.reveal;
    }
    host.classList.remove('is-icons-ready');
    const dock = smooth(bounded((time - dockStart) / tourTiming.dock));
    // Every gap opens together along the same uninterrupted easing curve.
    const spread = spreadEase(bounded((time - tourTiming.lead) / tourTiming.slide));
    cards.forEach((card, index) => {
      const startX = centers[0] + index * 18;
      const unfoldedX = startX + (centers[index] - startX) * spread;
      const centerX = unfoldedX + (icons[index].x - unfoldedX) * dock;
      const centerY = y + (icons[index].y - y) * dock;
      const factor = smallScale / scale;
      const sx = factor + (icons[index].sx - factor) * dock;
      const sy = factor + (icons[index].sy - factor) * dock;
      const anchorX = card.panel.x + card.panel.w / 2 - card.box.x;
      const anchorY = card.panel.y + card.panel.h / 2 - card.box.y;
      const tx = (centerX - left + stops[0]) / scale - card.box.x - anchorX * sx;
      const ty = (centerY - top) / scale - card.box.y - anchorY * sy;
      card.node.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sx}, ${sy})`;
      card.node.style.zIndex = String(6 - index);
      card.node.style.opacity = '1';
      card.images.forEach(image => { image.style.opacity = String(1 - bounded((dock - .35) / .6)); });
      card.node.dataset.unfoldProgress = (index === 0 ? 1 : spread).toFixed(3);
    });
    viewport.dataset.tourPhase = time < tourTiming.lead ? 'stacked' : time < unfoldEnd ? 'unfolding' : time < dockStart ? 'overview' : 'docking';
    return false;
  };
  const updateIndicator = () => {
    if (!stops.length) return;
    const index = nearestIndex(viewport.scrollLeft);
    viewport.dataset.currentRectangle = String(projects[index]?.rectangle || 'play');
    viewport.dataset.scrollState = gate ? 'resisting' : mode;
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  };
  const cancelMotion = () => {
    if (mode === 'tour') {
      viewport.dataset.tourState = 'cancelled';
      host.classList.remove('is-tour-running');
      clearStack();
      map.parentElement.inert = !isActive();
    }
    clearTimeout(snapTimer);
    snapTimer = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    mode = 'idle';
    target = viewport.scrollLeft;
  };
  const settleGate = now => { if (gate && gate.settledAt === null) gate.settledAt = now; };
  const animate = now => {
    const elapsed = Math.min(40, now - lastFrame || 16);
    lastFrame = now;
    if (mode === 'tour') {
      const time = now - tourStart;
      const first = stops[0];
      setPosition(first);
      if (renderStack(time)) {
        clearStack();
        target = first;
        gate = null;
        mode = 'idle';
        viewport.dataset.tourPhase = 'complete';
        viewport.dataset.tourState = 'complete';
        viewport.dataset.tourDuration = String(Math.round(time));
        host.classList.remove('is-tour-running');
        map.parentElement.inert = false;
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
  const startTour = () => {
    if (reducedMotion.matches || stops.length < projects.length) { tourPlayed = true; clearStack(); return; }
    cancelMotion();
    clearTimeout(hoverTimer);
    gate = null;
    tourPlayed = true;
    tourStart = performance.now();
    target = stops[0];
    mode = 'tour';
    viewport.dataset.tourState = 'running';
    delete viewport.dataset.tourDuration;
    host.classList.add('is-tour-running');
    host.classList.remove('is-stack-prepared');
    map.parentElement.inert = true;
    setPosition(target);
    renderStack(0);
    run();
  };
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
      if (!isActive() || touching || mode === 'tour' || mode === 'jump' || mode === 'snap' || document.querySelector('dialog[open]')) return;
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
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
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
    if (mode === 'tour') { event.preventDefault(); return; }
    const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!raw) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
    let delta = Math.max(-viewport.clientWidth, Math.min(viewport.clientWidth, raw * unit));
    if (embedded && !isActive()) {
      if (delta > 0 && window.scrollY + delta >= galleryStart) {
        event.preventDefault();
        cancelMotion();
        gate = null;
        target = stops[0];
        setPosition(target);
        updateIndicator();
      }
      return;
    }
    if (embedded && delta < 0 && viewport.scrollLeft <= stops[0] + 2 && target <= stops[0] + 2) {
      cancelMotion();
      gate = null;
      return; // At the beginning, an upward gesture returns to the landing page.
    }
    event.preventDefault();
    const now = performance.now();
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
    if (mode === 'tour') {
      if (event.key === 'Escape') { cancelMotion(); gate = null; updateIndicator(); }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) event.preventDefault();
      return;
    }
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
    gallery.classList.toggle('is-gallery-active', active);
    map.parentElement.inert = !active || mode === 'tour';
    if (active && !tourPlayed && !document.body.classList.contains('intro-active')) startTour();
    if (!active && mode !== 'idle') { cancelMotion(); gate = null; }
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
    measureStack(left, top);
    if (!tourPlayed && !reducedMotion.matches) {
      host.classList.add('is-stack-prepared');
      renderStack(0);
    }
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
  document.querySelector('.tour-replay').addEventListener('click', startTour);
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
})();
