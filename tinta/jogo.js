"use strict";
// Tinta Maluca: pintar com o dedo, misturar tintas arrastando uma em cima da outra, carimbos e desenhos para colorir.
const BASE = { vermelho: "#ff2d2d", amarelo: "#ffe500", azul: "#1f6bff", branco: "#ffffff" };
const MISTURAS = { // par (em ordem alfabética) -> cor nova
  "amarelo+vermelho": ["laranja", "#ff8a1f"], "amarelo+azul": ["verde", "#22c24a"], "azul+vermelho": ["roxo", "#8a2be2"],
  "branco+vermelho": ["rosa", "#ff8fc8"], "azul+branco": ["celeste", "#8fd0ff"], "amarelo+branco": ["creme", "#fff3a0"],
  "branco+verde": ["menta", "#9ff0b0"], "branco+roxo": ["lilás", "#d3a8ff"], "azul+laranja": ["marrom", "#8a5a2b"],
  "branco+laranja": ["pêssego", "#ffc49a"], "verde+vermelho": ["marrom", "#8a5a2b"], "roxo+amarelo": ["marrom", "#8a5a2b"],
  "branco+marrom": ["bege", "#d9b48a"], "azul+verde": ["turquesa", "#13c8c0"], "rosa+roxo": ["magenta", "#e0249a"],
};
const chave = (a, b) => [a, b].sort().join("+");
const FORMAS = { // carimbos, desenhados num quadrado de -1 a 1
  estrela: c => { for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? .45 : 1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); },
  coracao: c => { c.moveTo(0, .9); c.bezierCurveTo(-1.3, 0, -.7, -1.1, 0, -.4); c.bezierCurveTo(.7, -1.1, 1.3, 0, 0, .9); },
  flor: c => { for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4; c.moveTo(Math.cos(a) * .5 + .42, Math.sin(a) * .5); c.arc(Math.cos(a) * .5, Math.sin(a) * .5, .42, 0, 7); } },
  pata: c => { c.ellipse(0, .35, .55, .45, 0, 0, 7); for (const [x, y] of [[-.62, -.25], [-.22, -.62], [.22, -.62], [.62, -.25]]) { c.moveTo(x + .22, y); c.arc(x, y, .22, 0, 7); } },
  bolinha: c => { c.arc(0, 0, .85, 0, 7); },
  peixe: c => { c.ellipse(-.15, 0, .7, .45, 0, 0, 7); c.moveTo(.45, 0); c.lineTo(1, -.5); c.lineTo(1, .5); c.closePath(); },
};
const CONTORNOS = { // desenhos para colorir, num quadrado de 400
  peixe: "M60 200 C110 100 260 100 300 200 C260 300 110 300 60 200Z M300 200 L370 130 L360 200 L370 270Z M120 170 A14 14 0 1 0 121 170 M170 140 Q190 200 170 260 M210 135 Q230 200 210 265",
  borboleta: "M200 120 C190 160 190 260 200 300 C210 260 210 160 200 120Z M195 170 C130 60 40 90 60 160 C70 210 150 210 195 200Z M205 170 C270 60 360 90 340 160 C330 210 250 210 205 200Z M195 215 C120 220 80 300 140 320 C180 330 195 270 195 240Z M205 215 C280 220 320 300 260 320 C220 330 205 270 205 240Z M195 125 Q170 80 150 70 M205 125 Q230 80 250 70",
  casa: "M80 200 L200 90 L320 200Z M100 200 H300 V340 H100Z M170 340 V260 H230 V340 M120 220 H160 V255 H120Z M240 220 H280 V255 H240Z M255 135 V90 H285 V165",
  carro: "M50 270 V220 Q60 200 100 195 L140 140 H270 L310 195 Q350 200 355 230 V270Z M150 155 L120 195 H200 V155Z M215 155 V195 H290 L265 155Z M120 270 A35 35 0 1 0 121 270 M290 270 A35 35 0 1 0 291 270",
  sorvete: "M130 200 L200 370 L270 200Z M130 200 C100 200 100 150 140 145 C130 90 190 70 200 110 C210 70 270 90 260 145 C300 150 300 200 270 200Z M160 230 L235 300 M240 230 L165 300 M200 60 A16 16 0 1 0 201 60",
  monstro: "M200 70 C300 70 340 160 340 250 C340 340 290 360 200 360 C110 360 60 340 60 250 C60 160 100 70 200 70Z M95 110 L80 50 L135 85 M305 110 L320 50 L265 85 M150 170 A30 30 0 1 0 151 170 M250 170 A30 30 0 1 0 251 170 M130 250 Q200 320 270 250Z",
  foguete: "M200 40 C250 90 260 180 250 280 H150 C140 180 150 90 200 40Z M150 220 L100 300 L150 280 M250 220 L300 300 L250 280 M200 150 A26 26 0 1 0 201 150 M165 280 L180 350 L200 310 L220 350 L235 280",
  dino: "M80 300 C70 230 110 190 170 190 C200 120 230 70 290 80 C330 90 330 130 300 140 L260 150 C250 190 250 230 270 260 C290 300 300 330 330 340 C280 350 240 330 220 310 H200 V350 H170 V310 H140 V350 H110 V310 C90 310 80 300 80 300Z M295 105 A7 7 0 1 0 296 105",
};
let S = { cores: [], desenhos: [], contornos: {} };
try { const x = JSON.parse(localStorage.tinta); if (x && Array.isArray(x.cores)) S = { ...S, ...x }; } catch (_) {}
const salva = () => { try { localStorage.tinta = JSON.stringify(S); } catch (_) { S.desenhos.shift(); try { localStorage.tinta = JSON.stringify(S); } catch (__) {} } };
const corDe = nome => BASE[nome] || Object.values(MISTURAS).find(m => m[0] === nome)[1];

