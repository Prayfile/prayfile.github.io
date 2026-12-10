import { catalogSize } from './geometry.mjs';
import { createDrawing } from './drawing.mjs';
import { createPerformance, selectVisual, cycleEffect, movePointer, triggerBurst, effects } from './performance.mjs';
import { createStage } from './stage.mjs';
import { animatePreviews } from './previews.mjs';

try {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = createPerformance(crypto.getRandomValues(new Uint32Array(1))[0], reducedMotion.matches);
  const gallery = document.querySelector('#drawings');
  const dialog = document.querySelector('dialog');
  const canvas = dialog.querySelector('canvas');
  gallery.innerHTML = Array.from({ length: catalogSize }, (_, index) => `<button class="visual" type="button" data-index="${index}" id="clipart-${index + 1}" aria-label="Open visual ${index + 1}">${createDrawing(index, state.seed)}<span aria-hidden="true">${String(index + 1).padStart(3, '0')}</span></button>`).join('');
  gallery.querySelectorAll('svg').forEach(svg => svg.setAttribute('aria-hidden', 'true'));
  const previews = animatePreviews(gallery, state.seed);
  const stage = createStage(canvas, state, refresh);
  function refresh() {
    document.querySelector('#selection').textContent = `${String(state.index + 1).padStart(3, '0')} / 100`;
    document.querySelector('#stage-title').textContent = `Visual ${String(state.index + 1).padStart(3, '0')} / ${effects[state.effect]}`;
    dialog.querySelector('[data-action=effect]').textContent = `Effect: ${effects[state.effect]}`;
    for (const button of [document.querySelector('#motion'), dialog.querySelector('[data-action=play]')]) {
      button.textContent = button.id === 'motion' ? state.playing ? 'Pause motion' : 'Play motion' : state.playing ? 'Pause' : 'Play';
    }
    dialog.querySelector('[data-action=auto]').setAttribute('aria-pressed', String(state.auto));
    gallery.querySelector('[aria-current]')?.removeAttribute('aria-current');
    gallery.children[state.index].setAttribute('aria-current', 'true');
    canvas.setAttribute('aria-label', `Visual ${state.index + 1}, ${effects[state.effect]}. Move or drag to shape it. Press for a burst.`);
    previews.setPlaying(state.playing && !dialog.open && !document.hidden);
  }
  function open(index) {
    selectVisual(state, index);
    dialog.showModal();
    document.body.classList.add('stage-open');
    stage.setActive(true);
    refresh(); canvas.focus();
  }
  const actions = {
    previous() { selectVisual(state, state.index - 1); },
    next() { selectVisual(state, state.index + 1); },
    effect() { cycleEffect(state); },
    burst() { triggerBurst(state); },
    play() { state.playing = !state.playing; },
    auto() { state.auto = !state.auto; state.nextChange = state.elapsed + 7; },
    close() { dialog.close(); },
    async fullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen();
      } catch { document.querySelector('#stage-note').textContent = 'Full screen is unavailable. You can keep playing here.'; }
    },
  };
  function act(action) { actions[action]?.(); refresh(); stage.invalidate(); }
  gallery.addEventListener('click', event => { const button = event.target.closest('[data-index]'); if (button) open(Number(button.dataset.index)); });
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = (Number(event.target.closest('[data-index]').dataset.index) + (event.key === 'ArrowRight' ? 1 : 99)) % catalogSize;
    gallery.children[index].focus();
  });
  gallery.addEventListener('pointermove', event => {
    const button = event.target.closest('[data-index]');
    if (!button) return;
    const bounds = button.getBoundingClientRect();
    button.style.setProperty('--lean-x', `${(event.clientX - bounds.left - bounds.width / 2) * 0.025}px`);
    button.style.setProperty('--lean-y', `${(event.clientY - bounds.top - bounds.height / 2) * 0.025}px`);
  });
  document.querySelector('#open-stage').addEventListener('click', () => open(state.index));
  document.querySelector('#motion').addEventListener('click', () => act('play'));
  dialog.addEventListener('click', event => { const action = event.target.closest('[data-action]')?.dataset.action; if (action) act(action); });
  dialog.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.body.classList.remove('stage-open'); stage.setActive(false); state.pressed = false;
    refresh(); gallery.children[state.index].focus();
  });
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const action = { ArrowLeft: 'previous', ArrowRight: 'next', ArrowUp: 'effect', p: 'play', P: 'play', f: 'fullscreen', F: 'fullscreen' }[event.key];
    if (event.key === 'ArrowDown') { event.preventDefault(); cycleEffect(state, -1); refresh(); stage.invalidate(); }
    else if (action) { event.preventDefault(); if (!event.repeat || action === 'previous' || action === 'next') act(action); }
    else if (event.key === ' ' && event.target === canvas) { event.preventDefault(); if (!event.repeat) act('burst'); }
    else if (/^[1-6]$/.test(event.key)) { cycleEffect(state, Number(event.key) - 1 - state.effect); refresh(); stage.invalidate(); }
  });
  function pointer(event, pressed) {
    const bounds = canvas.getBoundingClientRect();
    movePointer(state, (event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height, pressed);
    stage.invalidate();
  }
  canvas.addEventListener('pointerdown', event => { canvas.setPointerCapture(event.pointerId); canvas.focus(); pointer(event, true); act('burst'); });
  canvas.addEventListener('pointermove', event => pointer(event, event.buttons > 0));
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, event => pointer(event, false));
  canvas.addEventListener('pointerleave', () => { if (!state.pressed) { movePointer(state, 0.5, 0.5); stage.invalidate(); } });
  document.addEventListener('visibilitychange', () => { stage.setActive(dialog.open && !document.hidden); refresh(); });
  reducedMotion.addEventListener('change', event => { if (event.matches) { state.playing = false; refresh(); stage.invalidate(); } });
  const fullscreen = dialog.querySelector('[data-action=fullscreen]');
  fullscreen.hidden = !document.fullscreenEnabled;
  document.addEventListener('fullscreenchange', () => { fullscreen.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  refresh();
} catch {
  document.querySelector('#drawings').replaceChildren();
  document.querySelector('body > [role=status]').textContent = 'The visuals could not be made. Please reload to try again.';
  document.querySelector('#open-stage').disabled = true;
  document.querySelector('#motion').disabled = true;
}
