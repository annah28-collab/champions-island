const keys = new Set();

export function initInput() {
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
}

export function isDown(code) {
  return keys.has(code);
}

export function anyDown(...codes) {
  return codes.some((c) => keys.has(c));
}

export function clearKeys() {
  keys.clear();
}
