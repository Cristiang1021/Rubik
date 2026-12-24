import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Todas las animaciones posteriores al cubo van ligadas a la posición del scroll (scrub):
// avanzan al bajar y se deshacen exactamente igual al subir, sin estados de "ya visto".
export function initScrollFx({ lenis, reduced }) {
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (reduced) return;

  document.fonts.ready.then(() => {
    headings();
    campaigns();
    team();
    contact();
    ScrollTrigger.refresh();
  });
}

const scrub = (trigger, start, end, extra = {}) => ({ trigger, start, end, scrub: true, ...extra });

function headings() {
  document.querySelectorAll('.work-heading, .team-heading, .contact-intro').forEach(block => {
    const title = block.querySelector('h2');
    const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true });
    const tl = gsap.timeline({ scrollTrigger: scrub(block, 'top 88%', 'top 42%') });
    tl.fromTo(split.lines, { yPercent: 112 }, { yPercent: 0, stagger: 0.14, ease: 'power3.out' }, 0);
    tl.fromTo(block.querySelectorAll(':scope .eyebrow, :scope > p'), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.1, ease: 'power2.out' }, 0.15);
  });
}

function campaigns() {
  const grid = document.querySelector('.work-grid');
  if (!grid) return;
  const projects = [...grid.querySelectorAll('.project')];
  const mm = gsap.matchMedia();

  const reveal = (project, trigger) => {
    const tl = gsap.timeline({ scrollTrigger: trigger });
    tl.fromTo(project.querySelector('.project-art'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
      .fromTo(project.querySelectorAll('.art-word, .art-sub'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.12, ease: 'power3.out' }, 0.25)
      .fromTo(project.querySelector('.project-info'), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power2.out' }, 0.45);
  };

  mm.add('(min-width: 761px)', () => {
    // Las tres piezas se revelan escalonadas y luego se desplazan a distinta velocidad.
    projects.forEach((p, i) => reveal(p, scrub(grid, `top+=${i * 70} 92%`, `top+=${i * 70} 38%`)));
    projects.forEach((p, i) => gsap.fromTo(p, { y: i * 36 }, { y: -i * 36, ease: 'none', scrollTrigger: scrub(grid, 'top bottom', 'bottom top') }));
  });
  mm.add('(max-width: 760px)', () => {
    projects.forEach(p => reveal(p, scrub(p, 'top 95%', 'top 45%')));
  });
}

function team() {
  const list = document.getElementById('team-list');
  if (!list) return;
  const items = [...list.children];
  const mm = gsap.matchMedia();

  mm.add('(min-width: 761px)', () => {
    // Entrada: las seis franjas suben como piezas que encajan. Salida: se separan en vertical.
    gsap.timeline({ scrollTrigger: scrub(list, 'top 92%', 'top 38%') })
      .fromTo(items, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', stagger: 0.12, ease: 'power3.inOut' }, 0)
      .fromTo(list.querySelectorAll('.member-media'), { yPercent: 16 }, { yPercent: 0, stagger: 0.12, ease: 'power2.out' }, 0);
    gsap.fromTo(items, { y: 0 }, { y: i => -18 - (i % 3) * 22, ease: 'none', scrollTrigger: scrub(list, 'center 45%', 'bottom top') });
  });
  mm.add('(max-width: 760px)', () => {
    items.forEach(li => gsap.fromTo(li, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut', scrollTrigger: scrub(li, 'top 96%', 'top 70%') }));
  });
}

function contact() {
  const form = document.getElementById('brief-form');
  const mark = document.querySelector('.contact-mark');
  if (mark) gsap.fromTo(mark, { rotation: -90, scale: 0.6, autoAlpha: 0 }, { rotation: 0, scale: 1, autoAlpha: 1, ease: 'power3.out', scrollTrigger: scrub(mark, 'top 98%', 'top 62%') });
  if (form) gsap.fromTo(form.children, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, ease: 'power2.out', scrollTrigger: scrub(form, 'top 90%', 'top 40%') });
}
