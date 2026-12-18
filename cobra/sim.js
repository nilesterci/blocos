// Conferência: `node cobra/sim.js` gera as fases 1..60, refaz a solução (desfazer a mistura) com as regras do jogo
// e confere que todas as cobras entram. Mostra tamanho, cobras e quantos passos a solução tem.
const J = require("./jogo.js");
const linhas = [];
for (let f = 1; f <= 60; f++) {
  const { E, passos } = J.gerar(f), T = J.copia(E);
  let feitos = 0;
  for (const [i, ponta, x, y] of J.solucao(passos)) {
    if (T.cobras[i].dentro) continue;
    if (!J.pode(T, i, ponta, x, y)) throw new Error(`fase ${f}: passo ${feitos} não pode`);
    J.anda(T, i, ponta, x, y); feitos++;
  }
  if (!J.ganhou(T)) throw new Error(`fase ${f}: solução não colocou todas no buraco`);
  if (E.cobras.some(c => c.dentro)) throw new Error(`fase ${f}: começa com cobra dentro`);
  const a = JSON.stringify(E), b = JSON.stringify(J.gerar(f).E);
  if (a !== b) throw new Error(`fase ${f}: gerar não é sempre igual`);
  if (f <= 12 || f % 6 === 0) linhas.push({ fase: f, tab: E.W + "x" + E.H, cobras: E.cobras.length, tam: E.cobras[0].corpo.length, passosSolucao: feitos });
}
console.table(linhas); console.log("60 fases ok");
