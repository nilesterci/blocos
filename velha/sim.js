// O nível 2 nunca pode perder, contra nenhuma sequência de jogadas: node velha/sim.js
const assert = require("assert"), { linhaDe, livres, com, outro, escolhe } = require("./jogo.js");
let fins = 0;
function todas(t, vez) { // "O" é o computador; "X" tenta de tudo
  const l = linhaDe(t); if (l) { assert.equal(t[l[0]], "O", "o difícil perdeu"); fins++; return; }
  if (!livres(t).length) { fins++; return; }
  if (vez === "O") todas(com(t, escolhe(t, "O", 2), "O"), "X"); else for (const i of livres(t)) todas(com(t, i, "X"), "O");
}
for (let k = 0; k < 5; k++) { todas(Array(9).fill(""), "X"); todas(Array(9).fill(""), "O"); }
console.log("difícil não perdeu em", fins, "finais");
for (const n of [0, 1]) {
  const r = { X: 0, O: 0, velha: 0 };
  for (let k = 0; k < 2000; k++) { let t = Array(9).fill(""), v = k & 1 ? "X" : "O"; while (!linhaDe(t) && livres(t).length) { t = com(t, escolhe(t, v, v === "O" ? n : 1), v); v = outro(v); } const l = linhaDe(t); r[l ? t[l[0]] : "velha"]++; }
  console.log(["fácil", "médio"][n], "contra quem joga direitinho:", r);
}
