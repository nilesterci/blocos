// Quantas tentativas gasta quem joga bem (só palpites que combinam com tudo que já ouviu) e quem troca duas por vez.
const { embaralha, certas, garrafasDaFase, tentativas, cria } = require("./jogo.js");
function perms(v) { return v.length < 2 ? [v] : v.flatMap((x, i) => perms([...v.slice(0, i), ...v.slice(i + 1)]).map(p => [x, ...p])); }
function logico(n) {
  const { segredo, mesa } = cria(n); let resta = n < 8 ? perms(mesa) : null, m = mesa, t = 0; const hist = [];
  for (;;) {
    const c = certas(segredo, m); t++; if (c === n) return t; hist.push([m, c]);
    if (!resta) resta = perms(mesa);
    resta = resta.filter(p => certas(p, m) === c); m = resta[Math.random() * resta.length | 0];
  }
}
// troca duas garrafas e, se piorou, desfaz
function trocador(n) {
  const { segredo, mesa: m } = cria(n); let c = certas(segredo, m), t = 1; const ja = new Set();
  while (c < n) {
    let i, j; do { i = Math.random() * n | 0; j = Math.random() * n | 0; } while (i >= j || ja.has(i + "," + j + m));
    ja.add(i + "," + j + m); [m[i], m[j]] = [m[j], m[i]]; const d = certas(segredo, m); t++;
    if (d < c) [m[i], m[j]] = [m[j], m[i]]; else c = d;
  }
  return t;
}
for (let n = 4; n <= 8; n++) {
  const med = (f, k) => { const v = Array.from({ length: k }, () => f(n)).sort((a, b) => a - b); return `mediana ${v[k >> 1]}, 90% até ${v[k * .9 | 0]}`; };
  console.log(n, "garrafas | lógica:", med(logico, n === 8 ? 60 : 400), "| trocando de duas em duas:", med(trocador, 2000));
}
console.log("fases 1 a 34:", Array.from({ length: 34 }, (_, i) => garrafasDaFase(i + 1) + "g/" + tentativas(i + 1) + "t").join(" "));
for (let i = 0; i < 500; i++) { const { segredo, mesa } = cria(5); console.assert(certas(segredo, mesa) < 2 && new Set(mesa).size === 5); }
