"use strict";
// Regras do Encaixa!, sem tela: usado pelo index.html e pelo sim.js.
// 11 peças que somam 64 casas: as 3 cinza vêm presas, as coloridas completam o tabuleiro.
const N = 8;
const PECAS = [
  { w: 1, h: 1, cor: "cinza" }, { w: 2, h: 1, cor: "cinza" }, { w: 1, h: 3, cor: "cinza" },
  { w: 2, h: 2, cor: "azul" }, { w: 3, h: 3, cor: "azul" },
  { w: 3, h: 2, cor: "vermelho" }, { w: 2, h: 4, cor: "vermelho" },
  { w: 1, h: 4, cor: "amarelo" }, { w: 1, h: 5, cor: "amarelo" },
  { w: 2, h: 5, cor: "branco" }, { w: 3, h: 4, cor: "branco" },
];
const CINZAS = 3;

function sorteio(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function embaralha(v, rnd) { for (let i = v.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [v[i], v[j]] = [v[j], v[i]]; } return v; }

const cabe = (g, x, y, w, h) => {
  if (x < 0 || y < 0 || x + w > N || y + h > N) return false;
  for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) if (g[r * N + c]) return false;
  return true;
};
const pinta = (g, x, y, w, h, v) => { for (let r = y; r < y + h; r++) g.fill(v, r * N + x, r * N + x + w); };

// Preenche sempre a primeira casa vazia, então cada solução aparece uma vez só. Para quando achar(solução) devolve true.
// Com rnd, tenta peças e giros em ordem sorteada: é como nascem os tabuleiros.
function resolve(g, ids, achar, rnd, sol = []) {
  const i = g.indexOf(0);
  if (i < 0) return achar(sol);
  const x = i % N, y = i / N | 0;
  if (rnd) ids = embaralha([...ids], rnd);
  for (let k = 0; k < ids.length; k++) {
    const id = ids[k], p = PECAS[id], resto = ids.filter((_, j) => j !== k);
    const giros = p.w === p.h ? [[p.w, p.h]] : [[p.w, p.h], [p.h, p.w]];
    if (rnd && rnd() < .5) giros.reverse();
    for (const [w, h] of giros) {
      if (!cabe(g, x, y, w, h)) continue;
      pinta(g, x, y, w, h, 1); sol.push({ id, x, y, w, h });
      const fim = resolve(g, resto, achar, rnd, sol);
      pinta(g, x, y, w, h, 0); sol.pop();
      if (fim) return true;
    }
  }
  return false;
}
const grade = ps => { const g = new Uint8Array(N * N); for (const p of ps) pinta(g, p.x, p.y, p.w, p.h, 1); return g; };
function umaSolucao(postas, ids, rnd) { let s = null; resolve(grade(postas), ids, sol => { s = sol.map(p => ({ ...p })); return true; }, rnd); return s; }
function contaSolucoes(postas, ids, max) { let n = 0; resolve(grade(postas), ids, () => ++n >= max); return n; }

// soltas: quantas peças a pessoa coloca. max: no máximo tantas soluções (menos soluções = mais difícil).
const NIVEIS = [
  { nome: "Fácil", soltas: f => Math.min(4, 2 + ((f - 1) / 3 | 0)), gira: false },
  { nome: "Médio", soltas: f => Math.min(7, 5 + ((f - 1) / 5 | 0)), gira: true },
  { nome: "Difícil", soltas: () => 8, min: 8, max: 60, gira: true },
  { nome: "Mestre", soltas: () => 8, max: 3, gira: true },
];
// Sempre a mesma fase para o mesmo número. Sai de um tabuleiro já completo: solução existe sempre.
function criaFase(nivel, fase) {
  const N_ = NIVEIS[nivel], rnd = sorteio(nivel * 100003 + fase * 977);
  for (;;) {
    const todas = umaSolucao([], PECAS.map((_, i) => i), rnd);
    const cores = embaralha(todas.filter(p => p.id >= CINZAS), rnd), n = N_.soltas(fase);
    const soltas = cores.slice(0, n), presas = [...todas.filter(p => p.id < CINZAS), ...cores.slice(n)];
    if (N_.max) { const s = contaSolucoes(presas, soltas.map(p => p.id), N_.max + 1); if (s > N_.max || s < (N_.min || 1)) continue; }
    return { presas, soltas: soltas.map(p => { const v = N_.gira && rnd() < .5; return { id: p.id, w: v ? p.h : p.w, h: v ? p.w : p.h }; }) };
  }
}
if (typeof module !== "undefined") module.exports = { N, PECAS, NIVEIS, criaFase, umaSolucao, contaSolucoes, grade, cabe };
