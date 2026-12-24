import { createCanvasCube, MOVES, smooth } from './cube/canvas-cube.js';

const clamp = (a, min = 0, max = 1) => Math.max(min, Math.min(max, a));
const LAST = 5;

export function initJourney({ reduced, finalVariant }) {
  const journey = document.getElementById('inicio');
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('rubik');
  const nav = document.querySelector('.nav');
  const scenes = [...document.querySelectorAll('.scene')];
  const buttons = [...document.querySelectorAll('[data-jump]')];
  const fill = document.getElementById('progress-fill');
  const pct = document.getElementById('progress-number');
  const stageLabel = document.getElementById('stage-label');
  const cube = createCanvasCube(canvas);
  const finalDark = finalVariant === 'dark';

  let journeyTop = 0, travel = 1;
  let phase = 0, targetPhase = 0, progress = 0, target = 0, section = -1, raf = 0;

  function measure() {
    journeyTop = journey.getBoundingClientRect().top + window.scrollY;
    travel = Math.max(1, journey.offsetHeight - stage.offsetHeight);
  }

  function render() {
    cube.render({ phase, progress, dark: finalDark && section === LAST });
  }

  function setScene(index) {
    if (index === section) return;
    section = index;
    scenes.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      s.setAttribute('aria-hidden', String(i !== index));
      s.querySelectorAll('a').forEach(a => { a.tabIndex = i === index ? 0 : -1; });
    });
    buttons.forEach((b, i) => {
      b.classList.toggle('selected', i === index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    stage.dataset.scene = String(index);
    stageLabel.textContent = scenes[index].dataset.stage;
  }

  function updateUI() {
    const value = Math.round(phase * 100);
    fill.style.width = `${phase * 100}%`;
    pct.textContent = `${String(value).padStart(2, '0')}%`;
    const local = clamp(phase * LAST - section + 0.5);
    stage.style.setProperty('--ghost-shift', `${(local - 0.5) * 52}px`);
    stage.style.setProperty('--ghost-scale', (0.96 + local * 0.07).toFixed(3));
    scenes[section].querySelectorAll('.piece').forEach((el, i) => {
      el.style.setProperty('--piece', reduced ? 1 : smooth(clamp((local - i * 0.06) / 0.26)).toFixed(3));
    });
    nav.classList.toggle('on-dark', finalDark && section === LAST && window.scrollY < journeyTop + travel + 20);
  }

  function frame() {
    setScene(Math.round(phase * LAST));
    render();
    updateUI();
  }

  function tick() {
    raf = 0;
    const a = targetPhase - phase, b = target - progress;
    phase = Math.abs(a) < 0.0003 ? targetPhase : phase + a * 0.23;
    progress = Math.abs(b) < 0.004 ? target : progress + b * 0.23;
    frame();
    if (phase !== targetPhase || progress !== target) raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    targetPhase = clamp((window.scrollY - journeyTop) / travel);
    target = MOVES * clamp((targetPhase - 0.012) / 0.928);
    if (reduced) { phase = targetPhase; progress = target; frame(); }
    else if (!raf) raf = requestAnimationFrame(tick);
  }

  function onResize() {
    measure();
    cube.resize();
    onScroll();
    render();
  }

  buttons.forEach((b, i) => b.addEventListener('click', e => {
    if (e.detail > 0) b.blur();
    window.scrollTo({ top: journeyTop + travel * (i === LAST ? 0.97 : i / LAST), behavior: reduced ? 'instant' : 'smooth' });
  }));

  new ResizeObserver(onResize).observe(canvas);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  measure();
  cube.resize();
  onScroll();
  setScene(0);
  frame();
}
