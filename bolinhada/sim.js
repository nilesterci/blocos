// Confere as regras e mede quantas partidas cada tipo de jogador ganha: node bolinhada/sim.js
const assert = require("assert"), { Jogo, sorteio, estrelas, rivalDa, L, A, R, PASSO, MAX_BOLAS, FUROS, EU, RIVAL } = require("./jogo.js");
// criança: fura em qualquer lugar, um furo a cada 2,5 s, sem puxar. atento: fura nas peças claras em 2 s e puxa as bolas.
const TIPOS = {
  crianca: { opcoes: 1, entre: 2.5, ima: 0 },
  medio: { opcoes: 3, entre: 1.5, ima: 3 },
  atento: { opcoes: 10, entre: 0.8, ima: 10 },
};
function joga(fase, tipo, sem) {
  const j = new Jogo(fase, sorteio(sem * 7919 + fase)), T = TIPOS[tipo]; let prox = 0, ima = 2;
  do {
    if (j.furos && j.t >= prox) { const p = j.melhorPonto(T.opcoes, (s, d, c) => s * 2 - d - c * 2); if (j.fura(p.x, p.y)) prox = j.t + T.entre; }
    if (T.ima && j.t >= ima) { j.imas[EU] = j.melhorPonto(T.ima, (s, d, c) => Math.min(s, c * 2)); ima = j.t + 0.8; }
    j.passo();
  } while (!j.fim() && j.t < 200);
  assert(j.fim(), "fase " + fase + " travou"); assert.strictEqual(j.placar[EU] + j.placar[RIVAL] + j.resta, j.total);
  assert.strictEqual(j.n, j.bolas[EU] + j.bolas[RIVAL]); assert(Math.max(...j.bolas) <= MAX_BOLAS);
  for (let k = 0; k < j.n; k++) { assert(j.x[k] >= 0 && j.x[k] <= L && j.y[k] >= 0 && j.y[k] <= A, "bola fora"); assert(Math.abs(Math.hypot(j.vx[k], j.vy[k]) - j.vel[j.time[k]]) < 0.5, "velocidade"); }
  return j;
}
for (const f of [1, 30, 999]) assert(rivalDa(f).vel * PASSO < R);
{ const j = new Jogo(1); j.passo(); assert.strictEqual(j.t, 0, "rival espera o primeiro furo"); assert(j.fura(50, 80)); assert(!j.fura(50, 80), "furo repetido não gasta"); assert.strictEqual(j.furos, FUROS - 1); }
assert.deepStrictEqual([50, 51, 60, 70].map(p => estrelas({ placar: [0, p, 100 - p] })), [0, 1, 2, 3]);
console.log("fase | " + Object.keys(TIPOS).join(" | ") + "   (% de vitórias, fatia média da tela, segundos)");
for (const f of [1, 2, 3, 4, 5, 7, 9, 12, 15, 18, 21, 25, 30, 45]) console.log(f, "|", Object.keys(TIPOS).map(t => {
  const r = Array.from({ length: 24 }, (_, s) => joga(f, t, s + 1));
  return `${Math.round(r.filter(j => estrelas(j)).length / 0.24)}% ${Math.round(r.reduce((a, j) => a + j.placar[EU] / j.total, 0) / 0.24)}% ${(r.reduce((a, j) => a + j.t, 0) / 24).toFixed(0)}s`;
}).join(" | "));
