// Home page chapters: reveal each category and its subject cards as they scroll
// into view, and mark the current chapter in the side rail.
(() => {
  const chapters = [...document.querySelectorAll('.home-chapter')];
  if (!chapters.length || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const links = [...document.querySelectorAll('.home-chapter-rail [data-chapter-link]')];

  const active = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      chapters.forEach((chapter) => chapter.classList.toggle('is-active', chapter === entry.target));
      links.forEach((link) => {
        if (link.dataset.chapterLink === entry.target.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  chapters.forEach((chapter) => active.observe(chapter));

  const section = document.getElementById('domains');
  if (section) {
    new IntersectionObserver(([entry]) => {
      root.classList.toggle('chapters-in-view', entry.isIntersecting);
    }, { rootMargin: '-35% 0px -35% 0px' }).observe(section);
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...document.querySelectorAll('.home-chapter-intro, .home-chapter .domain-card')];
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      reveal.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  root.classList.add('chapters-reveal');
  items.forEach((item) => reveal.observe(item));
})();
