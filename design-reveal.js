(() => {
// Large transparent artwork is served as compressed WebP.
const webpAssets = new Set(['imgImage35', 'imgImage37', 'imgImage38']);
  const viewport = document.querySelector('.v3-gallery .v3-viewport');
  if (!viewport) return;
  const canvas = viewport.querySelector('.v3-canvas');
  const svgNS = 'http://www.w3.org/2000/svg';
  const imageRoot = 'assets/wireframe-16/';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const readBox = node => Object.fromEntries(['x', 'y', 'w', 'h'].map(key => [key, Number(node.style.getPropertyValue(`--${key}`))]));
  const setBox = (node, box) => ['x', 'y', 'w', 'h'].forEach(key => node.style.setProperty(`--${key}`, box[key]));
  const inside = (point, box) => point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;

  // Keep the existing Frame 11 artwork, hit targets, and scroll controller.
  const cover = document.createElement('div');
  cover.className = 'v3-reveal-cover';
  const underlay = document.createElement('div');
  underlay.className = 'v3-reveal-underlay';
  underlay.dataset.figmaNode = '118:150';
  underlay.setAttribute('aria-hidden', 'true');
  const originalSlots = [...canvas.children].filter(node => node.classList.contains('v3-slot') && !node.classList.contains('v3-project-link'));
  const coverSlots = originalSlots.map(node => ({ id: node.dataset.figmaNode, box: readBox(node), image: node.tagName === 'IMG' }));

  // Frame 16 retains Frame 11's base geometry and adds its four color images.
  const layerMapping = {
    '94:557': ['118:151'], '94:556': ['118:152', 'imgUntitled25'],
    '90:498': ['118:153', 'imgImage9'], '90:497': ['118:154'],
    '90:506': ['118:155', 'imgImage21'], '90:496': ['118:156'],
    '90:499': ['118:157', 'imgImage11'], '90:501': ['118:158'],
    '90:521': ['118:159'], '118:121': ['118:160'],
    '90:502': ['118:161', 'imgImage15'], '90:510': ['118:162', 'imgImage15'],
    '90:511': ['118:163', 'imgImage26'], '90:500': ['118:164'],
    '90:514': ['118:165'], '101:28': ['118:166', 'imgImage19'],
    '118:119': ['118:167']
  };
  for (const node of originalSlots) {
    const [id, asset] = layerMapping[node.dataset.figmaNode];
    const copy = node.cloneNode(true);
    copy.dataset.figmaNode = id;
    if (asset) {
      const image = copy.tagName === 'IMG' ? copy : copy.querySelector('img');
      image.src = `${imageRoot}${asset}.${webpAssets.has(asset) ? 'webp' : 'png'}`;
    }
    if (copy.tagName === 'A') {
      copy.removeAttribute('href');
      copy.removeAttribute('tabindex');
    }
    underlay.append(copy);
    cover.append(node);
  }
  canvas.prepend(underlay, cover);
  // Reveal the original name pattern only behind the artwork, in white gaps.
  const namePattern = document.createElement('div');
  namePattern.className = 'v3-name-pattern';
  namePattern.setAttribute('aria-hidden', 'true');
  cover.prepend(namePattern);
  let overWhiteSpace = false;

  const videoBox = { x: 205, y: 223, w: 1333, h: 712 };
  const video = document.createElement('video');
  video.className = 'v3-slot v3-preview-video';
  setBox(video, videoBox);
  video.src = 'assets/previews/block-sketch-hover.mp4';
  video.poster = 'assets/previews/block-sketch-hover-poster.jpg';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', 'Block / Sketch project preview');
  video.dataset.rectangle = '18';
  // Keep video above the masked cover so nested pattern masks cannot occlude it.
  video.hidden = true;
  video.style.zIndex = '1';
  canvas.append(video);

  const foreground = [
    { id: '118:189', asset: 'imgImage37', project: 'block-sketch', x: 305, y: 270, w: 441, h: 683 },
    { id: '118:187', asset: 'imgImage35', project: 'you-me-we-it', x: 1876, y: 305, w: 1453, h: 594, crop: { w: 100.02, h: 163.13, x: -.01, y: -26.43 } },
    { id: '118:190', asset: 'imgImage38', project: 'embodied-cognition', x: 3628, y: 354, w: 881, h: 470 },
    { id: '118:186', asset: 'imgImage16', project: 'nmdp', x: 5323, y: 313, w: 999, h: 558, crop: { w: 100.11, h: 100.72, x: -.05, y: -.72 } },
    // Flip keeps its own artwork folder; the lit front elevation sits exactly over the white one.
    { id: 'flip-color', src: 'assets/flip/gallery-hover.jpg', project: 'flip', x: 8308, y: 472, w: 800, h: 254 }
  ];
  for (const slot of foreground) {
    const node = document.createElement(slot.crop ? 'div' : 'img');
    node.className = 'v3-slot v3-reveal-art';
    node.dataset.figmaNode = slot.id;
    setBox(node, slot);
    const image = slot.crop ? document.createElement('img') : node;
    image.src = slot.src || `${imageRoot}${slot.asset}.${webpAssets.has(slot.asset) ? 'webp' : 'png'}`;
    image.alt = '';
    image.draggable = false;
    if (slot.crop) {
      node.classList.add('v3-reveal-crop');
      Object.entries(slot.crop).forEach(([key, value]) => node.style.setProperty(`--crop-${key}`, `${value}%`));
      node.append(image);
    }
    if (slot.project === 'block-sketch') {
      node.classList.add('v3-video-foreground');
      node.hidden = true;
      node.style.zIndex = '2';
      canvas.append(node);
    } else underlay.append(node);
  }

  const svgNode = (tag, attributes = {}) => {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };
  const svgBox = box => ({ x: box.x, y: box.y, width: box.w, height: box.h });
  const defsSVG = svgNode('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
  defsSVG.classList.add('v3-reveal-defs');
  const defs = svgNode('defs');
  const feather = svgNode('radialGradient', { id: 'v3-cursor-feather' });
  for (const [offset, opacity] of [['0%', 1], ['45%', 1], ['65%', .82], ['82%', .35], ['94%', .07], ['100%', 0]]) {
    feather.append(svgNode('stop', { offset, 'stop-color': 'black', 'stop-opacity': opacity }));
  }
  const projectFeather = svgNode('filter', { id: 'v3-project-feather', x: '-15%', y: '-15%', width: '130%', height: '130%', 'color-interpolation-filters': 'sRGB' });
  const projectBlur = svgNode('feGaussianBlur', { stdDeviation: 18 });
  projectFeather.append(projectBlur);
  const mask = svgNode('mask', { id: 'v3-design-reveal-mask', maskUnits: 'userSpaceOnUse', maskContentUnits: 'userSpaceOnUse', x: 0, y: 0, width: 9999, height: 1092 });
  mask.style.maskType = 'luminance';
  mask.append(svgNode('rect', { x: 0, y: 0, width: 9999, height: 1092, fill: 'white' }));
  const cursorHole = svgNode('circle', { cx: 0, cy: 0, r: 0, fill: 'url(#v3-cursor-feather)' });
  const projectHoles = svgNode('g', { fill: 'black' });
  mask.append(cursorHole, projectHoles);
  defs.append(feather, projectFeather, mask);
  defsSVG.append(defs);
  canvas.append(defsSVG);

  const imageProjects = {
    '90:498': 'block-sketch', '90:506': 'you-me-we-it', '101:28': 'you-me-we-it',
    '90:499': 'embodied-cognition', '90:502': 'nmdp', '90:510': 'nmdp',
    '90:511': 'hypersquare', '118:119': 'flip'
  };
  const projectBoxes = new Map(window.designProjects.map(project => [project.slug, {
    ...project,
    box: coverSlots.find(slot => slot.id === project.panel).box,
    art: coverSlots.filter(slot => imageProjects[slot.id] === project.slug).map(slot => slot.box).concat(foreground.filter(slot => slot.project === project.slug))
  }]));
  for (const node of cover.querySelectorAll('.v3-slot')) {
    const slug = imageProjects[node.dataset.figmaNode];
    if (slug) { node.classList.add('v3-pop-art'); node.dataset.project = slug; }
  }
  foreground.forEach(slot => {
    const node = canvas.querySelector('[data-figma-node="'+slot.id+'"]');
    node.classList.add('v3-pop-art'); node.dataset.project = slot.project;
  });
  let pointer = null;
  let previousPointer = null;
  let active = null;
  let focusProject = null;
  let speed = 0;
  let radius = 0;
  let animation = 0;
  let lastFrame = 0;

  const title = document.createElement('span');
  title.className = 'v3-hover-title';
  title.hidden = true;
  canvas.append(title);
  const activate = slug => {
    if (slug === active) return;
    active = slug;
    canvas.dataset.revealedProject = slug || '';
    video.hidden = slug !== 'block-sketch';
    canvas.querySelectorAll('.v3-video-foreground').forEach(node => { node.hidden = slug !== 'block-sketch'; });
    projectHoles.replaceChildren();
    const project = projectBoxes.get(slug);
    title.hidden = !project;
    canvas.querySelectorAll('.v3-pop-art').forEach(node => node.classList.toggle('is-popped', node.dataset.project === slug));
    if (project) {
      const art = foreground.find(item=>item.project===slug) || project.art[0];
      title.textContent = project.title.replace(/\s*\/\s*/g, '/');
      const left = slug === 'block-sketch' ? art.x+art.w+30 : project.box.x+project.box.w*.38;
      title.style.left = left+'px';
      title.style.top = (project.box.y+project.box.h)+'px';
      title.style.width = (project.box.x+project.box.w-left-25)+'px';
      title.style.fontSize = Math.min(110,(project.box.x+project.box.w-left-25)/(title.textContent.length*.5))+'px';
    }
    if (project) {
      for (const box of [project.box, ...project.art.map(box => ({x:box.x-box.w*.06,y:box.y-box.h*.06,w:box.w*1.12,h:box.h*1.12}))]) projectHoles.append(svgNode('rect', svgBox(box)));
    }
    if (slug === 'block-sketch' && !document.hidden) {
      video.play().catch(() => {}); // Keep the poster if browser playback is unavailable.
    } else {
      video.pause();
      
    }
  };
  const updatePointer = () => {
    if (focusProject && !pointer) { activate(focusProject); return; }
    if (!pointer || document.hidden) { activate(null); cursorHole.setAttribute('r', 0); return; }
    const bounds = canvas.getBoundingClientRect();
    const scale = bounds.width / 9999;
    projectBlur.setAttribute('stdDeviation', 12 / scale);
    const point = { x: (pointer.x - bounds.left) / scale, y: (pointer.y - bounds.top) / scale };
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const valid = !document.body.classList.contains('intro-active') && pointer.y >= header.bottom
      && inside(point, { x: 0, y: 0, w: 9999, h: 1092 });
    const topSlot = valid ? [...coverSlots].reverse().find(slot => inside(point, slot.box)) : null;
    let slug = topSlot?.image ? imageProjects[topSlot.id] : null;
    // Color artwork can extend beyond its original silhouette (Image 37's base).
    if (!slug && active && valid && foreground.some(slot => slot.project === active && inside(point, slot))) slug = active;
    overWhiteSpace = valid && !topSlot;
    namePattern.style.setProperty('--pattern-x', point.x + 'px');
    namePattern.style.setProperty('--pattern-y', point.y + 'px');
    namePattern.style.setProperty('--pattern-radius', (145 / scale) + 'px');
    namePattern.style.opacity = overWhiteSpace ? '1' : '0';
    activate(slug || null);
    cursorHole.setAttribute('cx', point.x);
    cursorHole.setAttribute('cy', point.y);
    cursorHole.setAttribute('r', 0);
  };
  const clearPointer = () => {
    namePattern.style.opacity = '0';
    overWhiteSpace = false;
    pointer = previousPointer = null;
    speed = radius = 0;
    cancelAnimationFrame(animation);
    animation = 0;
    cursorHole.setAttribute('r', 0);
    activate(focusProject);
  };
  const trail = document.createElement('div');
  trail.className = 'v3-letter-trail';
  trail.setAttribute('aria-hidden','true');
  document.body.append(trail);
  const letters = 'VICKY YAN TONGYAN ';
  let letterIndex = 0;
  let lastLetter = null;
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !event.target.closest('.v3-viewport')) {
      clearPointer(); lastLetter = null; return;
    }
    focusProject = null;
    pointer = {x:event.clientX,y:event.clientY};
    updatePointer();
    if (active || overWhiteSpace || reducedMotion.matches) { lastLetter = null; return; }
    if (lastLetter && Math.hypot(pointer.x-lastLetter.x,pointer.y-lastLetter.y)<24) return;
    const letter = document.createElement('span');
    letter.textContent = letters[letterIndex++ % letters.length];
    letter.style.left = pointer.x+'px';
    letter.style.top = pointer.y+'px';
    trail.append(letter);
    lastLetter = {...pointer};
    if (trail.children.length > 45) trail.firstElementChild.remove();
    letter.addEventListener('animationend',()=>letter.remove(),{once:true});
  });
  viewport.addEventListener('pointerleave', clearPointer);
  viewport.addEventListener('pointercancel', clearPointer);
  const updateView = () => { updatePointer(); };
  viewport.addEventListener('scroll', updateView, { passive: true });
  window.addEventListener('scroll', updateView, { passive: true });
  window.addEventListener('resize', () => { clearPointer(); }, { passive: true });
  const resetInteraction = () => { focusProject = null; clearPointer(); };
  window.addEventListener('blur', resetInteraction);
  document.documentElement.addEventListener('pointerleave', resetInteraction);
  document.addEventListener('pointercancel', resetInteraction);

  document.addEventListener('visibilitychange', () => { if (document.hidden) resetInteraction(); });
  window.addEventListener('pagehide', resetInteraction);
  window.addEventListener('pageshow', resetInteraction);
  canvas.querySelectorAll('.v3-project-link').forEach(link => {
    const project = window.designProjects.find(item => item.href === link.getAttribute('href'));
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) { focusProject = project.slug; clearPointer(); }
    });
    link.addEventListener('blur', () => { focusProject = null; clearPointer(); });
  });
})();
