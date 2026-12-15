// scenes.js — procedural SVG painters for Double Take.
// Every scene is a list of objects {id, kind, x, y, s, c} in a 640x480
// viewBox. Panel B is the same list with the level's differences applied,
// so a difference is always a real, clickable change to one object.

const SHAPES = {
  sun: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><circle r="26" fill="${o.c}"/>${rays(o.c)}</g>`,
  moon: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M14 -24 A28 28 0 1 0 14 24 A21 21 0 1 1 14 -24Z" fill="${o.c}"/></g>`,
  cloud: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})" fill="${o.c}"><ellipse cx="-18" cy="4" rx="22" ry="12"/><ellipse cx="4" cy="-4" rx="26" ry="15"/><ellipse cx="24" cy="5" rx="19" ry="11"/></g>`,
  star: (o) => `<path transform="translate(${o.x} ${o.y}) scale(${o.s})" d="M0 -16 L4.7 -5.4 L16 -4.9 L7.5 2.8 L10 13.6 L0 7.4 L-10 13.6 L-7.5 2.8 L-16 -4.9 L-4.7 -5.4Z" fill="${o.c}"/>`,
  tree: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-4" y="6" width="8" height="26" rx="3" fill="#7a4a2b"/><circle cx="0" cy="-12" r="22" fill="${o.c}"/><circle cx="-16" cy="0" r="14" fill="${o.c}"/><circle cx="16" cy="0" r="14" fill="${o.c}"/></g>`,
  pine: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-3" y="14" width="6" height="16" fill="#6b4226"/><path d="M0 -34 L16 -8 L8 -8 L20 12 L-20 12 L-8 -8 L-16 -8Z" fill="${o.c}"/></g>`,
  flower: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-1.6" y="0" width="3.2" height="20" fill="#3f7d3a"/>${petals(o.c)}<circle r="4" fill="#ffd94d"/></g>`,
  house: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-26" y="-6" width="52" height="36" rx="3" fill="${o.c}"/><path d="M-32 -6 L0 -30 L32 -6Z" fill="#a33f2e"/><rect x="-7" y="8" width="14" height="22" rx="2" fill="#5d3a1e"/><rect x="-20" y="2" width="10" height="10" fill="#ffe9a8"/><rect x="10" y="2" width="10" height="10" fill="#ffe9a8"/></g>`,
  boat: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-30 8 L30 8 L20 24 L-20 24Z" fill="${o.c}"/><rect x="-1.5" y="-26" width="3" height="34" fill="#6b4226"/><path d="M2 -26 L2 6 L24 6Z" fill="#ffffff"/><path d="M-2 -20 L-2 6 L-18 6Z" fill="#ffd9d9"/></g>`,
  fish: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-22 0 Q-6 -13 10 0 Q-6 13 -22 0Z" fill="${o.c}"/><path d="M10 0 L24 -10 L24 10Z" fill="${o.c}"/><circle cx="-12" cy="-2" r="2.4" fill="#16324a"/></g>`,
  lantern: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-2" y="-30" width="4" height="12" fill="#3a3a3a"/><rect x="-12" y="-18" width="24" height="30" rx="9" fill="${o.c}"/><rect x="-12" y="-6" width="24" height="3" fill="#00000022"/><rect x="-8" y="12" width="16" height="4" rx="2" fill="#3a3a3a"/></g>`,
  balloon: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M0 26 C-20 8 -20 -18 0 -26 C20 -18 20 8 0 26Z" fill="${o.c}"/><path d="M-3 24 L0 34 L3 24" stroke="#555" fill="none"/><rect x="-6" y="34" width="12" height="8" rx="2" fill="#8a5a33"/></g>`,
  umbrella: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-30 0 A30 30 0 0 1 30 0 Q22 -6 15 0 Q7 -6 0 0 Q-7 -6 -15 0 Q-22 -6 -30 0Z" fill="${o.c}"/><path d="M0 0 L0 26 Q0 32 7 30" stroke="#555" stroke-width="3" fill="none"/></g>`,
  tent: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-34 22 L0 -26 L34 22Z" fill="${o.c}"/><path d="M-11 22 L0 -6 L11 22Z" fill="#3d2c1e"/><rect x="-1.5" y="-34" width="3" height="10" fill="#555"/></g>`,
  rocket: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M0 -34 C14 -16 14 8 8 22 L-8 22 C-14 8 -14 -16 0 -34Z" fill="${o.c}"/><circle cx="0" cy="-8" r="6" fill="#bfe6ff"/><path d="M-8 14 L-20 30 L-7 28Z" fill="#e2574c"/><path d="M8 14 L20 30 L7 28Z" fill="#e2574c"/><path d="M-5 24 Q0 40 5 24Z" fill="#ffb03a"/></g>`,
  planet: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><circle r="20" fill="${o.c}"/><ellipse rx="34" ry="9" fill="none" stroke="#f2d38a" stroke-width="4" transform="rotate(-14)"/></g>`,
  coral: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})" stroke="${o.c}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M0 22 L0 -6 M0 4 L-13 -8 M0 0 L13 -12 M0 -6 L-6 -18 M0 -6 L7 -20"/></g>`,
  shell: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-16 10 A17 17 0 0 1 16 10 L9 10 A9 9 0 0 0 -9 10Z" fill="${o.c}"/><path d="M0 -7 L0 10 M-9 -3 L-5 10 M9 -3 L5 10" stroke="#00000026" stroke-width="2"/></g>`,
  mountain: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-52 30 L0 -34 L52 30Z" fill="${o.c}"/><path d="M-13 -19 L0 -34 L13 -19 L6 -13 L0 -18 L-6 -13Z" fill="#ffffff"/></g>`,
  building: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-18" y="-44" width="36" height="74" rx="3" fill="${o.c}"/>${windows()}</g>`,
  kettle: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-20 18 L-16 -8 Q0 -18 16 -8 L20 18Z" fill="${o.c}"/><path d="M16 -6 L28 -14 L24 0Z" fill="${o.c}"/><path d="M-14 -10 Q0 -24 14 -10" stroke="#444" stroke-width="3" fill="none"/><circle cx="0" cy="-14" r="3.5" fill="#444"/></g>`,
  mug: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-13" y="-12" width="26" height="26" rx="4" fill="${o.c}"/><path d="M13 -6 Q24 -4 22 3 Q20 10 13 9" stroke="${o.c}" stroke-width="4" fill="none"/><path d="M-5 -18 Q-2 -24 -5 -29 M4 -18 Q7 -24 4 -29" stroke="#bbbbbb" stroke-width="2.4" fill="none"/></g>`,
  lamp: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-14 8 L-8 -16 L8 -16 L14 8Z" fill="${o.c}"/><rect x="-2" y="8" width="4" height="16" fill="#444"/><rect x="-10" y="24" width="20" height="4" rx="2" fill="#444"/></g>`,
  chair: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><rect x="-14" y="-24" width="6" height="30" rx="2" fill="${o.c}"/><rect x="-14" y="4" width="30" height="6" rx="2" fill="${o.c}"/><rect x="-12" y="10" width="5" height="18" fill="${o.c}"/><rect x="10" y="10" width="5" height="18" fill="${o.c}"/></g>`,
  kite: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M0 -26 L18 0 L0 30 L-18 0Z" fill="${o.c}"/><path d="M0 -26 L0 30 M-18 0 L18 0" stroke="#00000022" stroke-width="2"/><path d="M0 30 Q-8 44 2 54" stroke="#666" fill="none"/></g>`,
  bird: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><path d="M-18 2 Q-8 -8 0 0 Q8 -10 18 -2" stroke="${o.c}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
  pumpkin: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><ellipse rx="20" ry="15" fill="${o.c}"/><ellipse rx="10" ry="15" fill="none" stroke="#0000001f" stroke-width="2"/><rect x="-2.5" y="-21" width="5" height="8" rx="2" fill="#3f7d3a"/></g>`,
  snowman: (o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.s})"><circle cy="12" r="16" fill="#ffffff"/><circle cy="-10" r="11" fill="#ffffff"/><circle cx="-3.5" cy="-12" r="1.6" fill="#333"/><circle cx="3.5" cy="-12" r="1.6" fill="#333"/><path d="M0 -9 L9 -7 L0 -5Z" fill="#f28c28"/><rect x="-9" y="-25" width="18" height="4" fill="${o.c}"/><rect x="-6" y="-33" width="12" height="9" fill="${o.c}"/></g>`,
};