// ---------- folha ----------
const folha = $("folha"), g = folha.getContext("2d"), linhas = $("linhas"), gl = linhas.getContext("2d");
let dpr = 1, contorno = null, rabiscou = false;
function mede() {
  const r = folha.getBoundingClientRect(), velha = document.createElement("canvas");
  velha.width = folha.width; velha.height = folha.height; velha.getContext("2d").drawImage(folha, 0, 0);
  dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [folha, linhas]) { c.width = r.width * dpr; c.height = r.height * dpr; }
  g.fillStyle = "#fff"; g.fillRect(0, 0, folha.width, folha.height); if (velha.width) g.drawImage(velha, 0, 0, folha.width, folha.height);
  desenhaContorno();
}
function desenhaContorno() {
  gl.clearRect(0, 0, linhas.width, linhas.height); if (!contorno) return;
  const t = Math.min(linhas.width, linhas.height) * .92, x = (linhas.width - t) / 2, y = (linhas.height - t) / 2;
  gl.save(); gl.translate(x, y); gl.scale(t / 400, t / 400); gl.lineWidth = 9; gl.lineJoin = gl.lineCap = "round"; gl.strokeStyle = "#160a2e"; gl.stroke(new Path2D(CONTORNOS[contorno])); gl.restore();
}

// ---------- pincéis ----------
const FERRAMENTAS = ["pincel", "arco", "brilho", "carimbo"];
let ferramenta = "pincel", cor = "vermelho", forma = 0, matiz = 0;
const tracos = new Map(); // um traço por dedo: dá para pintar com dois dedos
let ultimoSom = 0;
function ponto(e) { const r = folha.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; }
const grossura = () => Math.max(18, Math.min(innerWidth, innerHeight) * .055) * dpr;
function carimba(x, y) {
  const nome = Object.keys(FORMAS)[forma], t = grossura() * 1.5;
  g.save(); g.translate(x, y); g.rotate((Math.random() - .5) * .5); g.scale(t, t); g.beginPath(); FORMAS[nome](g);
  g.fillStyle = corDe(cor); g.fill(); g.lineWidth = 5 / t * dpr; g.strokeStyle = "#160a2e"; g.stroke(); g.restore();
  tom(500 + Math.random() * 300, 900, .07, 0, "sine", .12);
}
function estrelinhas(x, y) {
  for (let k = 0; k < 2; k++) {
    const t = grossura() * (.25 + Math.random() * .35), px = x + (Math.random() - .5) * grossura() * 2.5, py = y + (Math.random() - .5) * grossura() * 2.5;
    g.save(); g.translate(px, py); g.rotate(Math.random() * 3); g.scale(t, t); g.beginPath(); FORMAS.estrela(g);
    g.fillStyle = ["#ffe500", "#fff", "#ff8fc8", "#8fd0ff"][Math.random() * 4 | 0]; g.fill(); g.lineWidth = 3 / t * dpr; g.strokeStyle = "#160a2e"; g.stroke(); g.restore();
  }
}
function risca(t, x, y) {
  const d = Math.hypot(x - t.x, y - t.y);
  if (ferramenta === "carimbo") { if (d > grossura() * 2.4) { carimba(x, y); t.x = x; t.y = y; } return; }
  if (d < 1) return;
  g.lineCap = g.lineJoin = "round"; g.lineWidth = grossura();
  if (ferramenta === "arco") { matiz = (matiz + d / dpr * .6) % 360; g.strokeStyle = `hsl(${matiz} 95% 55%)`; } else g.strokeStyle = corDe(cor);
  g.beginPath(); g.moveTo(t.x, t.y); g.quadraticCurveTo(t.x, t.y, (t.x + x) / 2, (t.y + y) / 2); g.lineTo(x, y); g.stroke();
  if (ferramenta === "brilho" && Math.random() < d / dpr / 40) estrelinhas(x, y);
  t.x = x; t.y = y; t.andou += d;
  if (t.andou - ultimoSom > 70 * dpr) { ultimoSom = t.andou; chiado(ferramenta === "brilho" ? 3000 : 1400 + Math.random() * 600, .1, 0, .12); if (ferramenta === "brilho") tom(1600 + Math.random() * 900, 2200, .06, 0, "sine", .05); }
}
folha.addEventListener("pointerdown", e => {
  if (Kit.telaAberta()) return; Kit.mexeu = performance.now(); $("dedo").style.display = "none";
  const [x, y] = ponto(e); const t = { x, y, andou: 0 }; tracos.set(e.pointerId, t); ultimoSom = 0; rabiscou = true;
  if (ferramenta === "carimbo") carimba(x, y);
  else { g.fillStyle = ferramenta === "arco" ? `hsl(${matiz} 95% 55%)` : corDe(cor); g.beginPath(); g.arc(x, y, grossura() / 2, 0, 7); g.fill(); if (ferramenta === "brilho") estrelinhas(x, y); }
});
folha.addEventListener("pointermove", e => { const t = tracos.get(e.pointerId); if (!t) return; for (const ev of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) risca(t, ...ponto(ev)); Kit.mexeu = performance.now(); });
for (const n of ["pointerup", "pointercancel", "pointerleave"]) folha.addEventListener(n, e => tracos.delete(e.pointerId));

