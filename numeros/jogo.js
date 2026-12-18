"use strict";
// Acha o Número!: círculo cortado em pedaços (Voronoi), números 1..n espalhados; toca em ordem.
// Sem tela aqui (usado pelo index.html e pelo sim.js). Círculo de raio 1 no centro (0, 0).

const quantos = fase => Math.min(60, 5 + fase * 5); // fase 1 = 1 a 10 ... fase 11+ = 1 a 60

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
const CIRC = Array.from({ length: 72 }, (_, i) => [Math.cos(i / 72 * 2 * Math.PI), Math.sin(i / 72 * 2 * Math.PI)]);
function celulas(pts) { return pts.map((a, i) => pts.reduce((poli, b, j) => j === i || !poli.length ? poli : corta(poli, a, b), CIRC)); }
function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
function centro(p) {
  let cx = 0, cy = 0, A = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; A += k; cx += (a[0] + b[0]) * k; cy += (a[1] + b[1]) * k; }
  return [cx / (3 * A), cy / (3 * A)];
}
// pontos ao acaso no círculo, depois espalhados por igual (Lloyd); os números são embaralhados nos pedaços
function monta(n, rnd = Math.random) {
  let pts = [];
  while (pts.length < n) { const x = rnd() * 2 - 1, y = rnd() * 2 - 1; if (x * x + y * y < .9) pts.push([x, y]); }
  let cel;
  for (let it = 0; it < 6; it++) { cel = celulas(pts); pts = cel.map(centro); }
  cel = celulas(pts);
  const nums = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
  return pts.map((p, i) => ({ num: nums[i], site: p, poli: cel[i], meio: centro(cel[i]), area: area(cel[i]) }));
}
// toque: o pedaço é o do ponto mais perto (propriedade do Voronoi); fora do círculo = nada
function qual(P, x, y) {
  if (x * x + y * y > 1) return -1;
  let best = -1, bd = 1e9;
  P.forEach((c, i) => { const d = (c.site[0] - x) ** 2 + (c.site[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
// estrelas pelo tempo médio por número
const estrelas = (seg, n) => seg / n <= 2 ? 3 : seg / n <= 4 ? 2 : 1;

if (typeof module !== "undefined") module.exports = { quantos, monta, qual, area, estrelas, celulas };
