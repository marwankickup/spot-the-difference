// input.js — mouse, magnifier lens, and the keyboard hunting ring.
// Converts screen pixels to the 640x480 viewBox both panels share.

export function toViewBox(svgEl, clientX, clientY) {
  const rect = svgEl.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 640,
    y: ((clientY - rect.top) / rect.height) * 480,
  };
}

// The lens is a circular window that shows a 2.2x zoom of the panel
// under the cursor. It renders by cloning the panel SVG into a clipped
// div scaled about the cursor point, so it never rebuilds the scene.
export function makeLens(panelWrap, svgHost) {
  const lens = document.createElement('div');
  lens.className = 'lens';
  lens.hidden = true;
  panelWrap.appendChild(lens);
  let clone = null;
  return {
    show(clientX, clientY) {
      const rect = panelWrap.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) {
        this.hide();
        return;
      }
      if (!clone) {
        clone = svgHost.cloneNode(true);
        clone.classList.add('lens-clone');
        lens.appendChild(clone);
      }
      const zoom = 2.2;
      clone.style.width = `${rect.width * zoom}px`;
      clone.style.height = `${rect.height * zoom}px`;
      clone.style.transform = `translate(${84 - px * zoom}px, ${84 - py * zoom}px)`;
      lens.style.left = `${px - 84}px`;
      lens.style.top = `${py - 84}px`;
      lens.hidden = false;
    },
    hide() {
      lens.hidden = true;
    },
    refresh() {
      if (clone) {
        clone.remove();
        clone = null;
      }
    },
  };
}

// Keyboard hunt: arrows move a ring over the active panel, Enter guesses,
// Tab switches panels, H spends a hint.
export function makeKeyboardRing(onGuess, onHint) {
  const ring = { x: 320, y: 240, panel: 'A', visible: false };
  const step = 18;
  return {
    ring,
    handle(event) {
      const moves = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (moves[event.key]) {
        ring.visible = true;
        ring.x = Math.min(632, Math.max(8, ring.x + moves[event.key][0]));
        ring.y = Math.min(472, Math.max(8, ring.y + moves[event.key][1]));
        event.preventDefault();
        return true;
      }
      if (event.key === 'Tab') {
        ring.visible = true;
        ring.panel = ring.panel === 'A' ? 'B' : 'A';
        event.preventDefault();
        return true;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        ring.visible = true;
        onGuess(ring.x, ring.y, ring.panel);
        event.preventDefault();
        return true;
      }
      if (event.key === 'h' || event.key === 'H') {
        onHint();
        return true;
      }
      return false;
    },
  };
}