function rays(color) {
  let out = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    out += `<line x1="${(Math.cos(a) * 32).toFixed(1)}" y1="${(Math.sin(a) * 32).toFixed(1)}" x2="${(Math.cos(a) * 42).toFixed(1)}" y2="${(Math.sin(a) * 42).toFixed(1)}" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  }
  return out;
}

function petals(color) {
  let out = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    out += `<circle cx="${(Math.cos(a) * 7).toFixed(1)}" cy="${(-6 + Math.sin(a) * 7).toFixed(1)}" r="5" fill="${color}"/>`;
  }
  return out;
}

function windows() {
  let out = '';
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      out += `<rect x="${-12 + c * 9}" y="${-36 + r * 16}" width="6" height="9" fill="${(r + c) % 3 ? '#ffe9a8' : '#9fc7e8'}"/>`;
  return out;
}

// Paint one panel. `objects` is the level's object list after differences
// were applied for panel B (or untouched for panel A).
export function paintScene(level, objects, panelId) {
  const sky = level.sky;
  const ground = level.ground;
  const gid = `sky-${panelId}`;
  const parts = [
    `<svg viewBox="0 0 640 480" role="img" aria-label="${level.name} picture ${panelId}">`,
    `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`,
    `<rect width="640" height="480" fill="url(#${gid})"/>`,
    `<rect y="${level.horizon}" width="640" height="${480 - level.horizon}" fill="${ground}"/>`,
  ];
  for (const o of objects) {
    const draw = SHAPES[o.kind];
    if (draw) parts.push(`<g data-obj="${o.id}">${draw(o)}</g>`);
  }
  parts.push('</svg>');
  return parts.join('');
}

// Apply a level's differences to a fresh copy of its objects for panel B.
// Each difference names the object it changes and how: remove, recolor,
// move, resize, or add (add carries its own object).
export function applyDifferences(level) {
  const objects = level.objects.map((o) => ({ ...o }));
  const spots = [];
  for (const d of level.diffs) {
    if (d.how === 'add') {
      objects.push({ ...d.obj });
      spots.push({ id: d.id, x: d.obj.x, y: d.obj.y, r: 44 * d.obj.s, both: false });
      continue;
    }
    const target = objects.find((o) => o.id === d.target);
    if (!target) continue;
    if (d.how === 'remove') {
      spots.push({ id: d.id, x: target.x, y: target.y, r: 44 * target.s, both: false });
      objects.splice(objects.indexOf(target), 1);
    } else if (d.how === 'recolor') {
      target.c = d.to;
      spots.push({ id: d.id, x: target.x, y: target.y, r: 44 * target.s, both: true });
    } else if (d.how === 'move') {
      const from = { x: target.x, y: target.y };
      target.x += d.dx;
      target.y += d.dy;
      spots.push({ id: d.id, x: target.x, y: target.y, fx: from.x, fy: from.y, r: 44 * target.s, both: true });
    } else if (d.how === 'resize') {
      target.s *= d.by;
      spots.push({ id: d.id, x: target.x, y: target.y, r: 44 * target.s, both: true });
    }
  }
  return { objects, spots };
}
