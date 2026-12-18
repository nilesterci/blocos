"use strict";
// Acha o Número!: uma forma (círculo, coração, estrela...) cortada em pedaços (Voronoi), números 1..n espalhados; toca em ordem.
// Sem tela aqui (usado pelo index.html e pelo sim.js). A forma cabe no quadrado de -1 a 1.

const quantos = fase => Math.min(100, 5 + fase * 5); // fase 1 = 1 a 10 ... fase 19+ = 1 a 100

// formas: polígonos no sentido anti-horário (y para baixo na tela), cabem em -1..1
const roda = (k, r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * Math.PI - Math.PI / 2, v = r(a, i); return [Math.cos(a) * v, Math.sin(a) * v]; });
const FORMAS = {
  círculo: roda(72, () => 1),
  coração: (() => { const p = Array.from({ length: 80 }, (_, i) => { const t = i / 80 * 2 * Math.PI;
    return [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 + .08]; }); return p; })(),
  estrela: roda(10, (a, i) => i % 2 ? .62 : 1),
  flor: roda(90, a => .78 + .22 * Math.cos(5 * (a + Math.PI / 2))),
  quadrado: [[-.97, -.97], [.97, -.97], [.97, .97], [-.97, .97]],
  hexágono: roda(6, () => 1).map(([x, y]) => [y, x]).reverse(),
  ovo: roda(72, a => 1 / (1 + .16 * Math.sin(a))).map(([x, y]) => [x * .86, y]),
};
const formaDa = fase => Object.keys(FORMAS)[(fase - 1) % Object.keys(FORMAS).length];
// ponto dentro do polígono (raio cruzando as bordas)
function dentroDe(poli, x, y) {
  let d = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
}

// corta o polígono pelo semiplano dos pontos mais perto de a do que de b
function corta(poli, a, b) {
  const nx = b[0] - a[0], ny = b[1] - a[1], c = (b[0] * b[0] + b[1] * b[1] - a[0] * a[0] - a[1] * a[1]) / 2;
  const dentro = p => p[0] * nx + p[1] * ny <= c, out = [];
  for (let i = 0; i < poli.length; i++) {
    const p = poli[i], q = poli[(i + 1) % poli.length], ip = dentro(p), iq = dentro(q);
    if (ip) out.push(p);
    if (ip !== iq) { const dp = p[0] * nx + p[1] * ny - c, dq = q[0] * nx + q[1] * ny - c, t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
function celulas(pts, forma) { return pts.map((a, i) => pts.reduce((poli, b, j) => j === i || !poli.length ? poli : corta(poli, a, b), forma)); }
function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
function centro(p) {
  let cx = 0, cy = 0, A = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; A += k; cx += (a[0] + b[0]) * k; cy += (a[1] + b[1]) * k; }
  return [cx / (3 * A), cy / (3 * A)];
}
// pontos ao acaso na forma, depois espalhados por igual (Lloyd); os números são embaralhados nos pedaços
function monta(n, nomeForma = "círculo", rnd = Math.random) {
  const forma = FORMAS[nomeForma]; let pts = [];
  while (pts.length < n) { const x = rnd() * 2 - 1, y = rnd() * 2 - 1; if (dentroDe(forma, x, y)) pts.push([x, y]); }
  let cel;
  for (let it = 0; it < 24; it++) { cel = celulas(pts, forma); pts = cel.map(c => { const m = centro(c); return dentroDe(forma, ...m) ? m : c[0]; }); }
  cel = celulas(pts, forma);
  const nums = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
  return pts.map((p, i) => ({ num: nums[i], site: p, poli: cel[i], meio: p, area: area(cel[i]) })); // número no ponto do pedaço (sempre dentro dele, até no coração)
}
// toque: o pedaço é o do ponto mais perto (propriedade do Voronoi); fora da forma = nada
function qual(P, x, y, nomeForma = "círculo") {
  if (!dentroDe(FORMAS[nomeForma], x, y)) return -1;
  let best = -1, bd = 1e9;
  P.forEach((c, i) => { const d = (c.site[0] - x) ** 2 + (c.site[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
// estrelas pelo tempo médio por número
const estrelas = (seg, n) => seg / n <= 2 ? 3 : seg / n <= 4 ? 2 : 1;

if (typeof module !== "undefined") module.exports = { quantos, monta, qual, area, estrelas, celulas, FORMAS, formaDa, dentroDe };
