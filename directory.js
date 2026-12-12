(() => {
  const size = () => document.body.style.setProperty('--directory-unit', `${document.documentElement.clientWidth / 1727}px`);
  size();
  window.addEventListener('resize', size, { passive: true });

  const header = document.querySelector('.site-header');
  const about = document.querySelector('#about');
  const aboutLink = header?.querySelector('nav a[href="#about"]');
  const playLink = header?.querySelector('nav a[href="play-v2.html"]');
  if (!about || !aboutLink || !playLink) return;
  let frame = 0;
  const updateCurrentSection = () => {
    frame = 0;
    const headerBottom = header.getBoundingClientRect().bottom;
    const readingLine = headerBottom + (innerHeight - headerBottom) * .4;
    const inAbout = about.getBoundingClientRect().top <= readingLine;
    const current = inAbout ? aboutLink : playLink;
    const previous = inAbout ? playLink : aboutLink;
    current.setAttribute('aria-current', inAbout ? 'location' : 'page');
    previous.removeAttribute('aria-current');
  };
  const scheduleUpdate = () => { if (!frame) frame = requestAnimationFrame(updateCurrentSection); };
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('pageshow', scheduleUpdate);
  updateCurrentSection();
})();
