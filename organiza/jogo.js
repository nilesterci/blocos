"use strict";
// Organiza Tudo!: arrastar cada coisa para o seu lugar (ou tocar na coisa e depois no lugar). Encaixe com ímã, sem erro:
// lugar errado só devolve a peça. Terminou, festa e outra brincadeira.
const FORMA = {
  circulo: "M50 8 A42 42 0 1 1 49.9 8Z", quadrado: "M12 12 H88 V88 H12Z", triangulo: "M50 8 L93 88 H7Z",
  estrela: "M50 5 L62 37 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 37Z", coracao: "M50 90 C10 62 2 38 18 22 C32 8 46 16 50 28 C54 16 68 8 82 22 C98 38 90 62 50 90Z",
  losango: "M50 4 L94 50 L50 96 L6 50Z", lua: "M64 8 A44 44 0 1 0 92 70 A34 34 0 1 1 64 8Z",
};
const COR_FORMA = ["#ff2d2d", "#ffe500", "#1f9bff", "#22c24a", "#ff8a1f", "#a855ff", "#ff5ab4"];
const forma = (k, cor, buraco) => `<svg viewBox="0 0 100 100"><path d="${FORMA[k]}" fill="${buraco ? "rgba(22,10,46,.55)" : cor}" stroke="#160a2e" stroke-width="${buraco ? 4 : 6}" stroke-linejoin="round"/>${buraco ? "" : `<path d="${FORMA[k]}" fill="none" stroke="#fff" stroke-width="4" opacity=".35" transform="translate(50 50) scale(.75) translate(-50 -50)"/>`}</svg>`;
const emo = e => `<span class="e">${e}</span>`, sombra = e => `<span class="e sombra">${e}</span>`;
const mistura = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const pega = (a, n) => mistura(a).slice(0, n);
const BICHOS = [["🐶", "🦴"], ["🐰", "🥕"], ["🐵", "🍌"], ["🐭", "🧀"], ["🐻", "🍯"], ["🐝", "🌻"], ["🐮", "🥛"], ["🐱", "🧶"], ["🐔", "🥚"], ["🐼", "🎋"], ["🐟", "🫧"], ["🐿️", "🌰"]];
const FRUTAS = { "#ff2d2d": ["🍎", "🍓", "🍒", "🍅"], "#ffe500": ["🍌", "🍋", "🌽", "🧀"], "#22c24a": ["🥝", "🥦", "🥒", "🍐"], "#a855ff": ["🍇", "🍆", "🫐", "👾"], "#ff8a1f": ["🥕", "🍊", "🎃", "🏀"] };
const COISAS = ["🚗", "🚀", "✈️", "🚲", "🎸", "⚽", "🦒", "🐘", "🐢", "🍦", "🎈", "⏰", "🦋", "🌵", "☂️", "🦕", "🐙", "🏠", "🚁", "🦀"];
const BRINQUEDOS = ["🧸", "🚂", "🪀", "🎲", "🪁", "🛼", "🎺", "🥁", "⚽", "🚗", "🦆", "🪆", "🧩", "🎈"];
// cada brincadeira devolve { fundo, alvos: [{ html, cor, cabe }], pecas: [{ html, vai }] } (vai = índice do alvo)
const BRINCADEIRAS = {
  formas: () => { const k = pega(Object.keys(FORMA), 3 + (S.feitas > 4)), cores = pega(COR_FORMA, k.length);
    return { fundo: "#b8743a", madeira: true, alvos: k.map(f => ({ html: forma(f, 0, true), cabe: 1 })), pecas: k.map((f, i) => ({ html: forma(f, cores[i]), vai: i })) }; },
  bichos: () => { const b = pega(BICHOS, 3 + (S.feitas > 6));
    return { fundo: "#7ee03a", alvos: b.map(([, c]) => ({ html: emo(c), cor: "#fff", cabe: 1 })), pecas: b.map(([a], i) => ({ html: emo(a), vai: i })) }; },
  frutas: () => { const c = pega(Object.keys(FRUTAS), 2 + (S.feitas > 3)), p = [];
    c.forEach((cor, i) => pega(FRUTAS[cor], 2).forEach(f => p.push({ html: emo(f), vai: i })));
    return { fundo: "#ffb0dc", alvos: c.map(cor => ({ html: `<svg viewBox="0 0 100 70" class="cesta"><path d="M6 14 H94 L82 66 H18Z" fill="${cor}" stroke="#160a2e" stroke-width="6" stroke-linejoin="round"/><path d="M14 30 H86 M20 48 H80" stroke="#160a2e" stroke-width="4" opacity=".4"/></svg>`, cor, cabe: 2 })), pecas: mistura(p) }; },
  bolas: () => { const c = pega(COR_FORMA, 3), p = [];
    c.forEach((cor, i) => { for (let k = 0; k < 2; k++) p.push({ html: forma("circulo", cor), vai: i, bola: true }); });
    return { fundo: "#86dcff", alvos: c.map(cor => ({ html: `<svg viewBox="0 0 100 70" class="cesta"><ellipse cx="50" cy="16" rx="44" ry="12" fill="${cor}" stroke="#160a2e" stroke-width="6"/><path d="M6 16 V52 Q50 76 94 52 V16" fill="${cor}" stroke="#160a2e" stroke-width="6" stroke-linejoin="round"/><ellipse cx="50" cy="16" rx="36" ry="7" fill="rgba(22,10,46,.45)"/></svg>`, cor, cabe: 2 })), pecas: mistura(p) }; },
  sombras: () => { const c = pega(COISAS, 3 + (S.feitas > 5));
    return { fundo: "#ffdf52", alvos: c.map(e => ({ html: sombra(e), cor: "#fff", cabe: 1 })), pecas: mistura(c.map((e, i) => ({ html: emo(e), vai: i }))) }; },
  guardar: () => { const c = pega(BRINQUEDOS, 5);
    return { fundo: "#c9b3ff", alvos: [{ html: `<svg viewBox="0 0 100 70" class="cesta bau"><path d="M6 18 H94 V66 H6Z" fill="#ff8a1f" stroke="#160a2e" stroke-width="6" stroke-linejoin="round"/><path d="M6 36 H94" stroke="#160a2e" stroke-width="5"/><circle cx="50" cy="36" r="7" fill="#ffe500" stroke="#160a2e" stroke-width="4"/></svg>`, cabe: 5, bau: true }], pecas: c.map(e => ({ html: emo(e), vai: 0 })) }; },
};
const FIGURINHAS = ["🦄", "🐳", "🦁", "🌈", "🚒", "🦖", "🍩", "🎠", "🐬", "🌟", "🦜", "🚜", "🍉", "🐞", "🎪", "🦩", "🛸", "🐲", "🏰", "🎉", "🐨", "🍭", "🚂", "🌋"];
let S = { feitas: 0, figurinhas: 0 };
try { const x = JSON.parse(localStorage.organiza); if (x && x.feitas >= 0) S = { ...S, ...x }; } catch (_) {}
const salva = () => { localStorage.organiza = JSON.stringify(S); };

