"use strict";
// Cadê a Bolinha?: a bolinha entra num pote, os potes trocam devagar, a criança toca num pote.
// Errar não existe: o pote errado mostra uma surpresa e o pote certo pula e se abre sozinho.
const NIVEIS = [ // potes, trocas, ms por troca
  [2, 1, 950], [2, 2, 900], [3, 2, 900], [3, 3, 850], [3, 4, 800], [4, 4, 800], [4, 5, 750], [4, 6, 700],
];
const QUEM = [ // quem se esconde; pede = bolinhas achadas para aparecer
  { id: "bolinha", pede: 0 }, { id: "pintinho", e: "🐥", pede: 5 }, { id: "joaninha", e: "🐞", pede: 12 },
  { id: "ratinho", e: "🐭", pede: 20 }, { id: "peixinho", e: "🐠", pede: 30 }, { id: "dino", e: "🦕", pede: 42 },
];
const SURPRESAS = {
  sapo: ["🐸", () => { tom(160, 120, .18, 0, "sawtooth", .1); tom(170, 120, .18, .25, "sawtooth", .1); }],
  meia: ["🧦", () => tom(300, 200, .3, 0, "sine", .1)],
  caracol: ["🐌", () => tom(500, 300, .6, 0, "sine", .08)],
  pato: ["🦆", () => [0, .22].forEach(q => tom(600, 380, .14, q, "square", .07))],
  biscoito: ["🍪", () => [0, .1, .2].forEach(q => chiado(900, .08, q, .4))],
  carrinho: ["🚗", () => [0, .2].forEach(q => tom(440, 440, .12, q, "square", .06))],
  abelha: ["🐝", () => { for (let q = 0; q < 1; q += .25) tom(230, 260, .2, q, "sawtooth", .04); }],
  porquinho: ["🐷", () => [0, .2].forEach(q => tom(400, 260, .15, q, "sawtooth", .07))],
  balao: ["🎈", () => tom(300, 800, .4, 0, "sine", .1)],
  coelho: ["🐰", () => [0, .14, .28].forEach(q => tom(900, 1300, .06, q, "sine", .1))],
  banana: ["🍌", () => tom(900, 220, .5, 0, "sine", .12)],
  polvo: ["🐙", () => [0, .15, .3].forEach((q, i) => tom(300 + i * 100, 500 + i * 100, .1, q, "sine", .12))],
  ovelha: ["🐑", () => { for (let q = 0; q < .6; q += .1) tom(420, 400, .08, q, "triangle", .07); }],
  vaca: ["🐮", () => tom(200, 150, .8, 0, "sawtooth", .06)],
  dino: ["🦖", () => { tom(140, 80, .6, 0, "sawtooth", .08); chiado(300, .6, 0, .2); }],
  presente: ["🎁", () => sons.magia()],
};
const CORES = ["#ff3b3b", "#2f9bff", "#a855ff", "#ff8a1f", "#1fc77a", "#ff5ab4"];
let S = { quem: 0, achou: 0, nivel: 0, surpresas: {} };
try { const x = JSON.parse(localStorage.bolinha); if (x && QUEM[x.quem]) S = { ...S, ...x }; } catch (_) {}
const salva = () => { localStorage.bolinha = JSON.stringify(S); };
const liberado = i => S.achou >= QUEM[i].pede;
if (!liberado(S.quem)) S.quem = 0;

const palco = $("palco");
const bolaHtml = (i, tam) => QUEM[i].e ? `<span style="font-size:${tam}px">${QUEM[i].e}</span>`
  : `<svg viewBox="0 0 100 100" width="${tam}" height="${tam}"><circle cx="50" cy="52" r="42" fill="#ffe500" stroke="#160a2e" stroke-width="7"/><ellipse cx="34" cy="34" rx="9" ry="6" fill="#fff" opacity=".7" transform="rotate(-30 34 34)"/><circle cx="38" cy="50" r="6" fill="#160a2e"/><circle cx="62" cy="50" r="6" fill="#160a2e"/><path d="M38 66 Q50 76 62 66" fill="none" stroke="#160a2e" stroke-width="6" stroke-linecap="round"/><g fill="#ff8fb0" opacity=".7"><ellipse cx="26" cy="64" rx="7" ry="4"/><ellipse cx="74" cy="64" rx="7" ry="4"/></g></svg>`;
