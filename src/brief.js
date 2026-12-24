export function initBrief() {
  const form = document.getElementById('brief-form');
  const result = document.getElementById('brief-result');
  const out = document.getElementById('brief-copy');
  const copy = document.getElementById('copy');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = id => document.getElementById(id).value;
    out.value = `BRIEF CREATIVO — ${value('brand')}\n\nObjetivo: ${value('goal')}\n\nIdea inicial: ${value('idea')}`;
    result.hidden = false;
    copy.textContent = 'Copiar brief';
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(out.value);
      copy.textContent = 'Brief copiado';
    } catch {
      out.select();
      copy.textContent = 'Seleccionado, pulsa Ctrl+C para copiar';
    }
  });
}
