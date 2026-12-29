// Carrusel en arco. Cada elemento con data-i pertenece a la diapositiva i (foto, texto, etc.).
// El script solo pone --off (distancia a la actual, con vuelta) y data-active; el CSS hace el resto.
export function carousel(root: HTMLElement, onChange?: (i: number) => void) {
  const items = [...root.querySelectorAll<HTMLElement>('[data-i]')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const status = root.querySelector<HTMLElement>('[role="status"]');
  const auto = root.querySelector<HTMLButtonElement>('[data-auto]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const n = dots.length;
  let current = 0;
  let timer = 0;

  // distancia más corta de b a a dando la vuelta
  const wrap = (d: number) => {
    const m = ((d % n) + n) % n;
    return m > n / 2 ? m - n : m;
  };

  function show(i: number) {
    const next = ((i % n) + n) % n;
    if (next === current) return;
    const step = wrap(next - current);
    for (const el of items) {
      const from = wrap(Number(el.dataset.i) - current);
      const off = wrap(Number(el.dataset.i) - next);
      // la que da la vuelta aparece del otro lado en vez de cruzar por enfrente
      const jumps = off !== from - step;
      if (jumps) el.style.transition = 'none';
      el.style.setProperty('--off', String(off));
      el.toggleAttribute('data-active', off === 0);
      if (jumps) {
        void el.offsetWidth;
        el.style.transition = '';
        if (!reduced.matches) el.animate({ opacity: [0, getComputedStyle(el).opacity] }, 500);
      }
    }
    dots.forEach((dot, d) => dot.setAttribute('aria-current', String(d === next)));
    current = next;
    if (status && !timer) status.textContent = dots[next].getAttribute('aria-label');
    onChange?.(next);
  }

  function play(on: boolean) {
    clearInterval(timer);
    timer = on ? window.setInterval(() => {
      const r = root.getBoundingClientRect();
      const visible = r.bottom > 0 && r.top < innerHeight && !document.hidden;
      if (visible && !root.matches(':hover, :has(:focus-visible)')) show(current + 1);
    }, 4000) : 0;
    auto?.toggleAttribute('data-playing', on);
    auto?.setAttribute('aria-label', on ? 'Pausar carrusel' : 'Reproducir carrusel');
  }

  // cuando la persona elige, el avance automático se detiene
  const go = (i: number) => { play(false); show(i); };

  root.querySelector('[data-prev]')?.addEventListener('click', () => go(current - 1));
  root.querySelector('[data-next]')?.addEventListener('click', () => go(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  auto?.addEventListener('click', () => play(!timer));

  // elegir tamaño o agregar también detiene el avance, para que el producto no cambie a medias
  root.querySelector('.details')?.addEventListener('click', () => play(false));

  const stage = root.querySelector<HTMLElement>('.stage')!;
  let startX: number | null = null;
  let swiped = false;
  stage.addEventListener('pointerdown', e => { startX = e.clientX; swiped = false; });
  window.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) < 40) return;
    swiped = true;
    go(current + (dx < 0 ? 1 : -1));
  });
  window.addEventListener('pointercancel', () => { startX = null; });
  stage.addEventListener('click', e => {
    const slide = (e.target as Element).closest<HTMLElement>('[data-i]');
    if (slide && !swiped) go(Number(slide.dataset.i));
  });

  if (auto && n > 1 && !reduced.matches) play(true);
  return go;
}