const poteSvg = cor => `<svg viewBox="0 0 120 130"><path d="M18 124 L30 22 Q60 4 90 22 L102 124 Z" fill="${cor}" stroke="#160a2e" stroke-width="7" stroke-linejoin="round"/><path d="M26 92 H94" stroke="#160a2e" stroke-width="6"/><path d="M10 118 H110 V128 H10Z" fill="${cor}" stroke="#160a2e" stroke-width="7" stroke-linejoin="round"/><path d="M40 34 L34 80" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/><circle cx="60" cy="14" r="9" fill="#ffe500" stroke="#160a2e" stroke-width="6"/></svg>`;

let potes = [], bola = null, estado = "parado", erros = 0, acertos = 0, dica = 0;
const n = () => potes.length;
function medidas(qtd) {
  const w = palco.clientWidth, gap = Math.min(w * .92 / qtd, 230, innerHeight * .3);
  return { gap, larg: gap * .82, x: i => w / 2 + (i - (qtd - 1) / 2) * gap };
}
const coloca = (el, x, y = 0, extra = "") => { el.getAnimations().forEach(a => a.cancel()); el.style.transform = `translate(${x}px, ${y}px) translateX(-50%) ${extra}`; };
const anima = (el, quadros, ms, ease = "ease-in-out") => el.animate(quadros, { duration: ms, easing: ease, fill: "forwards" }).finished;
const pos = (x, y = 0, extra = "") => ({ transform: `translate(${x}px, ${y}px) translateX(-50%) ${extra}` });

