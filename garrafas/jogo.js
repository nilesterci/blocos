"use strict";
// Regras do Garrafinhas!, sem tela: usado pelo index.html e pelo sim.js.
function embaralha(v, rnd = Math.random) { for (let i = v.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [v[i], v[j]] = [v[j], v[i]]; } return v; }
const certas = (segredo, mesa) => segredo.reduce((n, c, i) => n + (c === mesa[i]), 0);
const garrafasDaFase = f => Math.min(8, 3 + (f - 1 >> 1)); // 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8...
// Tentativas da fase: conforme a fase passa, sobra menos folga (medido com `node garrafas/sim.js`).
const FOLGA = { 3: 6, 4: 10, 5: 12, 6: 15, 7: 18, 8: 22 };
const tentativas = f => FOLGA[garrafasDaFase(f)] - (f > 11 ? Math.min(6, (f - 11) / 4 | 0) : 0);
// Começa com uma ou nenhuma garrafa no lugar, para nunca nascer quase pronta.
function cria(n, rnd) {
  const cores = embaralha([...Array(8).keys()], rnd).slice(0, n), segredo = embaralha([...cores], rnd); let mesa;
  do mesa = embaralha([...cores], rnd); while (certas(segredo, mesa) > 1);
  return { segredo, mesa };
}
if (typeof module !== "undefined") module.exports = { embaralha, certas, garrafasDaFase, tentativas, cria };
