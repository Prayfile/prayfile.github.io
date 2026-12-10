import { renderPaper } from './drawing.mjs';

try {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  document.querySelector('#paper').innerHTML = renderPaper(seed);
} catch {
  document.querySelector('[role=status]').textContent = 'The paper could not be made. Please reload to try again.';
}