const mesa = $("mesa");
let cena = null, nomeCena = "", pecas = [], alvos = [], escolhida = null, ocupado = false;
const ret = el => el.getBoundingClientRect();
const centro = el => { const r = ret(el); return [r.left + r.width / 2, r.top + r.height / 2]; };
function nova(qual) {
  const nomes = Object.keys(BRINCADEIRAS).filter(n => n !== nomeCena); nomeCena = qual || nomes[Math.random() * nomes.length | 0];
  cena = BRINCADEIRAS[nomeCena](); mesa.innerHTML = ""; escolhida = null; ocupado = false;
  document.body.style.background = cena.fundo; document.body.classList.toggle("madeira", !!cena.madeira);
  const linha = document.createElement("div"); linha.className = "alvos"; mesa.append(linha);
  alvos = cena.alvos.map((a, i) => { const el = document.createElement("div"); el.className = "alvo" + (a.cabe > 1 ? " largo" : ""); el.innerHTML = a.html; if (a.cor) el.style.background = a.cor; el.dataset.i = i; linha.append(el); return { ...a, el, dentro: 0 }; });
  const fila = document.createElement("div"); fila.className = "pecas"; mesa.append(fila);
  pecas = cena.pecas.map(p => { const el = document.createElement("button"); el.className = "peca" + (p.bola ? " bola" : ""); el.innerHTML = p.html; fila.append(el); const o = { ...p, el, feito: false }; el.onpointerdown = e => agarra(e, o); return o; });
  document.body.style.setProperty("--qa", Math.max(alvos.length, 2)); document.body.style.setProperty("--qp", pecas.length > 4 ? Math.ceil(pecas.length / 2) : pecas.length); // mais de 4 peças: duas fileiras
  [...alvos.map(a => a.el), ...pecas.map(p => p.el)].forEach((el, k) => el.animate([{ transform: "scale(0)" }, { transform: "scale(1.12)" }, { transform: "none" }], { duration: 380, delay: k * 60, easing: "ease-out", fill: "backwards" }));
  Kit.mexeu = performance.now();
}

