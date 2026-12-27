/** The drawings on the page: the landscape in the hero, the hills between sections and the town at the end. */

const W = 4400;
const H = 700;
/** Where the train runs. style.css uses the same number for the bar. */
const TRACK = 622;

// Colours along the way: sunrise, day, late sun, dusk, night.
const times = [0, 0.27, 0.52, 0.68, 0.86];
const palette = {
  high: ['#7fb0d2', '#3d9ad8', '#5d92c4', '#4b4285', '#0c1230'],
  low: ['#ffd8b5', '#d6effa', '#ffc879', '#f2735c', '#2b3468'],
  far: ['#b3a4c6', '#93b9d3', '#c0959d', '#6d4b82', '#1c2450'],
  mid: ['#7c97ab', '#74ad92', '#b08f57', '#4f3b66', '#161d45'],
  near: ['#477672', '#418d5e', '#84803a', '#362b53', '#0f1536'],
  soil: ['#2f5552', '#2c6845', '#5f602c', '#271f42', '#0a0e26'],
};

let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (from: number, to: number) => from + random() * (to - from);
const times_ = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('');

const gradient = (id: string, colors: string[]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${W}">${colors
    .map((color, i) => `<stop offset="${times[i]}" stop-color="${color}"/>`)
    .join('')}</linearGradient>`;

/**
 * 1 in the middle of the bay, 0 on land, with soft shores. Far layers scroll slower than
 * near ones, so each has its bay somewhere else. They line up when the bay is on screen.
 */
const bay = (x: number, centre: number, half: number) => {
  const t = Math.min(1, Math.max(0, (half - Math.abs(x - centre)) / 240));
  return t * t * (3 - 2 * t);
};
const nearBay = (x: number) => bay(x, 2840, 480);

const farTop = (x: number) =>
  400 -
  74 * Math.abs(Math.sin(x / 210 + 1)) ** 1.4 -
  46 * Math.sin(x / 520) -
  20 * Math.sin(x / 63) +
  bay(x, 2450, 760) * 190;
const midTop = (x: number) => 470 - 46 * Math.sin(x / 330 + 2) - 16 * Math.sin(x / 120) + bay(x, 2690, 640) * 170;
const nearTop = (x: number) => 552 - 30 * Math.sin(x / 250) - 14 * Math.sin(x / 97 + 1) + nearBay(x) * 130;

const land = (top: (x: number) => number, fill: string) => {
  let path = `M-900 ${H}`;
  for (let x = -900; x <= W + 900; x += 12) path += `L${x} ${top(x).toFixed(1)}`;
  return `<path fill="url(#${fill})" d="${path}V${H}Z"/>`;
};

const cloud = (x: number, y: number, size: number, opacity: number) =>
  `<path transform="translate(${x} ${y}) scale(${size})" fill="#fff" opacity="${opacity}" d="M8 30a13 13 0 0 1 3-26 22 22 0 0 1 41-4 17 17 0 0 1 28 8 11 11 0 0 1 2 22z"/>`;

const tree = (x: number) => {
  const y = nearTop(x) + 6;
  const tall = between(20, 46);
  return random() > 0.45
    ? `<path d="M${x} ${y - tall}l${tall * 0.3} ${tall}h-${tall * 0.6}z"/>`
    : `<ellipse cx="${x}" cy="${y - tall * 0.5}" rx="${tall * 0.36}" ry="${tall * 0.55}"/>`;
};

const turbine = (x: number, tall: number, turn: number) => {
  const y = midTop(x) + 6;
  const blade = `<path d="M0 0q5 ${-tall * 0.2} 0 ${-tall * 0.55}q-4 ${tall * 0.3} 0 ${tall * 0.55}"/>`;
  return `<g class="turbine" fill="#fff"><path d="M${x - 2} ${y}l1-${tall}h2l1 ${tall}z"/><g transform="translate(${x} ${y - tall}) rotate(${turn})">${[
    0, 120, 240,
  ]
    .map((angle) => `<g transform="rotate(${angle})">${blade}</g>`)
    .join('')}</g></g>`;
};

const house = (x: number, ground = nearTop(x) + 14, wall = '#0b102c') => {
  const wide = between(30, 58);
  const tall = between(50, 150);
  const top = ground - tall;
  let windows = '';
  for (let wy = top + 10; wy < top + tall - 14; wy += 15) {
    for (let wx = x + 7; wx < x + wide - 9; wx += 12) {
      if (random() > 0.42) windows += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="7"/>`;
    }
  }
  const roof =
    random() > 0.5 ? `<path fill="${wall}" d="M${x - 3} ${top}l${wide / 2 + 3}-18 ${wide / 2 + 3} 18z"/>` : '';
  return `${roof}<rect fill="${wall}" x="${x}" y="${top}" width="${wide}" height="${tall + 30}"/><g fill="#ffd57e">${windows}</g>`;
};

