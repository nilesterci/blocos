// Confere as regras e mede o tempo de cada fase: node bolinhada/sim.js
const assert = require("assert"), { Jogo, sorteio, L, A, VEL, PASSO, MAX_BOLAS, FUROS, tempoMeta, estrelas, N_FASES } = require("./jogo.js");
function joga(fase, furos, ima, sem) {
  const j = new Jogo(fase, sorteio(sem)); let pico = 0, t95 = 0, ms = 0;
  for (const [x, y] of furos) assert(j.fura(x, y));
  while (j.resta && j.t < 300) {
    if (ima && (j.t * 60 | 0) % 20 === 0) { // o dedo vai para onde ainda tem mais peça perto de bola
      let m = -1, b = null; for (let q = 0; q < 12; q++) { const x = 10 + j.rnd() * 80, y = 10 + j.rnd() * (A - 20); let s = 0, c = 0;
        for (let i = 0; i < 5050; i += 7) { const X = (i % 50) * 2, Y = (i / 50 | 0) * 1.715; if (Math.hypot(X - x, Y - y) < 15) j.v[i] ? s++ : c++; } const p = Math.min(s, c * 2); if (p > m) { m = p; b = { x, y }; } }
      if (j.resta < j.total * .1) { const v = []; j.v.forEach((h, i) => h && v.push(i)); const i = v[j.rnd() * v.length | 0]; b = { x: (i % 50) * 2 + 1, y: (i / 50 | 0) * 1.715 + 1 }; }
      j.ima = b; }
    const a = process.hrtime.bigint(); j.passo(); ms = Math.max(ms, Number(process.hrtime.bigint() - a) / 1e6);
    if (!t95 && j.resta < j.total * .05) t95 = j.t;
  }
  assert.strictEqual(j.resta, 0, "fase " + fase + " travou"); assert.strictEqual(j.v.reduce((a, b) => a + b), 0); assert(j.n <= MAX_BOLAS);
  for (let k = 0; k < j.n; k++) { assert(j.x[k] >= 0 && j.x[k] <= L && j.y[k] >= 0 && j.y[k] <= A, "bola fora"); assert(Math.abs(Math.hypot(j.vx[k], j.vy[k]) - VEL) < .5, "velocidade"); }
  return [j.t, t95, ms];
}
assert(VEL * PASSO < .95);
{ const j = new Jogo(1); assert(j.fura(50, 80)); assert(!j.fura(50, 80), "furo repetido não gasta"); assert.strictEqual(j.furos, FUROS - 1); }
assert.deepStrictEqual([9, 10, 15, 16].map(t => estrelas(t, 10)), [3, 3, 2, 1]);
const med = (f, furos, ima) => { const r = [1, 2, 3].map(s => joga(f, furos, ima, s)); return [0, 1, 2].map(i => r.map(x => x[i]).sort((a, b) => a - b)[1].toFixed(1)).join("/"); };
if (process.argv[2] === "metas") {
  const m = []; for (let f = 1; f <= N_FASES; f++) m.push(Math.ceil([1, 2, 3, 4, 5, 6, 7].map(s => joga(f, [[50, 30], [50, 88], [50, 146]], 0, s * 99)[0]).sort((a, b) => a - b)[3]));
  console.log(m.join(", ")); process.exit();
}
assert([1, 40, 41, 60, 61, 999].every(f => tempoMeta(f) > 5));
const C = [[50, 88]], T = [[50, 30], [50, 88], [50, 146]];
console.log("fase | 1 furo | 3 furos | 3 furos + dedo | meta (segundos/95%/pior passo ms)");
for (const f of [1, 2, 3, 4, 5, 8, 13, 20, 27, 40]) console.log(f, "|", med(f, C, 0), "|", med(f, T, 0), "|", med(f, T, 1), "|", tempoMeta(f));
