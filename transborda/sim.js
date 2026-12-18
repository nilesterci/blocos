// Conferência: `node transborda/sim.js` roda cada forma até transbordar (máx. 150 s de jogo) e confere NaN,
// bolinha fora do círculo e o tempo de cada passo.
const J = require("./jogo.js");
const linhas = [];
for (let f = 0; f < J.FORMAS.length; f++) for (const seed of [1, 7]) {
  const W = J.novo(f, seed); let passos = 0, fora = 0, t0 = Date.now(), marcas = {};
  while (W.estado === "enche" && W.t < 150) {
    J.passo(W); passos++;
    if (passos % 240 === 0) {
      for (const b of W.balls) {
        if (!Number.isFinite(b.x + b.y + b.px + b.py)) throw new Error(`forma ${f}: NaN`);
        if (Math.hypot(b.x, b.y) > J.R + .5) fora++;
      }
      for (const m of [10, 100, 300]) if (!marcas[m] && W.balls.length >= m) marcas[m] = Math.round(W.t);
    }
  }
  linhas.push({ forma: J.FORMAS[f].nome, seed, transbordou: W.estado === "estoura", segundos: Math.round(W.t), b10: marcas[10], b100: marcas[100], b300: marcas[300],
    bolinhas: W.balls.length, fora, msPorPasso: +((Date.now() - t0) / passos).toFixed(3) });
  while (!J.acabouEstouro(W)) J.passo(W);
}
console.table(linhas);
if (linhas.some(l => l.fora > 0)) throw new Error("bolinha fora do círculo");