async function rodada() {
  estado = "mostrando"; palco.innerHTML = ""; potes = [];
  const [qtd, trocas, ms] = NIVEIS[S.nivel], m = medidas(qtd), cor = CORES[Math.random() * CORES.length | 0], alto = -m.larg * 1.25;
  document.body.style.setProperty("--larg", m.larg + "px");
  for (let i = 0; i < qtd; i++) {
    const el = document.createElement("button"); el.className = "pote"; el.innerHTML = poteSvg(cor); el.setAttribute("aria-label", "pote " + (i + 1));
    el.style.zIndex = 2; palco.append(el); const p = { el, slot: i, dentro: null }; potes.push(p); el.onclick = () => escolhe(p);
    coloca(el, m.x(i), alto); el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
  }
  // as surpresas ficam embaixo dos outros potes
  const nomes = Object.keys(SURPRESAS).sort(() => Math.random() - .5), novas = nomes.filter(s => !S.surpresas[s]);
  const certo = Math.random() * qtd | 0; let k = 0;
  potes.forEach((p, i) => {
    const el = document.createElement("div"); el.className = "coisa"; palco.append(el);
    if (i === certo) { el.innerHTML = bolaHtml(S.quem, m.larg * .62); el.classList.add("bola"); bola = el; p.dentro = "bola"; }
    else { const s = (Math.random() < .6 && novas[k]) || nomes[k]; k++; el.innerHTML = `<span style="font-size:${m.larg * .55}px">${SURPRESAS[s][0]}</span>`; p.dentro = s; el.style.visibility = "hidden"; }
    p.coisa = el; coloca(el, m.x(i));
  });
  await espera(250);
  // a bolinha cai quicando no lugar dela, se mostra, e o pote desce em cima
  sons.pop(); await anima(bola, [pos(m.x(certo), -m.larg * 1.6), pos(m.x(certo), 0, "scale(1.15,.85)"), pos(m.x(certo), -m.larg * .3), pos(m.x(certo))], 750, "ease-out");
  tom(500, 800, .1, 0, "sine"); tom(800, 1100, .1, .12, "sine");
  await anima(bola, [pos(m.x(certo)), pos(m.x(certo), 0, "rotate(-12deg)"), pos(m.x(certo), 0, "rotate(12deg)"), pos(m.x(certo))], 700);
  await espera(300); tom(500, 180, .3, 0, "sine", .12);
  await Promise.all(potes.map(p => anima(p.el, [pos(m.x(p.slot), alto), pos(m.x(p.slot), 0)], 650, "cubic-bezier(.5,0,.6,1.3)")));
  tom(150, 80, .12, 0, "sine", .3); bola.style.visibility = "hidden"; await espera(550);
  // trocas devagar: um pote passa por cima, o outro por baixo
  let ultima = -1;
  for (let t = 0; t < trocas; t++) {
    let a, b; do { a = Math.random() * qtd | 0; b = Math.random() * qtd | 0; } while (a === b || qtd > 2 && (a * 10 + b === ultima || b * 10 + a === ultima)); // com 2 potes só existe uma troca
    ultima = a * 10 + b; await troca(potes[a], potes[b], ms, m);
  }
  potes.forEach(p => { coloca(p.coisa, m.x(p.slot)); });
  estado = "escolha"; palco.classList.add("escolha"); Kit.mexeu = performance.now();
}
async function troca(p, q, ms, m) {
  const xa = m.x(p.slot), xb = m.x(q.slot), sobe = -m.larg * .35;
  chiado(700, ms / 1000 * .8, 0, .12); p.el.style.zIndex = 3; q.el.style.zIndex = 2;
  await Promise.all([
    anima(p.el, [pos(xa), { ...pos((xa + xb) / 2, sobe, "scale(1.06)"), offset: .5 }, pos(xb)], ms),
    anima(q.el, [pos(xb), { ...pos((xa + xb) / 2, -sobe * .25, "scale(.94)"), offset: .5 }, pos(xa)], ms),
  ]);
  [p.slot, q.slot] = [q.slot, p.slot]; await espera(140);
}
const levanta = (p, m) => { tom(300, 600, .15); return anima(p.el, [pos(m.x(p.slot)), pos(m.x(p.slot), -m.larg * 1.15, "rotate(-8deg)")], 450, "ease-out"); };
async function escolhe(p) {
  if (Kit.telaAberta()) return;
  if (estado !== "escolha") { if (estado === "mostrando") p.el.animate([{ translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], 220); return; }
  estado = "abrindo"; palco.classList.remove("escolha"); fimDica();
  const m = medidas(n()), certo = potes.find(x => x.dentro === "bola");
  p.coisa.style.visibility = "visible"; await levanta(p, m);
  if (p === certo) { await festa(m, true); acertos++; erros = 0; }
  else {
    await surpresa(p, m);
    // o pote certo pula duas vezes, "estou aqui!", e abre
    for (let k = 0; k < 2; k++) { tom(600, 900, .1, 0, "sine"); await anima(certo.el, [pos(m.x(certo.slot)), pos(m.x(certo.slot), -m.larg * .25), pos(m.x(certo.slot))], 380, "ease-out"); }
    certo.coisa.style.visibility = "visible"; await levanta(certo, m); await festa(m, false); erros++; acertos = 0;
  }
  // os outros potes também abrem, para ver todas as surpresas
  const resto = potes.filter(x => x !== p && x !== certo);
  for (const x of resto) { x.coisa.style.visibility = "visible"; levanta(x, m); await espera(160); }
  await espera(500); for (const x of resto) { await surpresa(x, m, true); }
  if (acertos >= 2 && S.nivel < NIVEIS.length - 1) { S.nivel++; acertos = 0; }
  if (erros >= 2 && S.nivel > 0) { S.nivel--; erros = 0; }
  salva(); await espera(900);
  await Promise.all(potes.map(x => anima(x.el, [{ opacity: 1 }, { opacity: 0 }], 300)));
  rodada();
}
async function surpresa(p, m, rapido) {
  const s = p.dentro; SURPRESAS[s][1]();
  const nova = !S.surpresas[s]; S.surpresas[s] = 1;
  await anima(p.coisa, [pos(m.x(p.slot)), pos(m.x(p.slot), -m.larg * .3, "scale(1.25) rotate(-10deg)"), pos(m.x(p.slot), 0, "rotate(8deg)"), pos(m.x(p.slot))], rapido ? 500 : 800, "ease-out");
  if (nova) { $("livro").animate([{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(-8deg)" }, { transform: "scale(1)" }], 600); }
}
async function festa(m, primeira) {
  const certo = potes.find(x => x.dentro === "bola"); S.achou++; contador();
  sons.festa(); if (primeira) sons.risada();
  const x = m.x(certo.slot);
  for (let k = 0; k < 14; k++) confete(x, palco.getBoundingClientRect().top + palco.clientHeight * .7);
  await anima(bola, [pos(x), pos(x, -m.larg * .7, "scale(1.15) rotate(-15deg)"), pos(x, 0, "scale(1.15,.85)"), pos(x, -m.larg * .3, "rotate(10deg)"), pos(x)], 1000, "ease-out");
  const novo = QUEM.findIndex(q => q.pede === S.achou); if (novo > 0) { await espera(200); sons.magia(); $("quem").animate([{ transform: "scale(1)" }, { transform: "scale(1.5) rotate(10deg)" }, { transform: "scale(1)" }], { duration: 700, iterations: 3 }); }
}
function confete(x, y) {
  const e = document.createElement("i"); e.className = "confete"; e.style.background = CORES[Math.random() * CORES.length | 0];
  e.style.left = palco.getBoundingClientRect().left + x + "px"; e.style.top = y + "px"; document.body.append(e);
  const a = Math.random() * Math.PI - Math.PI, v = 120 + Math.random() * 200;
  e.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v}px) rotate(300deg)`, offset: .5 }, { transform: `translate(${Math.cos(a) * v * 1.3}px, ${Math.sin(a) * v + 260}px) rotate(600deg)`, opacity: 0 }], { duration: 1400, easing: "ease-out" }).finished.then(() => e.remove());
}
const contador = () => { $("placar").innerHTML = `${bolaHtml(S.quem, 34)}<b>${S.achou}</b>`; };

// mãozinha: se ninguém escolhe, aponta um pote de cada vez (sem dizer qual é o certo)
let dicaI = 0;
function fimDica() { $("dedo").style.display = "none"; }
setInterval(() => {
  if (estado !== "escolha" || Kit.telaAberta() || performance.now() - Kit.mexeu < 5000) return fimDica();
  const p = potes[dicaI++ % n()], r = p.el.getBoundingClientRect(), d = $("dedo");
  d.style.display = "block"; d.style.left = r.left + r.width * .3 + "px"; d.style.top = r.top + r.height * .55 + "px";
}, 1500);
document.addEventListener("pointerdown", () => { Kit.mexeu = performance.now(); fimDica(); });

Kit.inicia({ ajuda: "Olhe a bolinha entrar no pote, acompanhe os potes trocando de lugar e toque onde ela está. Acertando, aparecem mais potes; errando, fica mais fácil." });
Kit.tela("bichos", `<div class="lista" id="lista"></div>`);
Kit.tela("galeria", `<div id="figuras"></div>`);
Kit.botao("📖", "Surpresas achadas", () => {
  $("figuras").innerHTML = Object.keys(SURPRESAS).map(s => `<button class="${S.surpresas[s] ? "" : "falta"}" data-s="${s}" aria-label="${S.surpresas[s] ? s : "ainda escondido"}">${SURPRESAS[s][0]}</button>`).join("");
  $("galeria").classList.add("show"); sons.abre();
}).id = "livro";
$("figuras").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.className) return Kit.naoPode(b); SURPRESAS[b.dataset.s][1](); b.animate([{ transform: "none" }, { transform: "scale(1.25) rotate(8deg)" }, { transform: "none" }], 300); };
const quem = Kit.botao("", "Trocar quem se esconde", () => {
  $("lista").innerHTML = QUEM.map((q, i) => `<button class="${liberado(i) ? "" : "preso"}" data-i="${i}" style="--fundo:${["#86dcff", "#ffdf52", "#ff9ecb", "#b6f07a", "#c9b3ff", "#ffc48a"][i]}">${bolaHtml(i, 80)}${liberado(i) ? "" : `<span class="falta">${bolaHtml(0, 16)} ${q.pede - S.achou}</span>`}</button>`).join("");
  $("bichos").classList.add("show"); sons.abre();
});
quem.id = "quem";
$("lista").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i;
  if (!liberado(i)) return Kit.naoPode(b);
  S.quem = i; salva(); Kit.fecha(); sons.pop(); desenhaQuem(); contador(); if (bola && estado !== "abrindo") bola.innerHTML = bolaHtml(i, medidas(n()).larg * .62);
};
const desenhaQuem = () => { quem.innerHTML = bolaHtml(S.quem, 38); };
desenhaQuem(); contador();
Kit.aoComecar = () => { if (estado === "parado") rodada(); };
addEventListener("resize", () => { if (estado !== "escolha") return; const m = medidas(n()); document.body.style.setProperty("--larg", m.larg + "px"); potes.forEach(p => { p.el.getAnimations().forEach(a => a.cancel()); coloca(p.el, m.x(p.slot)); coloca(p.coisa, m.x(p.slot)); }); });
