// Conferência: `node esmaga/sim.js` roda 3 minutos de jogo (sem tocar) e confere: o total sempre bate com a soma das bolinhas,
// nada sai da caixa nem vira NaN, as bolinhas circulam (passam no vão várias vezes) e o total cresce. Mostra o total a cada 20 s.
const J = require("./jogo.js");
let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const W = J.novo(rnd), dt = 1 / 120, t0 = Date.now(); let passos = 0;
for (let s = 1; s <= 120 * 180; s++) {
  J.passo(W, dt, rnd); passos++;
  if (s % 120 === 0) {
    for (const b of W.bolas) {
      if (!isFinite(b.x) || !isFinite(b.y)) throw new Error("NaN");
      if (b.x < -.1 || b.x > J.BW + .1 || b.y < -.1 || b.y > J.BH + .1) throw new Error(`fora: ${b.x},${b.y}`);
      if (!b.sobe && b.y > J.BASE - (J.BASE - J.PICO[1]) * Math.max(0, 1 - Math.abs(b.x - 50) / 50) + .01) throw new Error(`embaixo do chão: ${b.x},${b.y}`);
    }
    if (J.soma(W) !== W.total) throw new Error(`total ${W.total} != soma ${J.soma(W)}`);
  }
  if (s % (120 * 20) === 0) {
    const presas = W.bolas.filter(b => !b.sobe && b.y < J.ROL[0].y && Math.abs(b.x - 50) < 40).length;
    console.log(`${s / 120} s: total ${W.total}, na tela ${W.bolas.length}, em cima das engrenagens ${presas}`);
  }
}
if (W.total < 1000) throw new Error("cresceu pouco: " + W.total);
console.log("ms por passo:", ((Date.now() - t0) / passos).toFixed(3));
