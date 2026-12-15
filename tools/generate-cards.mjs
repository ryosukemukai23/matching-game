// Generates the playing card SVGs into public/img/cards/.
// Usage (from the project root): npm run cards
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "img", "cards");
mkdirSync(OUT, { recursive: true });

const RED = "#c8202f";
const BLACK = "#1b1b1f";
const PAPER = "#fffdf6";
const EDGE = "#cfc7b4";
// Times-style fonts have lining figures ("10" instead of old-style "1o").
const SERIF = "'Times New Roman',Times,'Liberation Serif',serif";

// Suit glyphs, drawn around (0,0), roughly 40 x 40 units.
const SUITS = {
  hearts: {
    color: RED,
    glyph:
      '<path d="M0 17C-3 13-20 4-20-7C-20-14-15-18-10-18C-5-18-2-15 0-11C2-15 5-18 10-18C15-18 20-14 20-7C20 4 3 13 0 17Z"/>',
  },
  diamonds: {
    color: RED,
    glyph: '<path d="M0-20C4-12 10-5 17 0C10 5 4 12 0 20C-4 12-10 5-17 0C-10-5-4-12 0-20Z"/>',
  },
  clubs: {
    color: BLACK,
    glyph:
      '<circle cx="0" cy="-9.5" r="9.5"/><circle cx="-10.5" cy="5" r="9.5"/><circle cx="10.5" cy="5" r="9.5"/><circle cx="0" cy="2" r="7"/><path d="M-2.5 4L-5.5 21H5.5L2.5 4Z"/>',
  },
  spades: {
    color: BLACK,
    glyph:
      '<path d="M0-19C-4-10-20-3-20 8C-20 14-15 17-10 17C-6 17-3 15-1.5 12C-1.5 17-3 20-7 21H7C3 20 1.5 17 1.5 12C3 15 6 17 10 17C15 17 20 14 20 8C20-3 4-10 0-19Z"/>',
  },
};

const RANK_LABEL = { 1: "A", 11: "J", 12: "Q", 13: "K" };
const label = (n) => RANK_LABEL[n] ?? String(n);

// Pip layouts for 2-10 on a 200 x 300 card: [x, y]; pips with y > 150 are drawn upside down.
const L = 70, C = 100, R = 130;
const DL = 66, DR = 134; // columns used by the dense 9 and 10 layouts
const PIPS = {
  2: [[C, 62], [C, 238]],
  3: [[C, 62], [C, 150], [C, 238]],
  4: [[L, 62], [R, 62], [L, 238], [R, 238]],
  5: [[L, 62], [R, 62], [C, 150], [L, 238], [R, 238]],
  6: [[L, 62], [R, 62], [L, 150], [R, 150], [L, 238], [R, 238]],
  7: [[L, 62], [R, 62], [C, 106], [L, 150], [R, 150], [L, 238], [R, 238]],
  8: [[L, 62], [R, 62], [C, 106], [L, 150], [R, 150], [C, 194], [L, 238], [R, 238]],
  9: [[DL, 62], [DR, 62], [DL, 116], [DR, 116], [C, 150], [DL, 184], [DR, 184], [DL, 238], [DR, 238]],
  10: [[DL, 62], [DR, 62], [C, 89], [DL, 116], [DR, 116], [DL, 184], [DR, 184], [C, 211], [DL, 238], [DR, 238]],
};

const pip = (x, y, s = 0.95) =>
  `<use href="#s" transform="translate(${x} ${y})${y > 150 ? " rotate(180)" : ""} scale(${s})"/>`;

function corner(num) {
  const text = label(num);
  const size = text.length > 1 ? 28 : 36;
  const spacing = text.length > 1 ? ' letter-spacing="-1"' : "";
  return (
    `<g><text x="24" y="45" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${size}"${spacing}>${text}</text>` +
    `<use href="#s" transform="translate(24 67) scale(.68)"/></g>`
  );
}

function face(num, suitName) {
  const { color, glyph } = SUITS[suitName];
  let body = "";
  if (num === 1) {
    body = `<use href="#s" transform="translate(100 150) scale(3.3)"/>`;
  } else if (num >= 11) {
    const tint = color === RED ? "#fdf0ee" : "#f2f2f4";
    body =
      `<rect x="40" y="52" width="120" height="196" rx="6" fill="${tint}" stroke="${color}" stroke-width="1.5"/>` +
      `<use href="#s" transform="translate(100 80) scale(.8)"/>` +
      `<use href="#s" transform="translate(100 220) rotate(180) scale(.8)"/>` +
      `<text x="100" y="178" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="90">${label(num)}</text>`;
  } else {
    const scale = num === 10 ? 0.8 : num === 9 ? 0.85 : 0.95;
    body = PIPS[num].map(([x, y]) => pip(x, y, scale)).join("");
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" fill="${color}">` +
    `<defs><g id="s">${glyph}</g></defs>` +
    `<rect x="5" y="5" width="190" height="290" rx="14" fill="${PAPER}" stroke="${EDGE}" stroke-width="1.5"/>` +
    corner(num) +
    `<g transform="rotate(180 100 150)">${corner(num)}</g>` +
    body +
    `</svg>\n`
  );
}

function back() {
  const NAVY = "#1f3a5f";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">` +
    `<defs><pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<path d="M0 0H14M0 0V14" stroke="#4a6c9b" stroke-width="1" fill="none"/></pattern></defs>` +
    `<rect x="5" y="5" width="190" height="290" rx="14" fill="${PAPER}" stroke="${EDGE}" stroke-width="1.5"/>` +
    `<rect x="14" y="14" width="172" height="272" rx="8" fill="${NAVY}"/>` +
    `<rect x="14" y="14" width="172" height="272" rx="8" fill="url(#p)"/>` +
    `<rect x="22" y="22" width="156" height="256" rx="4" fill="none" stroke="${PAPER}" stroke-width="1.5"/>` +
    `<path d="M100 105L136 150L100 195L64 150Z" fill="${NAVY}" stroke="${PAPER}" stroke-width="1.5"/>` +
    `<path d="M100 122L120 150L100 178L80 150Z" fill="none" stroke="${PAPER}" stroke-width="1.5"/>` +
    `</svg>\n`
  );
}

let count = 0;
for (const suit of Object.keys(SUITS)) {
  for (let num = 1; num <= 13; num++) {
    writeFileSync(join(OUT, `${num}_of_${suit}.svg`), face(num, suit));
    count++;
  }
}
writeFileSync(join(OUT, "back.svg"), back());
console.log(`Generated ${count} faces + back.svg in ${OUT}`);
