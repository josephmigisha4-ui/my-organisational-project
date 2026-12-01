const splash = document.getElementById('siteSplash');
if (splash) {
  let splashTimer;
  const hideSplash = () => {
    if (splash.dataset.hidden === '1') return;
    splash.dataset.hidden = '1';
    splash.classList.add('hidden');
    window.clearTimeout(splashTimer);
    try { sessionStorage.setItem('grSplashSeen', '1'); } catch (e) {}
    window.setTimeout(() => splash.remove(), 520);
  };
  let seen = false;
  try { seen = sessionStorage.getItem('grSplashSeen') === '1'; } catch (e) {}
  if (seen) hideSplash();
  else {
    splashTimer = window.setTimeout(hideSplash, 2900);
    splash.addEventListener('click', hideSplash);
  }
}

const navbar = document.getElementById('mainNavbar');
const progress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');
const navLinks = document.querySelectorAll('.site-nav .nav-link');
const sections = document.querySelectorAll('section[id], header[id]');

function onScroll() {
  const y = window.scrollY;
  if (navbar) navbar.classList.toggle('scrolled', y > 30);
  if (backToTop) backToTop.classList.toggle('show', y > 500);
  if (progress) {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (height > 0 ? (y / height) * 100 : 0) + '%';
  }
  let current = '';
  sections.forEach(section => {
    if (y >= section.offsetTop - 130) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 1700;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    observer.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

document.querySelectorAll('[data-slideshow]').forEach(show => {
  const slides = Array.from(show.querySelectorAll('.slide, .gallery-slide'));
  if (!slides.length) return;
  const dotsHost = show.querySelector('[data-dots]');
  const dots = [];
  let index = 0;
  let timer;

  if (dotsHost) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', () => go(i));
      dotsHost.appendChild(dot);
      dots.push(dot);
    });
  }

  function go(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  }
  function start() { timer = window.setInterval(() => go(index + 1), 5000); }
  function stop() { window.clearInterval(timer); }

  const prev = show.querySelector('[data-prev]');
  const next = show.querySelector('[data-next]');
  if (prev) prev.addEventListener('click', () => { go(index - 1); start(); });
  if (next) next.addEventListener('click', () => { go(index + 1); start(); });
  show.addEventListener('mouseenter', stop);
  show.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  go(0);
  start();
});

document.querySelectorAll('form[data-demo-form]').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.querySelector('[data-name]');
    const interest = form.querySelector('[data-interest]');
    const alertBox = form.parentElement.querySelector('[data-form-alert]');
    if (!alertBox) return;
    const who = name && name.value.trim() ? name.value.trim() : 'Friend';
    const topic = interest && interest.value ? interest.value : 'your request';
    alertBox.textContent = 'Thank you, ' + who + '! Your request for "' + topic + '" has been received. We will contact you shortly.';
    alertBox.classList.remove('d-none');
    form.reset();
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});
