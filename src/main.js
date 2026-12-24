import '@fontsource-variable/inter/opsz.css';
import 'lenis/dist/lenis.css';
import './styles/main.css';
import Lenis from 'lenis';
import { initJourney } from './journey.js';
import { initTeam } from './team.js';
import { initScrollFx } from './scroll-fx.js';
import { initBrief } from './brief.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Variante del fondo final en evaluación: ?final=light (por defecto) o ?final=dark.
const finalVariant = new URLSearchParams(location.search).get('final') === 'dark' ? 'dark' : 'light';

root.classList.add('js');
root.dataset.final = finalVariant;

// Lenis se mueve con el reloj de GSAP (ver scroll-fx.js) para que ScrollTrigger y el scroll
// suavizado avancen en el mismo fotograma.
const lenis = reduced ? null : new Lenis({ autoRaf: false, lerp: 0.09 });
const scrollTo = top => (lenis ? lenis.scrollTo(top, { duration: 1.6 }) : window.scrollTo({ top, behavior: 'instant' }));

initJourney({ reduced, smoothScroll: Boolean(lenis), finalVariant, scrollTo });
initTeam();
initScrollFx({ lenis, reduced });
initBrief();

document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const node = document.querySelector(a.getAttribute('href'));
  if (!node) return;
  e.preventDefault();
  scrollTo(node.getBoundingClientRect().top + window.scrollY);
  history.replaceState(null, '', a.getAttribute('href'));
}));
