// Balanço: joga a campanha com uma IA simples e mostra tentativas por fase. Uso: node gosma/sim.js [ia: aleatoria|gulosa]
const J = require("./jogo.js");
const IA = process.argv[2] || "gulosa";
function rodada(G, ang) { J.atirar(G, ang); let ev = [], n = 0; while (G.estado === "voando" && n++ < 2e5) ev = ev.concat(J.passo(G, 1 / 60)); return ev; }
function escolhe(G) {
  if (IA === "aleatoria") return 0.3 + Math.random() * (Math.PI - 0.6);
  let melhor = null, mv = -1;
  for (let i = 0; i < 6; i++) {
    const a = 0.3 + Math.random() * (Math.PI - 0.6);
    const C = { ...G, ents: G.ents.map(e => ({ ...e })), voando: [], rnd: () => 0.5 };
    const antes = C.ents.reduce((s, e) => s + (e.hp || 0), 0);
    J.atirar(C, a); let n = 0;
    while (C.estado === "voando" && C.faltam + C.voando.length > 0 && n++ < 2e5) J.passo(C, 1 / 60);
    const dano = antes - C.ents.reduce((s, e) => s + (e.hp || 0), 0);
    if (dano > mv) { mv = dano; melhor = a; }
  }
  return melhor;
}
let bolas = 3, tent = 0, rodadas = 0;
for (let fase = 1; fase <= 20;) {
  const G = J.novaFase(fase, bolas, fase * 7919 + tent * 31);
  let r = 0;
  while (G.estado === "mirar") { rodada(G, escolhe(G)); r++; }
  tent++; rodadas += r;
  if (G.estado === "venceu") { console.log(`fase ${fase}: ${tent} tentativa(s), ${r} rodadas, bolas ${bolas} -> ${G.bolas}, vidas ${G.vidas}`); bolas = G.bolas; fase++; tent = 0; }
  else if (tent >= 8) { console.log(`fase ${fase}: travou após 8 tentativas (bolas ${bolas})`); break; }
}
