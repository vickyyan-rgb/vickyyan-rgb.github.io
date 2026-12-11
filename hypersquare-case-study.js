(() => {
  const tabs = [...document.querySelectorAll('[data-step]')];
  const activate = tab => {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault(); activate(tabs[next]); tabs[next].focus();
    });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelector('.hs-workspace img').src = 'assets/wireframe-10/hypersquare-home.png';
    return;
  }
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('hs-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible'); observer.unobserve(entry.target);
    }
  }), { rootMargin: '0px 0px -10% 0px', threshold: .06 });
  document.querySelectorAll('.hs-reveal').forEach(element => observer.observe(element));
})();
