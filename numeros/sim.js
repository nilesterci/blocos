// Conferência: `node numeros/sim.js` monta círculos de 10 a 60 números e confere: pedaços cobrem o círculo sem sobrar,
// nenhum pedaço minúsculo (dá para tocar), todos os números 1..n uma vez, e o toque no meio de cada pedaço acha ele mesmo.
const J = require("./jogo.js");
const CIRC = Math.PI * Math.sin(Math.PI / 72) * Math.cos(Math.PI / 72) * 72 / Math.PI; // área do 72-gono
for (let f = 1; f <= 11; f++) {
  const n = J.quantos(f);
  for (let t = 0; t < 20; t++) {
    const P = J.monta(n), soma = P.reduce((s, c) => s + c.area, 0), menor = Math.min(...P.map(c => c.area));
    if (Math.abs(soma - CIRC) > 1e-6) throw new Error(`fase ${f}: áreas somam ${soma}`);
    if (menor < CIRC / n * .35) throw new Error(`fase ${f}: pedaço pequeno demais ${menor}`);
    const nums = P.map(c => c.num).sort((a, b) => a - b);
    if (nums.some((v, i) => v !== i + 1)) throw new Error(`fase ${f}: números errados`);
    P.forEach((c, i) => { if (J.qual(P, c.meio[0], c.meio[1]) !== i) throw new Error(`fase ${f}: toque no meio do pedaço ${i} errou`); });
  }
  console.log(`fase ${f}: 1 a ${n} ok`);
}
