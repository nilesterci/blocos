// Joga milhares de partidas e confere as regras: node viravira/sim.js
const assert = require("assert"), { Jogo, VAGAS } = require("./jogo.js");
let v = [0, 0], jogadas = 0, passes = 0, folga = 0; const T = 5000;
for (let i = 0; i < T; i++) {
  const j = new Jogo(i & 1); let n = 0;
  while (j.ganhou < 0) {
    const p = j.podem(); assert(p.length, "travou"); const antes = j.vez; j.joga(p[Math.random() * p.length | 0]); passes += j.vez !== antes; assert(++n < 200);
    for (let k = 0; k < VAGAS; k++) if (j.aberta[k]) assert.equal(j.vaga[k], k / 4 | 0);
  }
  assert.equal(j.falta(j.ganhou), 0); folga += j.falta(1 - j.ganhou); v[j.ganhou]++; jogadas += n;
}
console.log("vitórias", v, "| jogadas por partida", (jogadas / T).toFixed(1), "| trocas de vez", (passes / T).toFixed(1), "| faltavam ao perdedor", (folga / T).toFixed(1));
