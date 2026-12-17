// Confere as fases: node encaixa/sim.js
const assert = require("assert");
const { PECAS, NIVEIS, criaFase, umaSolucao, contaSolucoes, grade } = require("./jogo.js");
assert.equal(PECAS.reduce((s, p) => s + p.w * p.h, 0), 64);
NIVEIS.forEach((n, i) => {
  const q = [], t = [], vistas = new Set();
  for (let f = 1; f <= 60; f++) {
    const a = performance.now(), j = criaFase(i, f); t.push(performance.now() - a);
    assert.equal(j.presas.length + j.soltas.length, 11); assert.equal(j.soltas.length, n.soltas(f));
    const ids = j.soltas.map(p => p.id), s = umaSolucao(j.presas, ids);
    assert(s && grade([...j.presas, ...s]).every(c => c === 1), "fase sem solução");
    assert.deepEqual(criaFase(i, f), j); vistas.add(JSON.stringify(j.presas)); q.push(contaSolucoes(j.presas, ids, 1000));
  }
  q.sort((a, b) => a - b);
  console.log(n.nome, "| soluções: mín", q[0], "mediana", q[30], "máx", q[59], "| fases diferentes", vistas.size, "| criar: até", Math.max(...t).toFixed(0), "ms");
});
