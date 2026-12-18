"use strict";
// Rola o Bloco!: regras, gerador de fases e solucionador, sem tela (usado pelo index.html e pelo sim.js).
// Bloco 1x1x2 num tabuleiro de placas. Estado {x, y, o}: o = 0 em pé em (x,y); 1 deitado em x: (x,y)+(x+1,y); 2 deitado em y: (x,y)+(x,y+1).
// Deitado com metade para fora = só balança e volta (pedido do pai, 18/12); todo para fora = cai (recomeça). Placa rosa (frágil) não aguenta o bloco em pé. Ganha: em pé no buraco.

const DIRS = { "+x": [1, 0], "-x": [-1, 0], "+y": [0, 1], "-y": [0, -1] };
function rola({ x, y, o }, d) {
  const [dx, dy] = DIRS[d];
  if (o === 0) return dx > 0 ? { x: x + 1, y, o: 1 } : dx < 0 ? { x: x - 2, y, o: 1 } : dy > 0 ? { x, y: y + 1, o: 2 } : { x, y: y - 2, o: 2 };
  if (o === 1) return dx > 0 ? { x: x + 2, y, o: 0 } : dx < 0 ? { x: x - 1, y, o: 0 } : { x, y: y + dy, o: 1 };
  return dy > 0 ? { x, y: y + 2, o: 0 } : dy < 0 ? { x, y: y - 1, o: 0 } : { x: x + dx, y, o: 2 };
}
const casas = ({ x, y, o }) => o === 0 ? [[x, y]] : o === 1 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]];
// mapa: linhas de texto; "." vazio, "#" placa, "f" placa frágil, "B" buraco, "S" começo (placa)
const placa = (F, x, y) => y >= 0 && y < F.H && x >= 0 && x < F.W ? F.m[y][x] : ".";
function seguro(F, s) {
  const c = casas(s);
  for (const [x, y] of c) if (placa(F, x, y) === ".") return false;
  if (s.o === 0 && placa(F, s.x, s.y) === "f") return false;
  return true;
}
// deitado com uma metade na placa e a outra no vazio: o movimento não acontece (o solucionador já trata como inválido)
const balanca = (F, s) => s.o !== 0 && casas(s).filter(([x, y]) => placa(F, x, y) === ".").length === 1;
const ganhou = (F, s) => s.o === 0 && s.x === F.bx && s.y === F.by;

// menor número de movimentos (busca em largura); -1 = sem solução
function resolve(F) {
  const k = s => s.x * 10000 + s.y * 10 + s.o, ini = { x: F.sx, y: F.sy, o: 0 }, vis = new Map([[k(ini), null]]), fila = [ini];
  for (let q = 0; q < fila.length; q++) {
    const s = fila[q];
    if (ganhou(F, s)) { const cam = []; let c = s; while (vis.get(k(c))) { const [p, d] = vis.get(k(c)); cam.unshift(d); c = p; } return cam; }
    for (const d of Object.keys(DIRS)) { const n = rola(s, d); if (seguro(F, n) && !vis.has(k(n))) { vis.set(k(n), [s, d]); fila.push(n); } }
  }
  return null;
}

function sorteador(seed) { let s = seed % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
// tamanho, quantas placas e quantos movimentos a fase pede crescem com a fase; frágeis a partir da fase 8
function plano(f) {
  return { W: Math.min(10, 4 + Math.floor(f / 3)), H: Math.min(9, 4 + Math.floor(f / 4)),
    min: Math.min(26, 3 + Math.floor(f * .9)), max: Math.min(40, 7 + f * 1.4), frageis: f >= 8 ? Math.min(.25, .05 + (f - 8) * .02) : 0, enche: .62 };
}
function tenta(f, rnd) {
  const P = plano(f), W = P.W, H = P.H;
  const m = Array.from({ length: H }, () => Array.from({ length: W }, () => rnd() < P.enche ? (rnd() < P.frageis ? "f" : "#") : "."));
  const livres = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x] === "#") livres.push([x, y]);
  if (livres.length < 6) return null;
  const [sx, sy] = livres[Math.floor(rnd() * livres.length)], [bx, by] = livres[Math.floor(rnd() * livres.length)];
  if (Math.abs(sx - bx) + Math.abs(sy - by) < 2) return null;
  m[by][bx] = "B";
  const F = { W, H, m, sx, sy, bx, by };
  const sol = resolve(F);
  if (!sol || sol.length < P.min || sol.length > P.max) return null;
  // tira placas que nenhum caminho usa? não: placas sobrando deixam o tabuleiro com cara de labirinto e dão chance de errar
  return { F, sol };
}
const cache = new Map();
function gerar(f) {
  if (cache.has(f)) return cache.get(f);
  const rnd = sorteador(f * 104729 + 7);
  for (let t = 0; t < 20000; t++) { const g = tenta(f, rnd); if (g) { cache.set(f, g); return g; } }
  throw new Error("não gerou a fase " + f);
}

if (typeof module !== "undefined") module.exports = { DIRS, rola, casas, seguro, balanca, ganhou, resolve, gerar, plano, placa };
