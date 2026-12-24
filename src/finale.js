import { clamp } from './timeline.js';

const ICON_URL = '/brand/rubik-icon-color.svg';
const easeOutBack = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

// Inserta el icono oficial en línea para poder animar sus piezas por separado.
// Solo se prefijan las clases internas para que sus estilos no afecten al resto del documento.
export async function createFinalIcon(container) {
  const source = await (await fetch(ICON_URL)).text();
  container.innerHTML = source.replace(/<\?xml[^>]*\?>/, '').replace(/cls-/g, 'rk-icon-');
  const svg = container.querySelector('svg');
  svg.removeAttribute('id');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const letters = [...svg.querySelectorAll('.rk-icon-2')];
  const dot = svg.querySelector('.rk-icon-3');

  function update({ rect, iconBase, iconType, iconDot }) {
    container.hidden = iconBase <= 0;
    if (container.hidden) return;
    container.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
    container.style.width = `${rect.width}px`;
    container.style.height = `${rect.height}px`;
    container.style.opacity = iconBase.toFixed(3);
    letters.forEach((el, i) => {
      const t = clamp(iconType * 1.35 - i * 0.08);
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translateY(${((1 - t) * 26).toFixed(2)}px)`;
    });
    dot.style.opacity = iconDot > 0 ? '1' : '0';
    dot.style.transform = `translateY(${(-(1 - easeOutBack(iconDot)) * 190).toFixed(2)}px)`;
  }

  return { update };
}