const arch = (x: number) => `<path d="M${x} ${TRACK + 6}h96v${H - TRACK}h-14v-14a34 34 0 0 0-68 0v14h-14z"/>`;

/** The long landscape in the hero. It runs from sunrise to night. */
export function panorama(): string {
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
  <defs>
    ${Object.entries(palette)
      .map(([id, colors]) => gradient(id, colors))
      .join('')}
    <linearGradient id="fade" x2="0" y2="1"><stop offset=".25" stop-color="#000"/><stop offset=".72" stop-color="#fff"/></linearGradient>
    <mask id="lower"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    <radialGradient id="glow"><stop stop-color="#ffe9b0"/><stop offset=".3" stop-color="#ffd27a" stop-opacity=".6"/><stop offset="1" stop-color="#ff9d5c" stop-opacity="0"/></radialGradient>
    <linearGradient id="water" gradientUnits="userSpaceOnUse" x1="0" y1="505" x2="0" y2="700"><stop stop-color="#f58f63"/><stop offset=".45" stop-color="#9a4f77"/><stop offset="1" stop-color="#3a2c5c"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#high)"/>
  <rect width="${W}" height="${H}" fill="url(#low)" mask="url(#lower)"/>
  <g fill="#fff">${times_(130, () => {
    const x = between(3050, W);
    return `<circle cx="${x.toFixed(0)}" cy="${between(10, 380).toFixed(0)}" r="${between(0.7, 2).toFixed(1)}" opacity="${Math.min(0.95, (x - 3000) / 700).toFixed(2)}"/>`;
  })}</g>
  <circle cx="330" cy="392" r="210" fill="url(#glow)"/><circle cx="330" cy="392" r="40" fill="#fff3d3"/>
  <g class="middle"><circle cx="2690" cy="470" r="360" fill="url(#glow)"/></g>
  <path fill="#f6f1d8" d="M3990 92a50 50 0 1 0 42 78 40 40 0 0 1-42-78z"/>
  ${cloud(560, 170, 1.5, 0.55)}${cloud(1080, 110, 2.1, 0.85)}${cloud(1420, 230, 1.3, 0.7)}${cloud(1760, 90, 1.7, 0.8)}${cloud(2130, 200, 2.2, 0.5)}${cloud(2480, 130, 1.4, 0.3)}
  <g class="far">${land(farTop, 'far')}</g>
  <g class="middle">
  <path fill="url(#water)" d="M1960 505h1460v195h-1460z"/>
  <circle cx="2690" cy="470" r="62" fill="#fff0c4" clip-path="inset(0 0 27px 0)"/>
  <g fill="#ffe2a8">${times_(11, (i) => {
    const wide = 128 - i * 7 + between(-16, 16);
    return `<rect x="${(2690 - wide / 2 + between(-9, 9)).toFixed(0)}" y="${512 + i * 10}" width="${wide.toFixed(0)}" height="3.4" rx="1.7" opacity="${(0.85 - i * 0.06).toFixed(2)}"/>`;
  })}</g>
  <path fill="#2b2145" d="M2412 546h64l-9 13h-44zM2444 542v-44l26 38h-26z"/>
  ${land(midTop, 'mid')}${turbine(960, 150, 12)}${turbine(1060, 118, 50)}${turbine(1190, 168, 84)}${turbine(1310, 126, 30)}</g>
  <g class="balloon" transform="translate(1720 268)"><path fill="#d8352a" d="M0-62c34 0 54 24 54 50 0 30-30 48-42 66h-24c-12-18-42-36-42-66 0-26 20-50 54-50z"/><path fill="#ffcf4a" d="M0-62c12 0 19 24 19 50 0 30-9 48-13 66h-12c-4-18-13-36-13-66 0-26 7-50 19-50z"/><path stroke="#54361f" stroke-width="1.5" d="M-11 55l3 15M11 55l-3 15"/><rect x="-10" y="70" width="20" height="13" rx="2" fill="#7a4e2b"/></g>
  ${times_(15, (i) => house(3400 + i * 62))}
  ${land(nearTop, 'near')}
  <g fill="url(#soil)">${times_(120, () => {
    const x = between(0, W);
    return nearBay(x) < 0.04 && (x < 3340 || x > 4330) ? tree(x) : '';
  })}</g>
  <path fill="url(#soil)" d="M0 ${TRACK + 8}h2420l70 ${H - TRACK}H0zM3300 ${TRACK + 8}H${W}V${H}H3230z"/>
  <g fill="#2b2145">${times_(9, (i) => arch(2420 + i * 98))}</g>
</svg>`;
}

/** The edge between two sections: a far ridge, then a near one with trees in the next section's colour. */
export function ridge(far: string, near: string, phase: number): string {
  const farTop = (x: number) => 62 - 26 * Math.sin(x / 310 + phase) - 12 * Math.sin(x / 113 + phase * 2);
  const nearTop = (x: number) => 104 - 20 * Math.sin(x / 260 + phase * 3) - 9 * Math.sin(x / 90 + phase);
  const line = (top: (x: number) => number, fill: string) => {
    let path = 'M0 150';
    for (let x = 0; x <= 2400; x += 12) path += `L${x} ${top(x).toFixed(1)}`;
    return `<path fill="${fill}" d="${path}V150Z"/>`;
  };
  const trees = times_(26, () => {
    const x = between(10, 2390);
    const y = nearTop(x) + 5;
    const tall = between(16, 38);
    return random() > 0.4
      ? `<path d="M${x.toFixed(0)} ${(y - tall).toFixed(0)}l${(tall * 0.3).toFixed(1)} ${tall.toFixed(0)}h-${(tall * 0.6).toFixed(1)}z"/>`
      : `<ellipse cx="${x.toFixed(0)}" cy="${(y - tall * 0.5).toFixed(0)}" rx="${(tall * 0.36).toFixed(1)}" ry="${(tall * 0.55).toFixed(1)}"/>`;
  });
  return `<svg viewBox="0 0 2400 150" preserveAspectRatio="xMinYMax slice" aria-hidden="true">${line(farTop, far)}<g fill="${near}">${trees}</g>${line(nearTop, near)}</svg>`;
}

/** The town at the end of the line. */
export function town(wall: string): string {
  const stars = times_(
    90,
    () =>
      `<circle cx="${between(0, 2400).toFixed(0)}" cy="${between(0, 150).toFixed(0)}" r="${between(0.6, 1.8).toFixed(1)}" opacity="${between(0.3, 0.9).toFixed(2)}"/>`,
  );
  return `<svg viewBox="0 0 2400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">${stars}</g>${times_(40, (i) => house(i * 61, 214, wall))}<path fill="${wall}" d="M0 212h2400v28H0z"/></svg>`;
}
