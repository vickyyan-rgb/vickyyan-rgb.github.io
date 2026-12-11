(() => {
 if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {rootMargin:'0px 0px -12% 0px',threshold:0.08});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 }
})();
