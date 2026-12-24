import { TEAM } from './data/team.js';

const pad = n => String(n).padStart(2, '0');

function media(member) {
  if (member.photo) {
    return `<img src="${member.photo}" alt="${member.photoAlt}" loading="lazy" decoding="async" style="object-position:${member.photoPosition}">`;
  }
  return `<div class="member-placeholder"><span class="member-grid" aria-hidden="true"></span><span>Fotografía pendiente</span></div>`;
}

function template(member, i) {
  const tab = `${member.id}-tab`, panel = `${member.id}-info`;
  return `
    <li class="member" data-color="${member.color}" style="--c: var(--${member.color}); --i: ${i}">
      <button class="member-tab" type="button" id="${tab}" aria-label="${member.name}, ${member.role}" aria-expanded="false" aria-controls="${panel}">
        <span class="member-num">${pad(i + 1)}</span>
        <span class="member-label"><span class="member-label-name">${member.short ?? member.name}</span><span class="member-label-role">${member.role}</span></span>
        <span class="member-sign" aria-hidden="true"></span>
      </button>
      <div class="member-body">
        <div class="member-media">${media(member)}</div>
        <div class="member-info" id="${panel}" role="region" aria-labelledby="${tab}">
          <p class="member-face"><i aria-hidden="true"></i>${member.face}</p>
          <span class="member-big" aria-hidden="true">${pad(i + 1)}</span>
          <h3>${member.name}</h3>
          <p class="member-role">${member.role}</p>
          <p class="member-bio">${member.bio}</p>
        </div>
      </div>
    </li>`;
}

export function initTeam() {
  const list = document.getElementById('team-list');
  if (!list) return null;
  list.innerHTML = TEAM.map(template).join('');

  const items = [...list.children];
  const tabs = items.map(li => li.querySelector('.member-tab'));
  const stacked = matchMedia('(max-width: 760px)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let open = 0, pointer = { x: -1, y: -1 };

  function setOpen(index) {
    open = index;
    items.forEach((li, i) => {
      const on = i === index;
      li.classList.toggle('is-open', on);
      tabs[i].setAttribute('aria-expanded', String(on));
      li.querySelector('.member-info').setAttribute('aria-hidden', String(!on));
    });
  }

  // Ancho que tendrá el panel abierto en reposo: el texto se compone a ese ancho desde el
  // principio y no se recoloca mientras el panel se expande.
  function measure() {
    if (stacked.matches) return list.style.removeProperty('--open-w');
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const grow = parseFloat(getComputedStyle(list).getPropertyValue('--grow')) || 4;
    const free = list.clientWidth - gap * (items.length - 1);
    list.style.setProperty('--open-w', `${Math.round(free * grow / (items.length - 1 + grow))}px`);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      // En móvil un segundo toque cierra la ficha; en escritorio siempre queda una abierta.
      if (stacked.matches && open === i) setOpen(-1);
      else setOpen(i);
    });
    // Solo con movimiento real del ratón: al reorganizarse los paneles bajo un puntero quieto,
    // el navegador emite eventos de entrada que no deben cambiar la selección.
    tab.addEventListener('pointermove', e => {
      const moved = e.clientX !== pointer.x || e.clientY !== pointer.y;
      pointer = { x: e.clientX, y: e.clientY };
      if (moved && open !== i && hover.matches && !stacked.matches) setOpen(i);
    });
    tab.addEventListener('focus', () => { if (!stacked.matches) setOpen(i); });
    tab.addEventListener('keydown', e => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      let next = null;
      if (e.key in keys) next = (i + keys[e.key] + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      tabs[next].focus();
      if (stacked.matches) setOpen(next);
    });
  });

  new ResizeObserver(measure).observe(list);
  stacked.addEventListener('change', () => { measure(); if (open < 0) setOpen(0); });
  measure();
  setOpen(0);
  return { list, items };
}
