// Conferência: `node rola/sim.js` gera as fases 1..40, confere que a solução achada leva o bloco em pé ao buraco
// sem cair, e mostra tamanho, movimentos mínimos e tempo de geração.
const J = require("./jogo.js");
const linhas = [];
for (let f = 1; f <= 40; f++) {
  const t0 = Date.now(), { F, sol } = J.gerar(f);
  let s = { x: F.sx, y: F.sy, o: 0 };
  for (const d of sol) { s = J.rola(s, d); if (!J.seguro(F, s)) throw new Error(`fase ${f}: solução cai`); }
  if (!J.ganhou(F, s)) throw new Error(`fase ${f}: solução não termina no buraco`);
  const fr = F.m.flat().filter(c => c === "f").length;
  if (f <= 10 || f % 5 === 0) linhas.push({ fase: f, tab: F.W + "x" + F.H, movimentos: sol.length, frageis: fr, ms: Date.now() - t0 });
}
{ const F = { W: 2, H: 1, m: [["#", "."]] }; if (!J.balanca(F, { x: 0, y: 0, o: 1 }) || J.balanca(F, { x: 0, y: 0, o: 0 }) || J.balanca({ W: 2, H: 1, m: [[".", "."]] }, { x: 0, y: 0, o: 1 })) throw new Error("balanca errado"); }
console.table(linhas); console.log("40 fases ok");
