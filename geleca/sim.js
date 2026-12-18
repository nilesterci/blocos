// Conferência: `node geleca/sim.js` joga partidas ao acaso e confere que nada escapa da caixa, nada vira NaN,
// as gelecas juntam e a partida acaba (ou dura muito). Mostra jogadas, maior geleca e tempo por passo.
const J = require("./jogo.js");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dt = 1 / 120, res = [];
let passos = 0, t0 = Date.now();
for (let g = 0; g < 6; g++) {
  const W = J.novo(); J.comeca(W, rnd);
  let jog = 0, juntas = 0, saltos = 0;
  for (let s = 0; s < 120 * 60 * 12 && !W.over; s++) {
    if (s % 66 === 0) { J.joga(W, Math.floor(rnd() * 4), rnd() * 100, 60 + rnd() * 100, rnd); jog++; }
    juntas += J.passo(W, dt).length; J.confereTopo(W, dt); passos++;
    if (s % 60 === 0) for (const b of W.blobs) for (const p of b.p) {
      if (!isFinite(p.x) || !isFinite(p.y)) throw new Error("NaN na partida " + g);
      if (p.x < -1 || p.x > J.BW + 1 || p.y < -1 || p.y > J.BH + 1) throw new Error("fora da caixa " + p.x + "," + p.y);
    }
    // pulo de um passo (correção de posição) acontece; voar não: rápida por 30 passos seguidos (0,25 s) = erro
    for (const b of W.blobs) { const v = Math.hypot(...J.vel(b)); if (v > 3) saltos++; b.rap = v > 2.3 ? (b.rap || 0) + 1 : 0; if (b.rap > 30) throw new Error("voou: " + v); }
  }
  res.push({ jogadas: jog, juntas, maior: 2 ** J.maxK(W), gelecas: W.blobs.length, pontos: W.score, saltos, acabou: W.over });
  if (!juntas) throw new Error("nenhuma junção");
}
console.table(res);
console.log("ms por passo:", ((Date.now() - t0) / passos).toFixed(3));
