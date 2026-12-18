"use strict";
// Cobrinhas!: regras e geração de fases, sem tela (usado pelo index.html e pelo sim.js).
// Tabuleiro de casas; cada cobra é uma lista de casas (cabeça primeiro). Uma ponta (cabeça ou rabo) anda para a casa vizinha livre
// e o corpo segue. Cabeça no buraco da sua cor: a cobra entra. Ganha quando todas entram.
// Geração ao contrário: cada cobra começa com a cabeça no buraco e o jogo é embaralhado com movimentos permitidos.
// Todo movimento tem volta (andar com a cabeça ↔ andar com o rabo), então desfazer o embaralhamento sempre resolve a fase.

const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function sorteador(seed) { let s = seed % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

// tamanho do tabuleiro, nº de cobras, tamanho delas e embaralhamento crescem com a fase
function plano(fase) {
  const f = Math.max(1, fase);
  const cobras = f <= 3 ? 1 : f <= 10 ? 2 : f <= 22 ? 3 : 4;
  const W = Math.min(9, 5 + Math.floor(f / 4)), H = Math.min(12, 6 + Math.floor(f / 3));
  const len = Math.min(9, 4 + Math.floor(f / 5));
  return { W, H, cobras, len, mistura: 40 + f * 12, paredes: Math.min(.3, .1 + f * .01) };
}

const chave = (x, y) => y * 64 + x;
function ocupado(E) { // casa → índice da cobra
  const m = new Map();
  E.cobras.forEach((c, i) => { if (!c.dentro) for (const [x, y] of c.corpo) m.set(chave(x, y), i); });
  return m;
}
const livre = (E, x, y) => x >= 0 && y >= 0 && x < E.W && y < E.H && !E.parede[y][x];

// a ponta (0 = cabeça, 1 = rabo) da cobra i pode ir para (x, y)?
function pode(E, i, ponta, x, y, occ = ocupado(E)) {
  const c = E.cobras[i]; if (c.dentro) return false;
  const b = c.corpo, p = ponta ? b[b.length - 1] : b[0];
  if (Math.abs(p[0] - x) + Math.abs(p[1] - y) !== 1 || !livre(E, x, y)) return false;
  const o = occ.get(chave(x, y));
  if (o === undefined) return true;
  const outra = ponta ? b[0] : b[b.length - 1]; // pode entrar na casa da outra ponta (ela sai na mesma hora)
  return o === i && outra[0] === x && outra[1] === y && b.length > 3;
}
// anda; devolve true se a cobra entrou no buraco
function anda(E, i, ponta, x, y) {
  const c = E.cobras[i], b = c.corpo;
  if (ponta) { b.push([x, y]); b.shift(); } else { b.unshift([x, y]); b.pop(); }
  const h = b[0];
  if (h[0] === c.buraco[0] && h[1] === c.buraco[1]) { c.dentro = true; return true; }
  return false;
}
const ganhou = E => E.cobras.every(c => c.dentro);
const copia = E => ({ ...E, cobras: E.cobras.map(c => ({ ...c, corpo: c.corpo.map(p => [...p]), buraco: [...c.buraco] })) });

function conexo(W, H, parede) {
  let ini = null, total = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!parede[y][x]) { total++; ini = ini || [x, y]; }
  if (!ini) return false;
  const vis = new Set([chave(...ini)]), fila = [ini];
  while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of VIZ) { const nx = x + dx, ny = y + dy, k = chave(nx, ny);
    if (nx >= 0 && ny >= 0 && nx < W && ny < H && !parede[ny][nx] && !vis.has(k)) { vis.add(k); fila.push([nx, ny]); } } }
  return vis.size === total;
}
// distância andando (sem contar cobras) até o buraco
function distancia(E, de, ate) {
  const vis = new Map([[chave(...de), 0]]), fila = [de];
  for (let q = 0; q < fila.length; q++) {
    const [x, y] = fila[q], d = vis.get(chave(x, y));
    if (x === ate[0] && y === ate[1]) return d;
    for (const [dx, dy] of VIZ) { const nx = x + dx, ny = y + dy; if (livre(E, nx, ny) && !vis.has(chave(nx, ny))) { vis.set(chave(nx, ny), d + 1); fila.push([nx, ny]); } }
  }
  return 99;
}

