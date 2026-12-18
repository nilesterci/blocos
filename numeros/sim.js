// Conferência: `node numeros/sim.js` monta todas as formas com 10 a 100 números e confere: pedaços cobrem a forma sem sobrar,
// nenhum pedaço minúsculo (dá para tocar), todos os números 1..n uma vez, e o toque no número de cada pedaço acha ele mesmo.
const J = require("./jogo.js");
for (const forma of Object.keys(J.FORMAS)) {
  const A = Math.abs(J.area(J.FORMAS[forma]));
  if (J.area(J.FORMAS[forma]) < 0) throw new Error(forma + ": polígono no sentido errado");
  let pior = 1;
  for (const n of [10, 30, 60, 100]) for (let t = 0; t < 8; t++) {
    const P = J.monta(n, forma), soma = P.reduce((s, c) => s + c.area, 0), menor = Math.min(...P.map(c => c.area));
    if (Math.abs(soma - A) > 1e-6) throw new Error(`${forma} ${n}: áreas somam ${soma} (forma ${A})`);
    pior = Math.min(pior, menor / (A / n));
    const nums = P.map(c => c.num).sort((a, b) => a - b);
    if (nums.some((v, i) => v !== i + 1)) throw new Error(`${forma} ${n}: números errados`);
    P.forEach((c, i) => { if (J.qual(P, c.meio[0], c.meio[1], forma) !== i) throw new Error(`${forma} ${n}: toque no meio do pedaço ${i} errou`); });
  }
  if (pior < .3) throw new Error(`${forma}: pedaço pequeno demais (${pior.toFixed(2)} da média)`);
  console.log(`${forma}: ok (menor pedaço ${(pior * 100).toFixed(0)}% da média)`);
}