// ---------- potes de tinta: tocar escolhe (e a tinta pula), arrastar em cima de outra mistura ----------
const potes = () => ["vermelho", "amarelo", "azul", "branco", ...S.cores];
function desenhaPotes() {
  $("tintas").innerHTML = potes().map(n => `<button class="tinta${n === cor ? " sel" : ""}" data-c="${n}" style="--c:${corDe(n)}" aria-label="tinta ${n}"><i></i></button>`).join("");
  // muitas cores: duas fileiras, para caber tudo sem precisar rolar
  const deitado = innerHeight <= 500, pote = deitado ? Math.min(innerWidth * .1, innerHeight * .15, 70) : Math.min(innerWidth * .15, innerHeight * .11, 86);
  const n = potes().length, gap = 10, cabe = Math.max(1, Math.floor((innerWidth - 28 + gap) / ((deitado ? 44 : 50) + gap)));
  const linhas = Math.min(deitado ? 2 : 3, Math.ceil(n / cabe)), porLinha = Math.ceil(n / linhas);
  const lado = Math.min(pote, (innerWidth - 28 - gap * (porLinha - 1)) / porLinha);
  $("tintas").style.setProperty("--pw", lado + "px"); $("tintas").style.maxWidth = porLinha * (lado + gap) + 28 + "px";
  document.body.style.setProperty("--bandeja", $("tintas").offsetHeight + 12 + "px"); requestAnimationFrame(mede);
}
let arrasta = null;
$("tintas").addEventListener("pointerdown", e => {
  const b = e.target.closest(".tinta"); if (!b) return; Kit.mexeu = performance.now();
  arrasta = { id: e.pointerId, nome: b.dataset.c, b, x: e.clientX, y: e.clientY, andou: false };
});
document.addEventListener("pointermove", e => {
  if (!arrasta || e.pointerId !== arrasta.id) return;
  if (!arrasta.andou && Math.hypot(e.clientX - arrasta.x, e.clientY - arrasta.y) < 12) return;
  const m = $("mancha");
  if (!arrasta.andou) { arrasta.andou = true; m.style.background = corDe(arrasta.nome); m.style.display = "block"; tom(420, 640, .08); }
  m.style.transform = `translate(${e.clientX}px, ${e.clientY - 30}px) translate(-50%, -50%)`;
  document.querySelectorAll(".tinta").forEach(t => t.classList.toggle("alvo", t !== arrasta.b && dentro(t, e.clientX, e.clientY - 30)));
});
const dentro = (el, x, y) => { const r = el.getBoundingClientRect(), f = r.width * .25; return x > r.left - f && x < r.right + f && y > r.top - f * 2 && y < r.bottom + f; };
document.addEventListener("pointerup", e => {
  if (!arrasta || e.pointerId !== arrasta.id) return;
  const a = arrasta; arrasta = null; $("mancha").style.display = "none";
  document.querySelectorAll(".tinta.alvo").forEach(t => t.classList.remove("alvo"));
  if (!a.andou) return escolhe(a.nome, a.b);
  const alvo = [...document.querySelectorAll(".tinta")].find(t => t !== a.b && dentro(t, e.clientX, e.clientY - 30));
  if (alvo) mistura(a.nome, alvo.dataset.c, alvo); else sons.volta();
});
function escolhe(nome, b) {
  cor = nome; if (ferramenta === "arco") ferramenta = "pincel"; desenhaPotes(); desenhaFerramentas(); sons.pop();
  const n = document.querySelector(`.tinta[data-c="${nome}"]`); n.animate([{ transform: "none" }, { transform: "translateY(-18%) scale(1.15,.9)" }, { transform: "scale(.95,1.05)" }, { transform: "none" }], 450);
  respingos(n, corDe(nome), 6);
}
async function mistura(a, b, alvo) {
  const m = MISTURAS[chave(a, b)];
  if (!m) { tom(300, 200, .2, 0, "sine"); alvo.animate([{ transform: "none" }, { transform: "rotate(-12deg)" }, { transform: "rotate(12deg)" }, { transform: "none" }], 400); respingos(alvo, corDe(a), 5); return; }
  const [nome, hex] = m, nova = !potes().includes(nome);
  tom(200, 500, .3, 0, "sine", .2); chiado(600, .4, 0, .3); respingos(alvo, hex, 14);
  alvo.querySelector("i").animate([{ background: corDe(b) }, { background: corDe(a), offset: .3 }, { background: hex }], 700);
  await alvo.animate([{ transform: "none" }, { transform: "scale(1.3) rotate(20deg)" }, { transform: "scale(.9) rotate(-10deg)" }, { transform: "none" }], 700).finished;
  if (nova) { S.cores.push(nome); salva(); sons.magia(); }
  cor = nome; if (ferramenta === "arco") ferramenta = "pincel"; desenhaPotes(); desenhaFerramentas();
  const n = document.querySelector(`.tinta[data-c="${nome}"]`);
  if (nova) { n.animate([{ transform: "scale(0)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], 600); n.scrollIntoView({ inline: "nearest", block: "nearest" }); }
}
function respingos(el, c, qtd) {
  const r = el.getBoundingClientRect();
  for (let k = 0; k < qtd; k++) {
    const p = document.createElement("i"); p.className = "pingo"; p.style.background = c; p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top + r.height / 2 + "px"; document.body.append(p);
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 70;
    p.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v - 30}px)) scale(.4)`, opacity: 0 }], { duration: 600, easing: "ease-out" }).finished.then(() => p.remove());
  }
}

// ---------- ferramentas ----------
const ICONES = { pincel: "🖌️", arco: "🌈", brilho: "✨" };
function desenhaFerramentas() {
  $("ferramentas").innerHTML = FERRAMENTAS.map(f => {
    let dentro = ICONES[f];
    if (f === "carimbo") { const c = document.createElement("canvas"); c.width = c.height = 80; const x = c.getContext("2d"); x.translate(40, 40); x.scale(30, 30); x.beginPath(); FORMAS[Object.keys(FORMAS)[forma]](x); x.fillStyle = corDe(cor); x.fill(); x.lineWidth = .14; x.stroke(); dentro = `<img src="${c.toDataURL()}" alt="">`; }
    return `<button class="ferr${f === ferramenta ? " sel" : ""}" data-f="${f}" data-i="${f === "carimbo" ? "" : dentro}" aria-label="${f}">${f === "carimbo" ? dentro : ""}</button>`;
  }).join("");
}
$("ferramentas").onclick = e => {
  const b = e.target.closest(".ferr"); if (!b) return;
  if (b.dataset.f === "carimbo" && ferramenta === "carimbo") forma = (forma + 1) % Object.keys(FORMAS).length; // tocar de novo troca o carimbo
  ferramenta = b.dataset.f; desenhaFerramentas(); sons.pop();
  document.querySelector(`.ferr[data-f="${ferramenta}"]`).animate([{ transform: "none" }, { transform: "scale(1.2) rotate(-8deg)" }, { transform: "none" }], 300);
};

// ---------- folha nova, desenhos guardados e desenhos para colorir ----------
function guardaDesenho() {
  if (!rabiscou) return;
  const c = document.createElement("canvas"), t = 220 / Math.max(folha.width, folha.height); c.width = folha.width * t; c.height = folha.height * t;
  const x = c.getContext("2d"); x.drawImage(folha, 0, 0, c.width, c.height); x.drawImage(linhas, 0, 0, c.width, c.height);
  S.desenhos.push(c.toDataURL("image/jpeg", .7)); if (S.desenhos.length > 12) S.desenhos.shift(); salva(); rabiscou = false;
}
async function folhaNova(novoContorno) {
  guardaDesenho(); tom(900, 300, .4, 0, "sine", .12); chiado(2000, .35, 0, .2);
  await $("papel").animate([{ transform: "none" }, { transform: "translateX(-120%) rotate(-12deg)" }], { duration: 450, easing: "ease-in" }).finished;
  g.fillStyle = "#fff"; g.fillRect(0, 0, folha.width, folha.height); contorno = novoContorno; desenhaContorno();
  if (contorno) { S.contornos[contorno] = 1; salva(); }
  await $("papel").animate([{ transform: "translateX(120%) rotate(12deg)" }, { transform: "none" }], { duration: 450, easing: "ease-out" }).finished;
}
Kit.inicia({ ajuda: "Escolha uma tinta e pinte com o dedo. Arraste uma tinta para cima de outra para misturar e descobrir cores novas. Tocar de novo no carimbo troca o desenho dele." });
Kit.tela("modelos", `<div class="grade" id="grade"></div>`);
Kit.tela("guardados", `<div class="grade" id="quadros"></div>`);
Kit.botao("🖼️", "Meus desenhos", () => {
  $("quadros").innerHTML = S.desenhos.length ? S.desenhos.slice().reverse().map(d => `<img src="${d}" alt="desenho guardado">`).join("") : `<p>🎨</p>`;
  $("guardados").classList.add("show"); sons.abre();
});
Kit.botao("📄", "Folha nova ou desenho para colorir", () => {
  const svg = k => `<svg viewBox="0 0 400 400"><path d="${CONTORNOS[k]}" fill="none" stroke="#160a2e" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  $("grade").innerHTML = `<button data-k="" aria-label="folha em branco"></button>` + Object.keys(CONTORNOS).map(k => `<button data-k="${k}" aria-label="${k}">${svg(k)}</button>`).join("");
  $("modelos").classList.add("show"); sons.abre();
});
$("grade").onclick = e => { const b = e.target.closest("button"); if (!b) return; Kit.fecha(); folhaNova(b.dataset.k || null); };
addEventListener("pagehide", guardaDesenho);
addEventListener("resize", () => { desenhaPotes(); mede(); });
desenhaPotes(); desenhaFerramentas(); mede();
// mãozinha: mostra que é para passar o dedo na folha
setInterval(() => {
  const d = $("dedo"); if (Kit.telaAberta() || performance.now() - Kit.mexeu < (rabiscou ? 20000 : 3000)) return void (d.style.display = "none");
  d.style.display = "block";
}, 1000);