function tentaGerar(fase, rnd) {
  const P = plano(fase), W = P.W, H = P.H;
  const parede = Array.from({ length: H }, () => Array(W).fill(false));
  for (let n = Math.round(W * H * P.paredes), t = 0; n > 0 && t < 500; t++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); if (parede[y][x]) continue;
    parede[y][x] = true; if (conexo(W, H, parede)) n--; else parede[y][x] = false;
  }
  const E = { W, H, parede, cobras: [] };
  // cada cobra nasce com a cabeça no buraco e o corpo saindo dele
  for (let i = 0; i < P.cobras; i++) {
    let feita = null;
    for (let t = 0; t < 60 && !feita; t++) {
      const occ = ocupado(E), x0 = Math.floor(rnd() * W), y0 = Math.floor(rnd() * H);
      if (!livre(E, x0, y0) || occ.has(chave(x0, y0)) || E.cobras.some(c => c.buraco[0] === x0 && c.buraco[1] === y0)) continue;
      const corpo = [[x0, y0]], usado = new Set([chave(x0, y0)]);
      while (corpo.length < P.len) {
        const [x, y] = corpo[corpo.length - 1];
        const op = VIZ.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => livre(E, a, b) && !occ.has(chave(a, b)) && !usado.has(chave(a, b)));
        if (!op.length) break;
        const p = op[Math.floor(rnd() * op.length)]; corpo.push(p); usado.add(chave(...p));
      }
      if (corpo.length === P.len) feita = { cor: i, corpo, buraco: [x0, y0], dentro: false };
    }
    if (!feita) return null;
    E.cobras.push(feita);
  }
  // embaralha: movimentos permitidos ao acaso, preferindo levar as cabeças para longe dos buracos
  const passos = [];
  for (let s = 0; s < P.mistura; s++) {
    const occ = ocupado(E), ops = [];
    E.cobras.forEach((c, i) => [0, 1].forEach(ponta => {
      const b = c.corpo, p = ponta ? b[b.length - 1] : b[0];
      for (const [dx, dy] of VIZ) if (pode(E, i, ponta, p[0] + dx, p[1] + dy, occ)) ops.push([i, ponta, p[0] + dx, p[1] + dy]);
    }));
    if (!ops.length) break;
    let m = ops[Math.floor(rnd() * ops.length)];
    if (rnd() < .6) { // preferir afastar
      let melhor = -1;
      for (const o of ops) { const c = E.cobras[o[0]], h = o[1] ? c.corpo[1] : [o[2], o[3]], d = distancia(E, h, c.buraco) + rnd() * 2; if (d > melhor) { melhor = d; m = o; } }
    }
    const c = E.cobras[m[0]], b = c.corpo;
    const saiu = m[1] ? b[0] : b[b.length - 1]; // casa que a outra ponta deixa
    if (m[1]) { b.push([m[2], m[3]]); b.shift(); } else { b.unshift([m[2], m[3]]); b.pop(); } // sem entrar no buraco durante a mistura
    passos.push([m[0], m[1], saiu[0], saiu[1]]);
  }
  // nenhuma cabeça perto do buraco no começo
  if (E.cobras.some(c => distancia(E, c.corpo[0], c.buraco) < 3)) return null;
  return { E, passos };
}
// a fase n é sempre a mesma (semente pela fase)
function gerar(fase) {
  const rnd = sorteador(fase * 7919 + 13);
  for (let t = 0; t < 200; t++) { const g = tentaGerar(fase, rnd); if (g) return g; }
  throw new Error("não gerou a fase " + fase);
}
// solução: desfazer a mistura; cada passo ao contrário = a outra ponta volta para a casa que deixou
const solucao = passos => passos.slice().reverse().map(([i, ponta, x, y]) => [i, 1 - ponta, x, y]);

if (typeof module !== "undefined") module.exports = { plano, gerar, solucao, pode, anda, ganhou, copia, ocupado, distancia, VIZ };
