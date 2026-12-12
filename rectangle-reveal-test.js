(() => {
  // Independent study: the portfolio's gallery and its interaction code are untouched.
  const asset = {
    scanner: 'assets/wireframe-4/image-9.png',
    scannerPhoto: 'assets/wireframe-10/scanner.webp',
    modules: 'assets/wireframe-4/image-11.png',
    nmdp: 'assets/wireframe-4/image-15.png',
    circular: 'assets/wireframe-4/image-19.png',
    hypersquare: 'assets/wireframe-4/image-20.png',
    ring: 'assets/rectangle-reveal-test/frame-14-image36.png'
  };
  // Each slot retains its Figma position, crop and order, including overlapping panels.
  const cover = [
    { id: '101:32', panel: 'circular', x: 1856, y: 586, w: 1374, h: 739 },
    { id: '101:33', panel: 'hypersquare', x: 5086, y: 255, w: 1477, h: 383 },
    { id: '101:34', panel: 'nmdp', x: 3683, y: 554, w: 1502, h: 492 },
    { id: '101:35', panel: 'scanner', x: 114, y: 160, w: 891, h: 851 },
    { id: '101:36', panel: 'modules', x: 1045, y: 255, w: 1127, h: 369 },
    { id: '101:37', image: 'scanner', x: 235, y: 266, w: 216, h: 688, crop: { w: 238.89, h: 107.41, x: -67.59, y: 0 } },
    { id: '101:38', image: 'modules', x: 1001, y: 197, w: 911, h: 485 },
    { id: '101:39', panel: 'end', x: 6563, y: -5, w: 335, h: 1111 },
    { id: '101:40', panel: 'ring', x: 3076, y: 160, w: 726, h: 739 },
    { id: '101:41', image: 'nmdp', x: 4289, y: 704, w: 777, h: 252 },
    { id: '101:42', image: 'circular', x: 1856, y: 586, w: 1381, h: 761, crop: { w: 100, h: 121.13, x: 0, y: -21.08 } },
    { id: '101:43', image: 'hypersquare', x: 5741, y: 431, w: 759, h: 115 },
    { id: '101:45', image: 'ring', x: 3411, y: 255, w: 602, h: 491 }
  ];
  const underlay = [
    { id: '101:29', panel: 'circular', color: '#d4d7ec', x: 1856, y: 586, w: 1374, h: 739 },
    { id: '101:27', panel: 'hypersquare', color: '#dab07f', x: 5086, y: 160, w: 1650, h: 478 },
    { id: '101:26', panel: 'nmdp', color: '#c5d4cc', x: 3683, y: 554, w: 1502, h: 492 },
    { id: '101:19', panel: 'scanner', color: '#c4d39a', x: 114, y: 160, w: 891, h: 851 },
    { id: '101:9', panel: 'modules', color: '#f4c7c7', x: 1068, y: 227, w: 1080, h: 369 },
    { id: '68:284', image: 'scanner', x: 235, y: 266, w: 216, h: 688, crop: { w: 238.89, h: 107.41, x: -67.59, y: 0 } },
    { id: '68:294', image: 'modules', x: 992, y: 174, w: 819, h: 436 },
    { id: '68:306', panel: 'end', x: 6555, y: -5, w: 335, h: 1111 },
    { id: '68:333', panel: 'ring', color: '#e9eb95', x: 3196, y: 160, w: 581, h: 739 },
    { id: '101:5', image: 'nmdp', x: 4289, y: 704, w: 777, h: 252 },
    { id: '90:505', image: 'circular', x: 2001, y: 586, w: 989, h: 660 },
    { id: '101:13', image: 'hypersquare', x: 5829, y: 328, w: 759, h: 115 },
    { id: '101:24', image: 'ring', x: 3411, y: 255, w: 602, h: 491 },
    { id: '101:2', image: 'scannerPhoto', project: 'scanner', pop: true, x: 89, y: 261, w: 513, h: 795 },
    { id: '113:116', text: ['BLOCK/', 'SKETCH'], project: 'scanner', x: 531, y: 365, w: 381, h: 232 }
  ];
  const scrollArea = document.querySelector('.prototype-scroll');
  const stage = document.querySelector('.prototype-stage');
  const viewport = document.querySelector('.prototype-viewport');
  const canvas = document.querySelector('.prototype-canvas');
  const targetLayer = document.querySelector('.prototype-targets');
  const circle = document.querySelector('#prototype-cursor-hole');
  const rectangle = document.querySelector('#prototype-rectangle-hole');
  const foregroundHoles = document.querySelector('#prototype-foreground-holes');
  const guards = document.querySelector('#prototype-neighbor-guards');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';
  const setBox = (node, box) => ['x', 'y', 'w', 'h'].forEach(key => node.style.setProperty(`--${key}`, box[key]));
  const setSVGBox = (node, box) => {
    node.setAttribute('x', box.x);
    node.setAttribute('y', box.y);
    node.setAttribute('width', box.w);
    node.setAttribute('height', box.h);
  };
  const renderLayer = (selector, slots) => {
    const layer = document.querySelector(selector);
    slots.forEach(slot => {
      const node = document.createElement(slot.image && !slot.crop ? 'img' : 'div');
      node.className = 'prototype-slot';
      node.dataset.figmaNode = slot.id;
      node.dataset.project = slot.project || slot.image || slot.panel;
      setBox(node, slot);
      if (slot.panel) {
        node.classList.add('prototype-panel');
        node.dataset.panel = slot.panel;
        node.style.setProperty('--panel-color', slot.color || '#000');
      } else if (slot.text) {
        node.classList.add('prototype-project-title');
        slot.text.forEach(line => {
          const text = document.createElement('span');
          text.textContent = line;
          node.append(text);
        });
      } else {
        node.classList.add('prototype-art');
        if (slot.pop) node.classList.add('prototype-pop-image');
        const image = slot.crop ? document.createElement('img') : node;
        image.src = asset[slot.image];
        image.alt = '';
        image.draggable = false;
        if (slot.crop) {
          node.classList.add('prototype-crop');
          Object.entries(slot.crop).forEach(([key, value]) => node.style.setProperty(`--crop-${key}`, `${value}%`));
          node.append(image);
        }
      }
      layer.append(node);
    });
  };
  renderLayer('.prototype-underlay', underlay);
  renderLayer('.prototype-cover', cover);

  const panels = cover.filter(slot => slot.panel);
  const imageTargets = cover.filter(slot => slot.image);
  const labels = { scanner: 'Block / Sketch image', modules: 'Embodied Cognition image', circular: 'You / Me / We / It image', ring: 'Circular study image', nmdp: 'NMDP image', hypersquare: 'HyperSquare image' };
  const buttons = new Map();
  let scale = 1;
  let travel = 0;
  let maxTravel = 0;
  let active = null;
  let pointer = null;
  let previousPointer = null;
  let speed = 0;
  let radius = 0;
  let animation = 0;
  let lastFrame = 0;

  const activate = panel => {
    if (panel === active) return;
    active = panel;
    canvas.classList.toggle('has-active-rectangle', !!panel);
    canvas.dataset.activeRectangle = panel?.panel || '';
    document.querySelectorAll('.prototype-underlay .prototype-slot').forEach(node => node.classList.toggle('is-active', node.dataset.project === panel?.panel));
    buttons.forEach((button, key) => button.setAttribute('aria-pressed', String(key === panel?.panel)));
    guards.replaceChildren();
    foregroundHoles.replaceChildren();
    if (panel) {
      setSVGBox(rectangle, panel);
      // Reveal the complete underlying artwork/title, including art outside its panel.
      const revealedSlots = [
        ...cover.filter(slot => slot.image === panel.panel),
        ...underlay.filter(slot => (slot.project || slot.image || slot.panel) === panel.panel)
      ];
      revealedSlots.forEach(slot => {
        const hole = document.createElementNS(svgNS, 'rect');
        const padding = slot.pop ? .08 : 0;
        setSVGBox(hole, { x: slot.x - slot.w * padding / 2, y: slot.y - slot.h * padding / 2, w: slot.w * (1 + padding), h: slot.h * (1 + padding) });
        foregroundHoles.append(hole);
      });
      // Preserve only panels drawn above this one, matching Figma's overlap order.
      panels.slice(panels.indexOf(panel) + 1).forEach(other => {
        const guard = document.createElementNS(svgNS, 'rect');
        setSVGBox(guard, other);
        guards.append(guard);
      });
      circle.setAttribute('r', '0');
    } else {
      rectangle.setAttribute('width', '0');
      rectangle.setAttribute('height', '0');
    }
  };
  const inside = (point, box) => point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
  const updatePointer = () => {
    if (!pointer) return;
    const bounds = canvas.getBoundingClientRect();
    const point = { x: (pointer.x - bounds.left) / scale, y: (pointer.y - bounds.top) / scale };
    const headerBottom = document.querySelector('.site-header').getBoundingClientRect().bottom;
    const withinCanvas = pointer.y >= headerBottom && inside(point, { x: 0, y: 0, w: 6898, h: 1092 });
    // Background rectangles use the normal cursor mask. Only an image starts a full reveal.
    const topSlot = withinCanvas ? [...cover].reverse().find(slot => inside(point, slot)) : null;
    let project = topSlot?.image || null;
    if (!project && withinCanvas && active) {
      // Keep the revealed photo stable while the pointer is on its slightly enlarged bounds.
      const revealedPhoto = underlay.find(slot => slot.pop && slot.project === active.panel);
      if (revealedPhoto) {
        const photoBounds = { x: revealedPhoto.x - revealedPhoto.w * .025, y: revealedPhoto.y - revealedPhoto.h * .025, w: revealedPhoto.w * 1.05, h: revealedPhoto.h * 1.05 };
        if (inside(point, photoBounds)) project = active.panel;
      }
    }
    activate(panels.find(panel => panel.panel === project) || null);
    circle.setAttribute('cx', point.x);
    circle.setAttribute('cy', point.y);
    circle.setAttribute('r', withinCanvas && !active ? radius / scale : 0);
  };
  const clearPointer = () => {
    pointer = previousPointer = null;
    speed = radius = 0;
    cancelAnimationFrame(animation);
    animation = 0;
    circle.setAttribute('r', '0');
    activate(null);
  };
  const animate = now => {
    const elapsed = Math.min(40, now - lastFrame || 16);
    lastFrame = now;
    const target = Math.min(420, Math.min(55, speed * 180) + speed * 45) * 1.65;
    radius += (target - radius) * (1 - Math.exp(-elapsed / 65));
    speed *= Math.exp(-elapsed / 110);
    updatePointer();
    if (speed > .005 || radius > .5) animation = requestAnimationFrame(animate);
    else { radius = 0; animation = 0; circle.setAttribute('r', '0'); }
  };
  const updateScroll = () => {
    travel = Math.max(0, Math.min(maxTravel, scrollY - scrollArea.offsetTop));
    canvas.style.setProperty('--prototype-travel', `${-travel}px`);
    updatePointer();
  };
  const resize = () => {
    const width = viewport.clientWidth;
    const height = stage.clientHeight;
    const headerHeight = document.querySelector('.site-header').offsetHeight;
    scale = Math.max(.1, Math.min(height / 1092, (height - headerHeight - 20) / (1092 - 160), width < 700 ? width / 792 : Infinity));
    maxTravel = Math.max(0, 6898 * scale - width);
    canvas.style.setProperty('--prototype-scale', scale);
    canvas.style.top = `${Math.max(0, headerHeight + 20 - 160 * scale)}px`;
    scrollArea.style.height = `${height + maxTravel}px`;
    updateScroll();
  };
  imageTargets.forEach(target => {
    const panel = panels.find(panel => panel.panel === target.image);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'prototype-target';
    button.dataset.panel = panel.panel;
    button.setAttribute('aria-label', `${labels[panel.panel]} — reveal project`);
    button.setAttribute('aria-pressed', 'false');
    setBox(button, target);
    button.addEventListener('focus', () => {
      if (!button.matches(':focus-visible')) return;
      clearPointer();
      const x = Math.max(0, Math.min(maxTravel, (target.x + target.w / 2) * scale - viewport.clientWidth / 2));
      window.scrollTo({ top: scrollArea.offsetTop + x, behavior: 'instant' });
      activate(panel);
    });
    button.addEventListener('blur', () => { if (!pointer) activate(null); });
    button.addEventListener('click', () => activate(panel));
    buttons.set(panel.panel, button);
    targetLayer.append(button);
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const now = performance.now();
    pointer = { x: event.clientX, y: event.clientY };
    if (previousPointer) {
      const elapsed = Math.max(8, now - previousPointer.time);
      const velocity = Math.hypot(pointer.x - previousPointer.x, pointer.y - previousPointer.y) / elapsed;
      speed = speed * .35 + Math.min(velocity, 5) * .65;
    }
    previousPointer = { ...pointer, time: now };
    updatePointer();
    if (!animation) { lastFrame = now; animation = requestAnimationFrame(animate); }
  });
  viewport.addEventListener('pointerleave', clearPointer);
  viewport.addEventListener('pointercancel', clearPointer);
  window.addEventListener('blur', clearPointer);
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  new ResizeObserver(resize).observe(stage);
  viewport.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
    window.scrollTo({ top: scrollArea.offsetTop + Math.max(0, Math.min(maxTravel, travel + event.deltaX * unit)), behavior: 'instant' });
  }, { passive: false });
  viewport.addEventListener('keydown', event => {
    if (event.key === 'Escape') { clearPointer(); return; }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? maxTravel : travel + (event.key === 'ArrowLeft' ? -1 : 1) * viewport.clientWidth * .65;
    window.scrollTo({ top: scrollArea.offsetTop + Math.max(0, Math.min(maxTravel, next)), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  resize();
})();
