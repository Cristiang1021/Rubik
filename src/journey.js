import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { COLOR_KEYS } from './brand.js';
import { createFinalIcon } from './finale.js';
import { CENTERS, LAST, clamp, sceneAt, localAt, movesAt, poseAt, focusAt, finaleAt, smooth } from './timeline.js';

gsap.registerPlugin(SplitText);

// Three.js se carga en paralelo mediante import() dinámico para que el encabezado,
// los textos, la navegación y el scroll respondan al instante sin esperar al motor 3D.
async function loadCube(canvas) {
  try {
    const { createWebGLCube } = await import('./cube/webgl-cube.js');
    return { cube: createWebGLCube(canvas), canvas };
  } catch (error) {
    console.warn('WebGL no disponible, se usa el cubo en Canvas 2D.', error);
    const { createCanvasCube } = await import('./cube/canvas-cube.js');
    const fresh = canvas.cloneNode();
    fresh.classList.add('fallback');
    canvas.replaceWith(fresh);
    return { cube: createCanvasCube(fresh), canvas: fresh };
  }
}

export function initJourney({ reduced, smoothScroll, finalVariant, scrollTo }) {
  const journey = document.getElementById('inicio');
  const stage = document.getElementById('stage');
  const nav = document.querySelector('.nav');
  const scenes = [...document.querySelectorAll('.scene')];
  const buttons = [...document.querySelectorAll('[data-jump]')];
  const fill = document.getElementById('progress-fill');
  const pct = document.getElementById('progress-number');
  const stageLabel = document.getElementById('stage-label');
  const iconHost = stage.querySelector('.final-icon');
  const finalDark = finalVariant === 'dark';

  let canvas = document.getElementById('rubik');
  let cube = null, webgl = false, icon = null;

  const splits = new Map();
  if (!reduced) {
    document.fonts.ready.then(() => scenes.forEach(scene => {
      const heading = scene.querySelector('h1, h2');
      splits.set(scene, SplitText.create(heading, { type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true }));
    })).then(() => revealHeading(scenes[section]));
  }

  let journeyTop = 0, travel = 1, phase = 0, targetPhase = 0, section = -1, raf = 0;

  function measure() {
    journeyTop = journey.getBoundingClientRect().top + window.scrollY;
    travel = Math.max(1, journey.offsetHeight - stage.offsetHeight);
  }

  // Al bajar, las líneas suben desde su máscara; al volver hacia arriba, entran desde arriba.
  function revealHeading(scene, backwards = false) {
    const split = splits.get(scene);
    if (!split) return;
    const lines = backwards ? [...split.lines].reverse() : split.lines;
    gsap.fromTo(lines, { yPercent: backwards ? -115 : 115 }, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.09, overwrite: true });
  }

  function setScene(index) {
    if (index === section) return;
    const backwards = index < section;
    section = index;
    scenes.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      s.setAttribute('aria-hidden', String(i !== index));
      s.querySelectorAll('a').forEach(a => { a.tabIndex = i === index ? 0 : -1; });
    });
    buttons.forEach((b, i) => {
      b.classList.toggle('selected', i === index);
      b.classList.toggle('done', i < index);
      if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    stage.dataset.scene = String(index);
    stageLabel.textContent = scenes[index].dataset.stage;
    revealHeading(scenes[index], backwards);
  }

  function updateUI() {
    fill.style.width = `${phase * 100}%`;
    pct.textContent = `${String(Math.round(phase * 100)).padStart(2, '0')}%`;
    const local = localAt(phase, section);
    stage.style.setProperty('--ghost-shift', `${(local - 0.5) * 52}px`);
    stage.style.setProperty('--ghost-scale', (0.96 + local * 0.07).toFixed(3));
    scenes[section].querySelectorAll('.piece').forEach((el, i) => {
      el.style.setProperty('--piece', reduced ? 1 : smooth(clamp((local - i * 0.06) / 0.26)).toFixed(3));
    });
    nav.classList.toggle('on-dark', finalDark && section === LAST && window.scrollY < journeyTop + travel + 20);
  }

  function frame() {
    setScene(sceneAt(phase));
    if (cube) {
      const moves = movesAt(phase);
      if (webgl) {
        const finale = finaleAt(phase);
        cube.update({ pose: poseAt(phase), moves, focus: focusAt(phase, COLOR_KEYS), morph: finale.morph });
        // El icono aparece sobre la placa opaca; el cubo solo se desvanece cuando el icono ya la cubre
        // casi por completo, para que sus esquinas rectas no se vean saltar.
        canvas.style.opacity = (1 - smooth(clamp((finale.iconBase - 0.55) / 0.45))).toFixed(3);
        icon?.update({ rect: cube.frontRect(), ...finale });
      } else {
        cube.render({ phase, progress: moves, dark: finalDark && section === LAST });
      }
    }
    updateUI();
  }

  function tick() {
    raf = 0;
    const d = targetPhase - phase;
    phase = Math.abs(d) < 0.0002 ? targetPhase : phase + d * 0.2;
    frame();
    if (phase !== targetPhase) raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    targetPhase = clamp((window.scrollY - journeyTop) / travel);
    // Con Lenis el scroll ya llega suavizado; sin él, se suaviza aquí.
    if (reduced || smoothScroll) { phase = targetPhase; frame(); }
    else if (!raf) raf = requestAnimationFrame(tick);
  }

  function onResize() {
    measure();
    cube?.resize();
    onScroll();
    frame();
  }

  buttons.forEach((b, i) => b.addEventListener('click', e => {
    if (e.detail > 0) b.blur();
    scrollTo(journeyTop + travel * (i === LAST ? 1 : CENTERS[i]));
  }));

  new ResizeObserver(onResize).observe(stage);
  window.addEventListener('scroll', onScroll, { passive: true });
  measure();
  onScroll();
  frame();

  loadCube(canvas).then(res => {
    cube = res.cube;
    canvas = res.canvas;
    webgl = cube.kind === 'webgl';
    if (webgl) {
      createFinalIcon(iconHost).then(api => { icon = api; frame(); }).catch(() => {});
      if (!reduced && matchMedia('(pointer: fine)').matches) {
        stage.addEventListener('pointermove', e => cube.setPointer(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1));
        stage.addEventListener('pointerleave', () => cube.setPointer(0, 0));
      }
    }
    cube.resize();
    frame();
  });
}
