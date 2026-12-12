(() => {
  const projects = window.designProjects;
  const currentFile = location.pathname.split('/').pop();
  const fromPlay = new URLSearchParams(location.search).get('from') === 'play'
    || ['project-block.html', 'project-sketch-a-home.html'].includes(currentFile);
  const createFooter = () => {
    const footer = document.createElement('footer');
    footer.className = 'project-footer';
    const nav = document.createElement('nav');
    nav.className = 'project-switcher';
    nav.setAttribute('aria-label', 'Explore Design projects');
    const plane = document.createElement('div');
    plane.className = 'project-switcher-plane';
    for (const project of projects) {
      const link = document.createElement('a');
      link.className = 'project-switcher-icon';
      link.href = project.href || `/?instant=1&project=${project.slug}#design`;
      link.setAttribute('aria-label', `Open ${project.title}`);
      if (project.href === currentFile) link.setAttribute('aria-current', 'page');
      for (const key of ['x', 'y', 'w', 'h']) link.style.setProperty(`--${key}`, project.mini[key]);
      const label = document.createElement('span');
      label.textContent = project.title;
      label.setAttribute('aria-hidden', 'true');
      link.append(label);
      plane.append(link);
    }
    nav.append(plane);
    footer.append(nav);
    return footer;
  };
  const main = document.querySelector('.project-page-main');
  if (main && !fromPlay) main.append(createFooter());
  if (main && fromPlay) {
    document.body.classList.add('play-project');
    document.querySelector('.site-header a[href="/?instant=1#design"]')?.removeAttribute('aria-current');
    document.querySelector('.site-header a[href="play-v2.html"]')?.setAttribute('aria-current', 'page');
  }
  const dialog = document.querySelector('.playground-detail');
  if (dialog) {
    dialog.prepend(document.querySelector('body > .site-header').cloneNode(true));
  }
  const resize = () => {
    const scale = Math.max(.8, Math.min(innerWidth / 1728, innerHeight / 1092, 1.5));
    document.querySelectorAll('.project-footer').forEach(footer => footer.style.setProperty('--project-map-scale', scale));
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!dialog && !fromPlay) return;
  const scroller = dialog || document.scrollingElement;
  const scrollEvents = dialog || window;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let returning = false;
  let returnTimer = 0;
  let lastWheel = 0;
  let bottomSince = 0;
  let bottomArmed = false;
  let bottomPressure = 0;
  let touchStart = null;
  const upwardGesture = [];
  const isOpen = () => !dialog || dialog.open;
  const atBottom = () => scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 3;
  const resetReturn = () => {
    clearTimeout(returnTimer);
    returning = false;
    lastWheel = 0;
    bottomSince = 0;
    bottomArmed = false;
    bottomPressure = 0;
    touchStart = null;
    upwardGesture.length = 0;
    document.body.classList.remove('is-returning-to-play');
  };
  const returnToPlay = () => {
    if (returning) return;
    returning = true;
    document.querySelectorAll('video, audio').forEach(media => media.pause());
    document.body.classList.add('is-returning-to-play');
    returnTimer = setTimeout(() => location.assign('play-v2.html'), reducedMotion.matches ? 0 : 210);
  };
  const updateBottom = () => {
    if (!atBottom()) {
      bottomSince = 0;
      bottomArmed = false;
      bottomPressure = 0;
    } else if (!bottomSince) bottomSince = performance.now();
  };
  scrollEvents.addEventListener('scroll', updateBottom, { passive: true });
  scrollEvents.addEventListener('wheel', event => {
    if (!isOpen() || event.ctrlKey || document.fullscreenElement) return;
    if (returning) { event.preventDefault(); return; }
    if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      upwardGesture.length = 0;
      bottomArmed = false;
      bottomPressure = 0;
      return;
    }
    const now = performance.now();
    const freshGesture = now - lastWheel > 160;
    lastWheel = now;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
    const delta = event.deltaY * unit;
    if (delta < 0) {
      bottomArmed = false;
      bottomPressure = 0;
      upwardGesture.push({ time: now, distance: -delta });
      while (upwardGesture.length && now - upwardGesture[0].time > 220) upwardGesture.shift();
      const distance = upwardGesture.reduce((sum, sample) => sum + sample.distance, 0);
      const peak = upwardGesture.reduce((max, sample) => Math.max(max, sample.distance), 0);
      if (peak >= 48 && distance >= Math.max(320, Math.min(440, scroller.clientHeight * .28))) {
        event.preventDefault();
        returnToPlay();
      }
      return;
    }
    upwardGesture.length = 0;
    if (!atBottom()) return;
    updateBottom();
    // Reaching the end does not dismiss the project. A fresh scroll at the
    // bottom does, so a long gesture cannot skip the final text or spreads.
    if (freshGesture && now - bottomSince >= 140) {
      bottomArmed = true;
      bottomPressure = 0;
    }
    if (bottomArmed) {
      event.preventDefault();
      bottomPressure += delta;
      if (bottomPressure >= 80) returnToPlay();
    }
  }, { passive: false });
  scrollEvents.addEventListener('touchstart', event => {
    touchStart = isOpen() && atBottom() && event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });
  scrollEvents.addEventListener('touchmove', event => {
    if (touchStart === null || !isOpen() || event.touches.length !== 1 || document.fullscreenElement) return;
    if (touchStart - event.touches[0].clientY > 90) {
      event.preventDefault();
      returnToPlay();
      touchStart = null;
    }
  }, { passive: false });
  const endTouch = () => { touchStart = null; };
  scrollEvents.addEventListener('touchend', endTouch, { passive: true });
  scrollEvents.addEventListener('touchcancel', endTouch, { passive: true });
  dialog?.addEventListener('close', resetReturn);
  window.addEventListener('pageshow', resetReturn);
})();
