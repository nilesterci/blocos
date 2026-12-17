"use strict";
// Regras do Jogo da Velha, sem tela: usado pelo index.html e pelo sim.js. Casa: "" | "X" | "O".
const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const outro = s => s === "X" ? "O" : "X";
const livres = t => t.flatMap((c, i) => c ? [] : [i]);
const linhaDe = t => LINHAS.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]) || null;
const com = (t, i, s) => t.map((c, k) => k === i ? s : c);
// nota da posição para s, que é quem joga agora (ganhar logo vale mais, perder tarde vale mais)
function nota(t, s) {
  if (linhaDe(t)) return -10 + t.filter(Boolean).length;
  const l = livres(t); return l.length ? Math.max(...l.map(i => -nota(com(t, i, s), outro(s)))) : 0;
}
// nivel 0 = fácil (só aproveita a chance de ganhar de vez em quando), 1 = médio (ganha e defende), 2 = não perde nunca
function escolhe(t, s, nivel, rnd = Math.random) {
  const l = livres(t), sorteia = v => v[rnd() * v.length | 0];
  if (nivel === 2) { const n = l.map(i => -nota(com(t, i, s), outro(s))), m = Math.max(...n); return sorteia(l.filter((_, k) => n[k] === m)); }
  const fecha = q => l.filter(i => linhaDe(com(t, i, q)));
  if (nivel === 1 || rnd() < .4) { const v = fecha(s); if (v.length) return sorteia(v); }
  if (nivel === 1) { const v = fecha(outro(s)); if (v.length) return sorteia(v); }
  return sorteia(l);
}
if (typeof module !== "undefined") module.exports = { linhaDe, livres, com, outro, escolhe };
