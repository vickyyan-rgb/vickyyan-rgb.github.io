(() => {
  const landing = document.querySelector('.landing');
  const hero = document.querySelector('.hero');
  const wordmark = document.querySelector('.wordmark');
  const sourceWords = [...hero.querySelectorAll('h1 span')];
  const targetWords = [...wordmark.querySelectorAll('span')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const flight = document.createElement('div');
  flight.className = 'name-flight';
  flight.setAttribute('aria-hidden', 'true');
  const words = sourceWords.map(source => {
    const word = document.createElement('span');
    word.textContent = source.textContent;
    flight.append(word);
    return word;
  });
  document.body.append(flight);

  let geometry = [];
  let start = 0;
  let distance = 1;
  let frame = 0;
  let needsMeasure = true;
  const mix = (from, to, progress) => from + (to - from) * progress;
  const entranceOffset = element => {
    const transform = getComputedStyle(element).transform;
    return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
  };
  const readWord = (element, documentSpace, entranceY) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const transform = style.transform === 'none' ? null : new DOMMatrixReadOnly(style.transform);
    const scale = transform ? transform.a : 1;
    return {
      x: rect.left,
      y: rect.top + (documentSpace ? window.scrollY : 0) - entranceY,
      fontSize: parseFloat(style.fontSize) * scale,
      lineHeight: parseFloat(style.lineHeight) * scale,
      letterSpacing: (parseFloat(style.letterSpacing) || 0) * scale,
      fontFamily: style.fontFamily
    };
  };
  const measure = () => {
    start = landing.getBoundingClientRect().top + window.scrollY;
    // Finish before the gallery reaches the fixed header; reverse along the same path.
    distance = Math.round(landing.offsetHeight * .78);
    const heroOffset = entranceOffset(hero);
    const logoOffset = entranceOffset(wordmark);
    geometry = sourceWords.map((source, index) => ({
      from: readWord(source, true, heroOffset),
      to: readWord(targetWords[index], false, logoOffset)
    }));
    needsMeasure = false;
  };
  const render = () => {
    frame = 0;
    if (reducedMotion.matches) {
      document.body.classList.remove('name-morph-active', 'name-morph-docked');
      return;
    }
    if (needsMeasure) measure();
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
    const eased = progress * progress * (3 - 2 * progress);
    words.forEach((word, index) => {
      const { from, to } = geometry[index];
      word.style.transform = `translate3d(${mix(from.x, to.x, eased)}px, ${mix(from.y - start, to.y, eased)}px, 0)`;
      word.style.fontFamily = from.fontFamily;
      word.style.fontSize = `${mix(from.fontSize, to.fontSize, eased)}px`;
      word.style.lineHeight = `${mix(from.lineHeight, to.lineHeight, eased)}px`;
      word.style.letterSpacing = `${mix(from.letterSpacing, to.letterSpacing, eased)}px`;
    });
    document.body.classList.add('name-morph-active');
    document.body.classList.toggle('name-morph-docked', progress === 1);
  };
  const schedule = (remeasure = false) => {
    needsMeasure ||= remeasure;
    if (!frame) frame = requestAnimationFrame(render);
  };
  window.addEventListener('scroll', () => schedule(), { passive: true });
  window.addEventListener('resize', () => schedule(true), { passive: true });
  window.addEventListener('pageshow', () => schedule(true));
  reducedMotion.addEventListener('change', () => schedule(true));
  new ResizeObserver(() => schedule(true)).observe(landing);
  document.fonts.ready.then(() => schedule(true));
  render();
})();
