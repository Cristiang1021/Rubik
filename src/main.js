import '@fontsource-variable/inter/opsz.css';
import './styles/main.css';
import { initJourney } from './journey.js';
import { initBrief } from './brief.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Variante del fondo final en evaluación: ?final=light (por defecto) o ?final=dark.
const finalVariant = new URLSearchParams(location.search).get('final') === 'dark' ? 'dark' : 'light';

root.classList.add('js');
root.dataset.final = finalVariant;

initJourney({ reduced, finalVariant });
initBrief();

document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const node = document.querySelector(a.getAttribute('href'));
  if (!node) return;
  e.preventDefault();
  window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY, behavior: reduced ? 'instant' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
}));

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    io.unobserve(e.target);
  }), { threshold: 0.13 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('visible'));
}
