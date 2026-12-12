// Platform, Applications and Research: reveal sections as they scroll into view and
// mark the current category in the sticky category bar.
(() => {
  const openers = [...document.querySelectorAll('.page-chapter-opener')];
  if (!openers.length) return;
  const root = document.documentElement;
  const bar = document.querySelector('.category-jump .container');
  const links = [...document.querySelectorAll('.category-jump a[href^="#"]')];
  let currentId = null;

  const mark = () => {
    const line = window.innerHeight * 0.4;
    let current = null;
    openers.forEach((opener) => {
      if (opener.getBoundingClientRect().top <= line) current = opener;
    });
    const id = current ? current.querySelector('.page-category-title').id : null;
    if (id === currentId) return;
    currentId = id;
    links.forEach((link) => {
      if (id && link.getAttribute('href') === `#${id}`) {
        link.setAttribute('aria-current', 'true');
        if (bar && bar.scrollWidth > bar.clientWidth) {
          bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
        }
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  }, { passive: true });
  window.addEventListener('resize', mark);
  mark();

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const main = document.querySelector('main');
  const sections = [...main.querySelectorAll('section')].filter(
    (section) => !section.classList.contains('page-hero') && !section.parentElement.closest('section')
  );
  const items = [...openers, ...sections];
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      reveal.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((item) => item.setAttribute('data-chapter-reveal', ''));
  root.classList.add('chapters-reveal');
  items.forEach((item) => reveal.observe(item));
})();