// ---------- dedo ----------
let arr = null;
function agarra(e, p) {
  if (p.feito || ocupado || Kit.telaAberta()) return;
  e.preventDefault(); Kit.mexeu = performance.now(); fimDica();
  arr = { id: e.pointerId, p, x0: e.clientX, y0: e.clientY, andou: false };
  tom(420, 640, .08); escolhe(p);
}
document.addEventListener("pointermove", e => {
  if (!arr || e.pointerId !== arr.id) return;
  const dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
  if (!arr.andou && Math.hypot(dx, dy) < 10) return;
  arr.andou = true; Kit.mexeu = performance.now();
  const el = arr.p.el; el.classList.add("voando"); el.style.translate = `${dx}px ${dy - 20}px`;
  const a = maisPerto(e.clientX, e.clientY - 20); alvos.forEach(x => x.el.classList.toggle("perto", x === a));
});
function solta(e) {
  if (!arr || e.pointerId !== arr.id) return;
  const { p, andou } = arr; arr = null; alvos.forEach(x => x.el.classList.remove("perto"));
  if (!andou) return; // foi só um toque: fica escolhida, esperando tocar no lugar
  const a = maisPerto(e.clientX, e.clientY - 20);
  if (a) leva(p, a); else volta(p);
}
document.addEventListener("pointerup", solta); document.addEventListener("pointercancel", solta);
// tocar no lugar com uma peça escolhida
mesa.addEventListener("click", e => { const a = e.target.closest(".alvo"); if (!a || !escolhida || ocupado) return; leva(escolhida, alvos[+a.dataset.i]); });
function escolhe(p) { escolhida = p; pecas.forEach(x => x.el.classList.toggle("sel", x === p)); }
// ímã generoso: o alvo mais perto do dedo, até 1 tamanho e meio de distância
function maisPerto(x, y) {
  let melhor = null, d0 = Infinity;
  for (const a of alvos) { const r = ret(a.el), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < Math.max(r.width, r.height) * 1.1 && d < d0) { d0 = d; melhor = a; } }
  return melhor;
}
function volta(p) {
  const el = p.el, de = el.style.translate || "0px 0px"; el.style.translate = ""; el.classList.remove("voando");
  el.animate([{ translate: de }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(.3,1.5,.6,1)" }); sons.volta();
}
async function leva(p, a) {
  if (p.vai !== alvos.indexOf(a) || a.dentro >= a.cabe) { // lugar errado: a peça volta pulando, sem bronca
    tom(330, 250, .15, 0, "sine", .1); a.el.animate([{ transform: "none" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], 300);
    escolhe(p); return volta(p);
  }
  ocupado = true; p.feito = true; escolhe(null);
  const el = p.el, r0 = ret(el), alvo = ret(a.el), k = a.dentro++;
  const cx = alvo.left + alvo.width * (a.cabe > 1 ? (k + 1) / (Math.min(a.cabe, 5) + 1) : .5), cy = alvo.top + alvo.height * (a.bau ? .35 : a.cabe > 1 ? .3 : .5);
  // a peça sai da fila e vai para o lugar, presa a ele
  const fantasma = el.cloneNode(true); fantasma.className = "peca fixa" + (p.bola ? " bola" : ""); fantasma.style.width = r0.width + "px"; fantasma.style.height = r0.height + "px";
  fantasma.style.left = r0.left + "px"; fantasma.style.top = r0.top + "px"; document.body.append(fantasma); el.style.visibility = "hidden"; el.style.translate = "";
  const escala = a.cabe > 1 ? .7 : Math.min(1, alvo.width / r0.width * .9);
  await fantasma.animate([{ transform: "none" }, { transform: `translate(${cx - r0.left - r0.width / 2}px, ${cy - r0.top - r0.height / 2}px) scale(${escala})` }], { duration: 260, easing: "ease-out", fill: "forwards" }).finished;
  a.el.append(fantasma); fantasma.getAnimations().forEach(x => x.cancel());
  Object.assign(fantasma.style, { left: (cx - alvo.left) / alvo.width * 100 + "%", top: (cy - alvo.top) / alvo.height * 100 + "%", width: r0.width * escala + "px", height: r0.height * escala + "px", position: "absolute", transform: "translate(-50%,-50%)" });
  const f = 600 + 120 * pecas.filter(x => x.feito).length; tom(f, f * 1.5, .12, 0, "sine", .16); tom(150, 80, .1, 0, "sine", .25);
  a.el.animate([{ transform: "none" }, { transform: "scale(1.1,.9)" }, { transform: "scale(.96,1.04)" }, { transform: "none" }], 380);
  brilho(cx, cy, 6);
  ocupado = false;
  if (pecas.every(x => x.feito)) terminou();
}
function brilho(x, y, qtd) {
  for (let k = 0; k < qtd; k++) {
    const e = document.createElement("i"); e.className = "brilho"; e.textContent = "✨"; e.style.left = x + "px"; e.style.top = y + "px"; document.body.append(e);
    const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 70;
    e.animate([{ transform: "translate(-50%,-50%) scale(.6)" }, { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v}px)) scale(1.2)`, opacity: 0 }], { duration: 700, easing: "ease-out" }).finished.then(() => e.remove());
  }
}
async function terminou() {
  ocupado = true; S.feitas++; await espera(300);
  sons.festa(); setTimeout(sons.risada, 700);
  if (cena.alvos[0].bau) alvos[0].el.classList.add("fechado");
  alvos.forEach((a, k) => a.el.animate([{ transform: "none" }, { transform: "translateY(-14%) rotate(-6deg)" }, { transform: "none" }, { transform: "translateY(-10%) rotate(6deg)" }, { transform: "none" }], { duration: 900, delay: k * 120 }));
  for (let k = 0; k < 24; k++) { const [x, y] = centro(mesa); setTimeout(() => brilho(x + (Math.random() - .5) * innerWidth * .8, y + (Math.random() - .5) * innerHeight * .5, 1), k * 40); }
  // figurinha nova para o álbum, até completar
  if (S.figurinhas < FIGURINHAS.length) {
    const f = document.createElement("div"); f.className = "figurinha"; f.textContent = FIGURINHAS[S.figurinhas]; document.body.append(f); S.figurinhas++;
    await f.animate([{ transform: "translate(-50%,-50%) scale(0) rotate(-30deg)" }, { transform: "translate(-50%,-50%) scale(1.2) rotate(8deg)", offset: .5 }, { transform: "translate(-50%,-50%) scale(1) rotate(0)", offset: .7 }, { transform: "translate(-50%,-50%) scale(1)", offset: .85 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1 }], { duration: 1800, easing: "ease-out" }).finished;
    const [lx, ly] = centro($("album")), r = ret(f);
    await f.animate([{ transform: "translate(-50%,-50%)" }, { transform: `translate(calc(-50% + ${lx - r.left - r.width / 2}px), calc(-50% + ${ly - r.top - r.height / 2}px)) scale(.2)` }], { duration: 600, easing: "ease-in", fill: "forwards" }).finished;
    f.remove(); sons.pop(); $("album").animate([{ transform: "none" }, { transform: "scale(1.4) rotate(-10deg)" }, { transform: "none" }], 450);
  } else await espera(1500);
  salva(); await espera(500);
  await mesa.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.9)" }], 300).finished; nova();
}

// ---------- mãozinha: mostra uma peça indo para o lugar certo ----------
let dica = null;
function fimDica() { if (dica) { dica.cancel(); dica = null; } $("dedo").style.display = "none"; }
setInterval(() => {
  if (dica || ocupado || arr || Kit.telaAberta() || performance.now() - Kit.mexeu < 5000) return;
  const p = pecas.find(x => !x.feito); if (!p) return;
  const [a, b] = centro(p.el), [x, y] = centro(alvos[p.vai].el), d = $("dedo"); d.style.display = "block"; d.style.left = d.style.top = "0";
  const q = (x, y, o) => ({ transform: `translate(${x}px, ${y}px)`, opacity: o });
  dica = d.animate([q(a, b, 0), { ...q(a, b, 1), offset: .2 }, { ...q(x, y, 1), offset: .8 }, q(x, y, 0)], { duration: 2200, easing: "ease-in-out" });
  dica.finished.then(fimDica, () => {});
}, 1000);

Kit.inicia({ ajuda: "Arraste cada coisa para o seu lugar, ou toque nela e depois no lugar. Cada brincadeira terminada ganha uma figurinha." });
Kit.tela("figuras", `<div class="grade" id="grade"></div>`);
Kit.botao("📖", "Álbum de figurinhas", () => {
  $("grade").innerHTML = FIGURINHAS.map((f, i) => `<button class="${i < S.figurinhas ? "" : "falta"}" aria-label="${i < S.figurinhas ? "figurinha" : "ainda não ganhou"}">${f}</button>`).join("");
  $("figuras").classList.add("show"); sons.abre();
}).id = "album";
$("grade").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.className) return Kit.naoPode(b); sons.magia(); b.animate([{ transform: "none" }, { transform: "scale(1.3) rotate(10deg)" }, { transform: "none" }], 400); };
nova();
