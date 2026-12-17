// Balanço e conferência: node toro/sim.js [mira|parado]
const assert = require('assert');
const { Jogo, novoEstado, lerSalvo, parDeGotas, custo, montar, sorteio, MAX_GOTAS, N_GUARDAS, R_GUARDA, R_GOTA, L, N_BALDES } = require('./jogo.js');
for (let f = 1; f <= 40; f++) { // toda fase tem 18 guarda-chuvas, dentro do campo e com vão para a gota passar
  const g = montar(f); assert.equal(g.length, N_GUARDAS);
  g.forEach((a, i) => { assert(a.x0 - a.amp > R_GUARDA && a.x0 + a.amp < L - R_GUARDA, `fase ${f}`);
    g.slice(i + 1).forEach(b => { // balançando, nunca se encostam; na mesma linha sobra vão para a gota
      for (let s = -1; s <= 1; s += 0.1) assert(Math.hypot(a.x0 + a.amp * s - b.x0 - b.amp * s, a.y - b.y) > 2 * R_GUARDA + (Math.abs(a.y - b.y) < 8 ? 2 * R_GOTA : 1), `vão fase ${f}`);
    }); });
}
{ // progresso antigo (gotas era um número) continua valendo, com o mesmo preço; salvo estragado não quebra
  const a = lerSalvo({ moedas: 5, fase: 7, gotas: 30, lv: Array(18).fill(4) });
  assert.deepEqual([a.gotas.length, a.compradas, a.fase, a.lv[3]], [30, 28, 7, 4]);
  assert.equal(lerSalvo(null).gotas.length, 2); assert.equal(lerSalvo({ gotas: [1, 'x'] }).gotas.length, 2);
  a.moedas = 1e9; const j = new Jogo(a); assert(j.compra('juntar'));
  assert.deepEqual([a.gotas.length, j.gotas.length, a.gotas.filter(n => n === 2).length, j.gotas.filter(g => g.n === 2).length], [29, 29, 1, 1]);
  assert.equal(parDeGotas({ gotas: [3, 1, 2] }), 0);
}
const mira = process.argv[2] !== 'parado', j = new Jogo(novoEstado(), sorteio(5)), dt = 1 / 30;
let t = 0, ini = 0, compra = 0, presas = 0, quedas = 0;
while (j.S.fase <= 24 && t < 3600 * 4) {
  t += dt; j.passo(dt);
  for (const g of j.gotas) if (g.vida > 14.9) presas++;
  quedas += j.eventos.length; j.eventos.length = 0;
  if (mira) j.S.nuvem = (j.ouro + 0.5) * L / N_BALDES;
  if (t > compra) { // compra o mais barato a cada 0,7 s
    compra = t + 0.7;
    const op = [['forca'], ['balde'], ...(j.S.gotas.length < MAX_GOTAS ? [['gota']] : []), ...(parDeGotas(j.S) ? [['juntar']] : []), ...j.S.lv.map((_, i) => ['guarda', i])];
    op.sort((a, b) => custo[a[0]](j.S, a[1]) - custo[b[0]](j.S, b[1]));
    j.compra(...op[0]);
  }
  assert(Number.isFinite(j.S.moedas) && j.S.moedas >= 0);
  if (j.cheio()) { console.log(`fase ${j.S.fase}: ${Math.round(t - ini)} s  gotas ${j.S.gotas.length} (maior ${Math.max(...j.S.gotas)}) força ${j.S.forca} balde ${j.S.balde} guarda ${Math.max(...j.S.lv)}`); ini = t; j.proximaFase(); }
}
console.log(`quedas ${quedas}, presas ${presas}, ${(t / 60).toFixed(0)} min`);
