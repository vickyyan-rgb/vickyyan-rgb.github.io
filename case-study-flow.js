(() => {
 const main = document.querySelector('.project-page-main');
 if (!main) return;
 const chapters = main.querySelector('.flow-nav, .chapter-nav');
 const chapterLinks = chapters ? [...chapters.querySelectorAll('a[href^="#"]')] : [];
 const chapterTargets = chapterLinks.map(link => document.getElementById(link.hash.slice(1)));
 if (chapters) {
  document.body.classList.add('case-with-chapters');
  chapters.classList.add('case-chapter-rail');
  chapters.setAttribute('aria-label', 'Case study chapters');
  // Keep the fixed rail outside animated content and its transformed ancestors.
  document.body.append(chapters);
 }
 const progress = document.createElement('div');
 progress.className = 'case-reading-progress';
 progress.setAttribute('role','progressbar');
 progress.setAttribute('aria-label','Case study reading progress');
 progress.setAttribute('aria-valuemin','0');
 progress.setAttribute('aria-valuemax','100');
 const fill = document.createElement('span'); progress.append(fill); document.body.append(progress);
 let queued = false;
 const update = () => {
  queued = false;
  const range = document.documentElement.scrollHeight - innerHeight;
  const fraction = range > 0 ? Math.max(0,Math.min(1,scrollY/range)) : 1;
  fill.style.transform = `scaleX(${fraction})`;
  progress.setAttribute('aria-valuenow',Math.round(fraction*100));
  let current = 0;
  const readingLine = Math.max(160, innerHeight * .3);
  chapterTargets.forEach((target, index) => {
   if (target && target.getBoundingClientRect().top <= readingLine) current = index;
  });
  if (fraction >= .999) current = chapterLinks.length - 1;
  chapterLinks.forEach((link, index) => {
   if (index === current) link.setAttribute('aria-current', 'location');
   else link.removeAttribute('aria-current');
  });
 };
 const schedule = () => {if (!queued) {queued=true;requestAnimationFrame(update);}};
 addEventListener('scroll',schedule,{passive:true}); addEventListener('resize',schedule,{passive:true});
 addEventListener('load',schedule); new ResizeObserver(schedule).observe(main); update();
 if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
 // NMDP owns its own reveal timing; use the same gentle pacing for existing cases.
 if (!document.querySelector('.flow-reading')) return;
 document.documentElement.classList.add('flow-motion');
 const observer = new IntersectionObserver(entries => entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
 }),{rootMargin:'0px 0px -10% 0px',threshold:.05});
 main.querySelectorAll('.flow-reading, .project-body figure, [data-flow-heading]').forEach(el=>{
  if(el.closest('[class*="opening"]')) return;
  el.classList.add('flow-reveal');observer.observe(el);
 });
})();
