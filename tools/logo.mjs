// Dessine le logo (manette en pixel art avec « VC » à l'intérieur) et l'icône d'onglet.
// Modifier la grille ci-dessous puis lancer : node tools/logo.mjs
import fs from "node:fs";

const GRID = `
....XXXXX.....XXXXX....
..XXwwwwwXXXXXwwwwwXX..
.XwwwwwwwwwwwwwwwwwwwX.
.XwwwwwwwwwwwwwwwwwwwX.
XwwwvvwwvvwwwwwvvvvwwwX
XwwwvvwwvvwwwwvvwwwwwwX
XwwwvvwwvvwwwwvvwwwwwwX
XwwwwvvvvwwwwwvvwwwwwwX
XwwwwwvvwwwwwwwvvvvwwwX
XwwwwwwwwwwwwwwwwwwwwwX
XwwwwwwXXXXXXXXXwwwwwwX
XwwwwwX.........XwwwwwX
.XwwwX...........XwwwX.
..XXX.............XXX..`.trim().split("\n");
const COLORS = { X: "#1f1d3d", w: "#ffffff", v: "#6657e0" };
const W = GRID[0].length;

const paths = {};
GRID.forEach((row, y) => {
  if (row.length !== W) throw new Error(`ligne ${y} : ${row.length} cases au lieu de ${W}`);
  for (let x = 0; x < W; ) {
    const c = row[x];
    let n = 1;
    while (x + n < W && row[x + n] === c) n++;
    if (c !== ".") (paths[c] ||= []).push(`M${x} ${y}h${n}v1h-${n}z`);
    x += n;
  }
});
const body = (dx = 0, dy = 0) =>
  Object.keys(paths).map((c) => `<path fill="${COLORS[c]}" d="${paths[c].join("")}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ""}/>`).join("");

fs.writeFileSync("logo/manette.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${GRID.length}" shape-rendering="crispEdges"><title>VC Games</title>${body()}</svg>\n`);
fs.writeFileSync("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 27 27" shape-rendering="crispEdges"><rect width="27" height="27" rx="6" fill="#e6e1fb" shape-rendering="auto"/>${body(2, 6.5)}</svg>\n`);
