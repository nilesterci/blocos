"use strict";
const $ = id => document.getElementById(id), monstro = () => document.querySelector("#palco .monstro"), $m = q => monstro().querySelector(q);
const espera = ms => new Promise(r => setTimeout(r, ms));

// ---------- o que já foi descoberto (só neste aparelho) ----------
let S = { quem: 0, comidas: {}, surpresas: {}, vistos: 1 };
try { const x = JSON.parse(localStorage.monstrinho); if (x && x.comidas && x.surpresas && MONSTROS[x.quem]) S = x; } catch (_) {}
S.brinquedos ||= {}; S.veste ||= {}; // quem já jogava antes dos brinquedos continua de onde parou
const salva = () => { localStorage.monstrinho = JSON.stringify(S); };
const achadas = () => Object.keys(S.comidas).length + Object.keys(S.brinquedos).length, liberado = i => achadas() >= MONSTROS[i].pede;

// ---------- som: feito na hora, sem arquivo, e só depois do primeiro toque ----------
let audio, ligado = localStorage.sound !== "off";
if (navigator.audioSession) navigator.audioSession.type = "playback";
// iPhone antigo não tem audioSession: um áudio vazio tocando em volta faz o som sair mesmo com a chavinha no silencioso
let mudo = null;
if (/Apple/.test(navigator.vendor) && navigator.maxTouchPoints > 0) {
  const n = 8000, w = new DataView(new ArrayBuffer(44 + n)), txt = (p, s) => [...s].forEach((c, i) => w.setUint8(p + i, c.charCodeAt(0)));
  txt(0, "RIFF"); w.setUint32(4, 36 + n, true); txt(8, "WAVEfmt "); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true);
  w.setUint32(24, n, true); w.setUint32(28, n, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); txt(36, "data"); w.setUint32(40, n, true);
  for (let i = 44; i < 44 + n; i++) w.setUint8(i, 128);
  mudo = new Audio(URL.createObjectURL(new Blob([w.buffer], { type: "audio/wav" }))); mudo.loop = true;
}
let saida; // volume geral, com um limitador para não estourar quando vários sons se juntam
function acorda() {
  if (!audio) try {
    audio = new (window.AudioContext || window.webkitAudioContext)(); saida = audio.createGain(); saida.gain.value = 2.6;
    saida.connect(audio.createDynamicsCompressor()).connect(audio.destination);
  } catch (_) {}
  if (audio && audio.state !== "running") audio.resume().catch(() => {});
  if (mudo && ligado && mudo.paused) mudo.play().catch(() => {});
}
function tom(de, ate, d, quando = 0, tipo = "triangle", v = .15) {
  if (!ligado || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + quando;
  o.type = tipo; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + d);
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + d + .05);
  o.connect(g).connect(saida); o.start(t); o.stop(t + d + .08);
}
function chiado(f, d, quando = 0, v = .16) {
  if (!ligado || !audio) return;
  const b = audio.createBuffer(1, audio.sampleRate * d | 0, audio.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length);
  const s = audio.createBufferSource(), q = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = b; q.type = "bandpass"; q.frequency.value = f; g.gain.value = v;
  s.connect(q).connect(g).connect(saida); s.start(audio.currentTime + quando);
}
const som = {
  pega: () => tom(420, 640, .08), volta: () => tom(420, 300, .12), abre: () => tom(300, 520, .12), pop: () => tom(300, 900, .09),
  mastiga: () => { chiado(900, .12, 0, .5); tom(170, 120, .07, 0, "triangle", .12); }, engole: () => tom(420, 130, .2),
  pulo: () => tom(280, 620, .16), tombo: () => tom(140, 60, .22, 0, "sine", .3), mola: () => [0, .12, .24].forEach((q, i) => tom(240 + i * 90, 480 + i * 90, .1, q)),
  magia: () => [784, 988, 1175, 1568].forEach((f, i) => tom(f, f, .16, i * .09, "sine", .12)),
  risada: () => [0, .13, .26, .39].forEach((q, i) => tom(560 - i * 25, 420 - i * 20, .08, q)),
  escorrega: () => tom(900, 220, .55, 0, "sine"), fogo: () => { chiado(420, 1.2, 0, .5); tom(120, 260, .9, 0, "triangle", .1); }, sopro: () => chiado(1400, .45, 0, .2),
  azedo: () => { tom(500, 900, .4, 0, "triangle", .1); tom(900, 480, .5, .42, "triangle", .1); }, cospe: () => tom(700, 240, .07),
  gelo: () => [1400, 1700, 2100].forEach((f, i) => tom(f, f * 1.05, .25, i * .1, "sine", .07)), quebra: () => { chiado(2600, .25, 0, .4); tom(900, 1500, .15, .05, "sine", .1); },
  sacode: () => [0, .12, .24, .36].forEach(q => chiado(1800, .08, q, .25)), cresce: () => tom(160, 520, .95), encolhe: () => tom(520, 180, .35),
  enche: () => tom(200, 700, .85, 0, "sine"), murcha: () => { chiado(700, .7, 0, .25); tom(700, 160, .7, 0, "triangle", .08); },
  ratinho: () => [0, .16, .5, .66].forEach(q => tom(1500, 1900, .07, q, "sine", .08)), arroto: () => { tom(150, 85, .42, 0, "sawtooth", .13); tom(110, 70, .4, .03, "square", .05); },
  motor: () => { chiado(300, 1.6, 0, .5); tom(90, 400, 1.5, 0, "sawtooth", .06); }, vrum: () => { tom(90, 260, .9, 0, "sawtooth", .09); tom(260, 120, .8, .95, "sawtooth", .07); }, buzina: () => [0, .2].forEach(q => tom(440, 440, .12, q, "square", .06)),
  desce: () => tom(900, 260, 1.9, 0, "sine", .1), estoura: () => { chiado(1600, .12, 0, .7); tom(500, 90, .1); }, esfrega: () => [0, .2, .4, .6, .8, 1, 1.2, 1.4].forEach((q, i) => chiado(i % 2 ? 2600 : 1900, .14, q, .25)),
  fanfarra: () => [392, 392, 523, 659, 523, 659, 784].forEach((f, i) => tom(f, f, i === 6 ? .4 : .13, i * .2, "sawtooth", .07)), tambor: forte => { tom(forte ? 260 : 170, 60, .16, 0, "sine", .35); chiado(forte ? 3000 : 900, .1, 0, .25); },
  parabens: () => [[392, 0], [392, .18], [440, .3], [392, .6], [523, .9], [494, 1.2], [392, 1.7], [587, 1.85], [523, 2.1]].forEach(([f, q]) => tom(f, f, .2, q, "triangle", .14)),
  piu: () => [0, .14].forEach(q => tom(1700, 2500, .07, q, "sine", .1)), pum: () => { tom(130, 62, .55, 0, "sawtooth", .16); tom(95, 50, .5, .04, "square", .06); }, tontura: () => [0, .4, .8, 1.2].forEach(q => tom(600, 900, .3, q, "sine", .07)),
  choro: () => [0, .45, .9].forEach(q => tom(760, 480, .38, q, "triangle", .1)), fininho: () => [0, .12, .24, .6, .72].forEach(q => tom(1300, 1000, .07, q, "triangle", .09)), chupa: () => { chiado(1300, 1.4, 0, .3); tom(220, 900, 1.4, 0, "sine", .07); },
  abelha: () => { for (let q = 0; q < 2.4; q += .3) tom(230, 260, .24, q, "sawtooth", .035); }, soluco: () => tom(330, 900, .09, 0, "triangle", .16),
  ronco: () => tom(110, 150, .6, 0, "sine", .1), gota: () => tom(900, 1300, .05, 0, "sine", .08),
};
const desenhaSom = () => { $("som").textContent = ligado ? "🔊" : "🔇"; $("som").setAttribute("aria-label", ligado ? "Desligar o som" : "Ligar o som"); };

// ---------- monstrinho: cara, olhos e corpo ----------
// boca: largura (em relação à dele), curva do lábio de cima e do de baixo
const CARAS = { feliz: [1, 36, 44], reta: [.55, 2, 10], aberta: [.95, -34, 190], mastiga1: [.62, 4, 14], mastiga2: [.62, -8, 78], o: [.42, -62, 84], riso: [1, 14, 150], careta: [.72, -52, -36], fogo: [.6, -50, 110], dentes: [.95, -20, 70] };
const PARTES = ["fogo", "gelo", "migalhas", "bigode", "coelho", "macarrao", "chiclete", "espuma", "carro", "foguete", "balao", "sombrinha"];
let bocaJa = [...CARAS.feliz], bocaVai = CARAS.feliz, olhar = [0, 0], olharVai = null, piscaEm = 2500, congelado = false, animCorpo = null;
const M = () => MONSTROS[S.quem], boca = () => M().boca;
const cara = n => { bocaVai = CARAS[n]; };
const olhos = n => { monstro().dataset.olho = n; };
const mostra = (n, sim) => $m("." + n).classList.toggle("show", sim);
const pele = c => monstro().style.setProperty("--cor", c || M().cor);
const bracos = cima => monstro().classList.toggle("bracos", cima);
const sombra = sim => { $m(".sombra").style.opacity = sim ? 1 : 0; };
const vesteRoupa = () => { for (const c of Object.keys(BRINQUEDOS)) { const l = BRINQUEDOS[c].veste; if (l) mostra(c, S.veste[l] === c); } };
const parado = sim => { congelado = sim; };
const olhaPara = (x, y) => { olharVai = x === null ? null : [x, y]; };
function corpo(quadros, ms, vezes = 1, fica = "none") {
  if (animCorpo) animCorpo.cancel();
  animCorpo = $m(".corpo").animate(quadros.map(q => ({ transform: "none", ...q })), { duration: ms, iterations: vezes, fill: fica, easing: "ease-in-out" });
  return animCorpo.finished.catch(() => {});
}
const treme = (ms, forca) => corpo([{}, { transform: `translateX(${-forca}%)` }, { transform: `translateX(${forca}%)` }, {}], 110, Math.round(ms / 110));
function normal() {
  cara("feliz"); olhos("normal"); pele(null); bracos(false); sombra(true); parado(false); olhaPara(null); PARTES.forEach(n => mostra(n, false));
  if (animCorpo) animCorpo.cancel(); animCorpo = null;
}
// Figurinhas que saem voando. x e y no desenho de 400x400; raio = para todo lado, dx/dy = numa direção; cai = peso no fim.
// reto = sem sorte nem sumir no fim; sobe = altura do arco; pula = quantos pulinhos no caminho.
const FORMAS = { semente: "#2a1500", migalha: "#c9812f", gelinho: "#c9f5ff", bolha: "rgba(255,255,255,.55)", gota: "#2f9bff", goma: "#ff8fd0", puff: "#b6e05a" };
function solta(o, n, { x, y, dx = 0, dy = 0, raio = 0, cai = 0, ms = 1000, tam = 40, gira = 0, reto = false, sobe = 0, pula = 0, vezes = 1 }) {
  const palco = $("palco"), u = palco.clientWidth / 400;
  return Promise.all(Array.from({ length: n }, (_, i) => {
    const e = document.createElement("i"), a = (i + Math.random() * .6) / n * Math.PI * 2, r = raio * (.75 + Math.random() * .35), sorte = reto ? 0 : Math.random() - .5;
    const fx = (raio ? Math.cos(a) * r : dx + sorte * 70) * u, fy = (raio ? Math.sin(a) * r : dy + sorte * 50) * u, meio = reto ? .55 : .7;
    e.className = "fx";
    if (FORMAS[o]) { e.classList.add("forma", o); e.style.background = FORMAS[o]; } else e.textContent = o;
    Object.assign(e.style, { left: x / 4 + "%", top: y / 4 + "%", fontSize: tam * u + "px" }); palco.append(e);
    const vai = (k, yy, s, g) => `translate(calc(-50% + ${fx * k}px), calc(-50% + ${yy}px)) scale(${s}) rotate(${g}deg)`;
    const arco = Array.from({ length: 25 }, (_, k) => { const q = k / 24; return { transform: vai(q, fy * q - u * (sobe ? sobe * 4 * q * (1 - q) : 24 * Math.abs(Math.sin(q * Math.PI * pula))), 1, gira * q) }; });
    const an = sobe || pula ? e.animate(arco, ms) : e.animate([{ transform: vai(0, 0, reto ? 1 : .5, 0), opacity: 1 }, { transform: vai(meio, fy * (reto ? meio : .95), 1, gira * meio), opacity: 1, offset: .55 }, { transform: vai(1, fy + cai * u, 1, gira), opacity: reto ? 1 : 0 }],
      { duration: ms * (reto ? 1 : .85 + Math.random() * .3), iterations: vezes, direction: vezes > 1 ? "alternate" : "normal", easing: reto ? "linear" : "ease-out" });
    return an.finished.finally(() => e.remove());
  }));
}
// n figurinhas dando duas voltas em torno do monstrinho, na altura y
function orbita(o, n, ms, y, raio) {
  const u = $("palco").clientWidth / 400;
  return Promise.all(Array.from({ length: n }, (_, i) => {
    const e = document.createElement("i"); e.className = "fx"; e.textContent = o; Object.assign(e.style, { left: "50%", top: y / 4 + "%", fontSize: 50 * u + "px" }); $("palco").append(e);
    const q = Array.from({ length: 41 }, (_, k) => { const a = (k / 20 + i / n) * Math.PI * 2; return { transform: `translate(calc(-50% + ${Math.cos(a) * raio * u}px), calc(-50% + ${Math.sin(a) * raio * .38 * u}px)) scale(${1 + Math.sin(a) * .2})` }; });
    return e.animate(q, ms).finished.finally(() => e.remove());
  }));
}
let antes = 0;
function quadro(t) {
  const dt = Math.min(50, t - antes), k = 1 - Math.exp(-dt / 55), [x, y, w] = boca(); antes = t;
  bocaJa = bocaJa.map((v, i) => v + (bocaVai[i] - v) * k);
  const d = caminhoBoca(x, y, w * bocaJa[0], bocaJa[1], bocaJa[2]);
  monstro().querySelectorAll(".boca").forEach(p => p.setAttribute("d", d));
  $m(".lingua").setAttribute("cy", y + Math.max(14, bocaJa[2] * .5 + 4));
  $m(".dentes").style.display = bocaJa[2] - bocaJa[1] > 50 ? "" : "none";
  piscaEm -= dt; if (piscaEm < -130) piscaEm = 2200 + Math.random() * 2600;
  const abertos = monstro().querySelectorAll(".aberto"), pisca = piscaEm < 0 && !congelado ? .1 : 1;
  M().olhos.forEach(([ox, oy, r], i) => {
    if (!i) { // todos os olhos olham para o mesmo lado
      const vx = olharVai ? olharVai[0] - 200 : 0, vy = olharVai ? olharVai[1] - oy : 0, q = Math.max(60, Math.hypot(vx, vy));
      if (!congelado) olhar = [olhar[0] + (vx / q - olhar[0]) * k, olhar[1] + (vy / q - olhar[1]) * k];
    }
    abertos[i].setAttribute("transform", `scale(1 ${pisca})`);
    abertos[i].querySelector(".pupila").setAttribute("transform", `translate(${olhar[0] * r * .36} ${olhar[1] * r * .36})`);
  });
  requestAnimationFrame(quadro);
}
// ponto da tela -> desenho de 400x400, e o contrário para a boca
const noDesenho = (x, y) => { const r = $("palco").getBoundingClientRect(); return [(x - r.left) / r.width * 400, (y - r.top) / r.height * 400]; };
const bocaNaTela = () => { const r = $("palco").getBoundingClientRect(), [x, y] = boca(); return [r.left + x / 400 * r.width, r.top + (y + 24) / 400 * r.height]; };

function trocaMonstro(i) {
  S.quem = i; salva(); monstro()?.remove(); $("palco").insertAdjacentHTML("beforeend", desenho(M()));
  document.body.style.setProperty("--ceu", M().ceu); document.body.style.setProperty("--chao", M().chao); document.querySelector("meta[name=theme-color]").content = M().ceu;
  $("quem").innerHTML = desenho(M(), "q"); animCorpo = null; normal(); vesteRoupa();
}

// ---------- pratos ----------
const LER = { maca: "maçã", limao: "limão", brocolis: "brócolis", macarrao: "macarrão", refri: "refrigerante", balao: "balão", sabao: "sabão", laco: "laço", oculos: "óculos" };
const coisa = c => COMIDAS[c] || BRINQUEDOS[c], onde = c => COMIDAS[c] ? "comidas" : "brinquedos";
let pratos = ["maca", "banana", "bola"]; // os dois primeiros são comida, o terceiro é brinquedo
const prato = i => document.querySelector(`.prato[data-i="${i}"]`), centro = i => { const r = prato(i).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
function desenhaPratos() { $("pratos").innerHTML = pratos.map((c, i) => `<button class="prato${i === 2 ? " brinq" : ""}" data-i="${i}" aria-label="${LER[c] || c}"><span>${coisa(c).e}</span></button>`).join(""); marca(); }
// O que acabou de ser dado continua ali (criança gosta de repetir); os outros dois pratos trocam, primeiro pelo que ele ainda não viu.
function renova(usado) {
  const troca = [0, 1, 2].filter(k => k !== usado);
  for (const i of troca) {
    const fora = Object.keys(i === 2 ? BRINQUEDOS : COMIDAS).filter(c => !pratos.includes(c)), novas = fora.filter(c => !S[onde(c)][c]), de = novas.length ? novas : fora;
    pratos[i] = de[Math.random() * de.length | 0];
  }
  desenhaPratos(); for (const i of troca) prato(i).firstChild.animate([{ transform: "scale(0)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], 350);
}

// ---------- comer ----------
let ocupado = false, escolhido = -1, ultima = null, seguidas = 0, cocegas = 0, dormindo = false, mexeu = performance.now(), comeu = false;
function marca() { document.querySelectorAll(".prato").forEach((b, i) => b.classList.toggle("sel", i === escolhido)); }
function escolhe(i) { escolhido = i; marca(); cara(i < 0 ? "feliz" : "aberta"); if (i < 0) olhaPara(null); else olhaPara(...noDesenho(...centro(i))); }
async function come(i, de) { // de = de onde a comida sai, na tela
  if (ocupado) return;
  ocupado = comeu = true; cocegas = 0; document.body.classList.add("ocupado");
  const c = pratos[i], m = $("mao"), [bx, by] = bocaNaTela(), dist = Math.hypot(de[0] - bx, de[1] - by);
  try {
    escolhido = -1; marca(); prato(i).classList.add("vazio"); cara("aberta");
    m.textContent = coisa(c).e; m.style.display = "block";
    await m.animate([{ transform: `translate(${de[0]}px,${de[1]}px) translate(-50%,-50%) scale(1.15)` }, { transform: `translate(${bx}px,${by}px) translate(-50%,-50%) scale(.55)` }], { duration: 180 + dist * .6, easing: "ease-in" }).finished;
    m.style.display = "none"; olhaPara(null);
    if (COMIDAS[c]) { // brinquedo ele não mastiga
    for (let k = 0; k < 4; k++) { cara("mastiga1"); som.mastiga(); corpo([{}, { transform: "scale(1.02,.97)" }, {}], 180); await espera(110); cara("mastiga2"); await espera(100); }
    cara("reta"); som.engole(); await corpo([{}, { transform: "scale(.97,1.04)" }, {}], 240);
    } cara("feliz");

    const veio = ultima; seguidas = c === veio ? seguidas + 1 : 1; ultima = c;
    await coisa(c).reage(); normal(); descobre(onde(c), c);
    const par = [veio, c].sort().join(), extra = seguidas === 3 && COMIDAS[c] ? "arroto" : c === "sorvete" && veio === "pimenta" ? "arco" : par === "balao,bolo" ? "festa" : null;
    if (extra) { if (extra === "arroto") seguidas = 0; await SURPRESAS[extra].reage(); normal(); descobre("surpresas", extra); }
    if (COMIDAS[c]) { cara("riso"); olhos("feliz"); await SATISFEITO[M().id](); }
  } finally { normal(); m.style.display = "none"; ocupado = false; document.body.classList.remove("ocupado"); mexeu = performance.now(); renova(i); }
  const novo = MONSTROS.findIndex((_, k) => k >= S.vistos && liberado(k));
  if (novo > 0) { S.vistos = novo + 1; salva(); som.magia(); abreMonstros(novo); }
}
function descobre(lista, c) {
  if (S[lista][c]) return;
  S[lista][c] = 1; salva(); som.magia();
  $("achados").animate([{ transform: "none" }, { transform: "scale(1.35) rotate(-8deg)" }, { transform: "scale(1.1) rotate(8deg)" }, { transform: "none" }], 700);
}
async function cocega() {
  ocupado = true; cocegas++;
  cara("riso"); olhos("feliz"); som.risada(); await corpo([{}, { transform: "rotate(-4deg) scale(1.03,.97)" }, { transform: "rotate(4deg) scale(.98,1.02)" }, {}], 230, 2);
  if (cocegas === 3) {
    cocegas = 0; descobre("surpresas", "cocega"); bracos(true); solta("💛", 8, { x: 200, y: 190, raio: 240 }); som.risada();
    await corpo([{}, { transform: "translateY(-9%) rotate(6deg)" }, {}, { transform: "translateY(-9%) rotate(-6deg)" }, {}], 900);
  }
  normal(); ocupado = false;
}
async function chuva() {
  const n = $("nuvem"); n.animate([{ transform: "none" }, { transform: "scale(1.12,.9)" }, { transform: "none" }], 350); descobre("surpresas", "nuvem");
  for (let i = 0; i < 12; i++) {
    const e = document.createElement("i"), r = n.getBoundingClientRect(); e.className = "pingo";
    Object.assign(e.style, { left: r.left + r.width * (.15 + Math.random() * .7) + "px", top: r.bottom - 14 + "px", background: ["#ff1f6b", "#ffe500", "#2f9bff", "#62dd2c"][i % 4] });
    document.body.append(e); som.gota();
    e.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(38vh)", opacity: 0 }], { duration: 800, easing: "ease-in" }).finished.finally(() => e.remove()); await espera(80);
  }
}
async function dorme() {
  dormindo = true; escolhe(-1); olhos("feliz"); monstro().classList.add("dorme"); descobre("surpresas", "soneca");
  while (dormindo) { som.ronco(); cara("o"); solta("💤", 1, { x: 290, y: 90, dx: 50, dy: -90, ms: 1700, tam: 52 }); await espera(800); if (dormindo) cara("reta"); await espera(1000); }
}
function desperta() {
  if (!dormindo) return false;
  dormindo = false; monstro().classList.remove("dorme"); normal(); som.pop(); corpo([{}, { transform: "translateY(-8%)" }, {}], 350); return true;
}

// ---------- dedo: arrastar até a boca, ou tocar na comida e depois no monstrinho ----------
let pega = null, colo = null; // colo: o dedo está no monstrinho
document.addEventListener("pointerdown", e => {
  if (!e.isPrimary && e.pointerType === "touch" && (pega || colo)) return; // segundo dedo apoiado na tela não atrapalha
  acorda(); mexeu = performance.now(); fimDaDica();
  if (pega || colo || e.target.closest(".over, .top")) return;
  const acordou = desperta(), p = e.target.closest(".prato");
  if (p) {
    if (ocupado) { p.animate([{ transform: "none" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], 200); return; }
    const i = +p.dataset.i; pega = { id: e.pointerId, i, x: e.clientX, y: e.clientY, andou: false, era: escolhido === i };
    som.pega(); escolhe(i); return;
  }
  if (acordou) return;
  if (e.target.closest("#nuvem")) return void chuva();
  const [x, y] = noDesenho(e.clientX, e.clientY);
  if (ocupado || x < 10 || x > 390 || y < 10 || y > 400) return;
  colo = { id: e.pointerId, x: e.clientX, y: e.clientY, andou: false };
});
document.addEventListener("pointermove", e => { // levantar o monstrinho com o dedo
  if (!colo || e.pointerId !== colo.id) return;
  const dx = e.clientX - colo.x, dy = e.clientY - colo.y;
  if (!colo.andou) {
    if (Math.hypot(dx, dy) < 16) return;
    colo.andou = true; ocupado = true; if (escolhido >= 0) escolhe(-1); cara("riso"); olhos("normal"); bracos(true); sombra(false); som.pulo();
    corpo([{}, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, {}], 620, Infinity);
  }
  mexeu = performance.now(); $("palco").style.transform = `translate(${dx}px,${Math.min(30, dy)}px)`; colo.dx = dx; colo.dy = Math.min(30, dy); olhaPara(200 + dx, 200 + dy);
});
async function poeNoChao(e) {
  if (!colo || e.pointerId !== colo.id) return;
  const { andou, dx, dy } = colo; colo = null;
  if (!andou) { if (e.type === "pointerup" && !ocupado) { if (escolhido >= 0) come(escolhido, centro(escolhido)); else cocega(); } return; }
  const p = $("palco"), q = (x, y) => ({ transform: `translate(${x}px,${y}px)` }); p.style.transform = ""; cara("o"); som.escorrega();
  await p.animate([{ ...q(dx, dy), easing: "ease-in" }, { ...q(0, 0), easing: "ease-out" }], 200 + Math.abs(dy) * .8).finished; sombra(true); som.mola();
  await corpo([{ transform: "scale(1.16,.8)" }, { transform: "translateY(-9%) scale(.95,1.07)" }, { transform: "scale(1.07,.92)" }, {}], 620);
  cara("riso"); olhos("feliz"); som.risada(); descobre("surpresas", "colo"); await espera(350); normal(); ocupado = false;
}
document.addEventListener("pointerup", poeNoChao); document.addEventListener("pointercancel", poeNoChao);
document.addEventListener("pointermove", e => {
  if (!pega || e.pointerId !== pega.id) return;
  if (!pega.andou && Math.hypot(e.clientX - pega.x, e.clientY - pega.y) < 12) return;
  const m = $("mao");
  if (!pega.andou) { pega.andou = true; m.textContent = coisa(pratos[pega.i]).e; m.style.display = "block"; prato(pega.i).classList.add("vazio"); }
  pega.px = e.clientX; pega.py = e.clientY - (e.pointerType === "mouse" ? 0 : 34); mexeu = performance.now(); // um pouco acima do dedo, para ele não tampar
  m.style.transform = `translate(${pega.px}px,${pega.py}px) translate(-50%,-50%) scale(1.15)`; olhaPara(...noDesenho(pega.px, pega.py));
});
function larga(e) {
  if (!pega || e.pointerId !== pega.id) return;
  const { i, andou, era, px, py } = pega; pega = null;
  if (!andou) { if (era && e.type === "pointerup") come(i, centro(i)); return; } // tocar de novo na mesma comida também vale
  const [x, y] = noDesenho(px, py);
  if (e.type === "pointerup" && x > -10 && x < 410 && y > 20 && y < 372) return void come(i, [px, py]); // qualquer lugar do monstrinho serve
  const m = $("mao"), [cx, cy] = centro(i); som.volta(); escolhe(i);
  m.animate([{ transform: m.style.transform }, { transform: `translate(${cx}px,${cy}px) translate(-50%,-50%)` }], { duration: 260, easing: "ease-out" }).finished.then(() => { if (pega || ocupado) return; m.style.display = "none"; prato(i).classList.remove("vazio"); });
}
document.addEventListener("pointerup", larga); document.addEventListener("pointercancel", larga);
// teclado: Enter num prato dá a comida direto
$("pratos").addEventListener("click", e => { if (e.detail === 0) { const p = e.target.closest(".prato"); if (p && !ocupado) { acorda(); come(+p.dataset.i, centro(+p.dataset.i)); } } });

// o celular só libera o som quando o dedo SAI da tela (o iPhone exige isso a cada volta ao jogo)
for (const n of ["pointerup", "touchend", "click"]) document.addEventListener(n, acorda, true);

// ---------- ajuda sem palavras: uma mãozinha mostra o gesto quando ninguém mexe ----------
let dica = null;
function fimDaDica() { if (!dica) return; dica.cancel(); dica = null; $("dica").style.display = "none"; if (!ocupado && escolhido < 0) { cara("feliz"); olhaPara(null); } }
function mostraDica() {
  const d = $("dica"), [a, b] = centro(1), [x, y] = bocaNaTela(), p = (x, y, s, o) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`, opacity: o });
  d.firstChild.textContent = coisa(pratos[1]).e; d.style.display = "block"; cara("aberta"); olhaPara(...noDesenho(a, b));
  dica = d.animate([p(a, b, 1.1, 0), { ...p(a, b, 1, 1), offset: .15 }, { ...p(a, b, 1, 1), offset: .3 }, { ...p(x, y, 1, 1), offset: .85 }, p(x, y, .8, 0)], { duration: 2400, easing: "ease-in-out" });
  dica.finished.then(fimDaDica, () => {});
}
setInterval(() => {
  if (ocupado || pega || colo || dormindo || dica || document.hidden || document.querySelector(".over.show")) return;
  const s = (performance.now() - mexeu) / 1000;
  if (s > 35) dorme(); else if (escolhido < 0 && (comeu ? s > 12 && s < 13 : s > 2 && s % 6 < 3)) mostraDica();
}, 1000);

// ---------- telas: monstrinhos, descobertas e pausa do adulto ----------
const fecha = () => { document.querySelectorAll(".over").forEach(o => o.classList.remove("show")); mexeu = performance.now(); };
const naoPode = b => { som.volta(); b.animate([{ transform: "none" }, { transform: "rotate(-4deg)" }, { transform: "rotate(4deg)" }, { transform: "none" }], 220); };
function abreMonstros(novo = -1) {
  const n = achadas(); // as bolinhas mostram quantas descobertas faltam para ele aparecer
  $("lista").innerHTML = MONSTROS.map((m, i) => `<button data-i="${i}" style="--fundo:${m.ceu}" class="${liberado(i) ? "" : "preso"}" aria-label="monstrinho ${m.id}${liberado(i) ? "" : ", ainda escondido"}">${desenho(m, "l" + i)}${liberado(i) ? "" : `<span class="bolas">${Array.from({ length: m.pede }, (_, k) => `<i class="${k < n ? "sim" : ""}"></i>`).join("")}</span>`}</button>`).join("");
  $("monstros").classList.add("show");
  if (novo >= 0) $("lista").children[novo].animate([{ transform: "scale(0)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], 700);
}
$("lista").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (!liberado(+b.dataset.i)) return naoPode(b);
  fecha(); trocaMonstro(+b.dataset.i); escolhe(-1); som.pop(); corpo([{ transform: "scale(.2)" }, { transform: "scale(1.08)" }, {}], 420);
};
$("quem").onclick = () => { if (ocupado) return naoPode($("quem")); desperta(); abreMonstros(); };
$("achados").onclick = () => {
  $("figuras").innerHTML = [["comidas", COMIDAS], ["brinquedos", BRINQUEDOS], ["surpresas", SURPRESAS]].map(([o, l]) => `<div class="${o}">${Object.keys(l).map(c => `<button class="${S[o][c] ? "" : "falta"}" aria-label="${S[o][c] ? LER[c] || c : "ainda não descoberto"}">${l[c].e}</button>`).join("")}</div>`).join("");
  $("galeria").classList.add("show"); som.abre();
};
$("figuras").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.className) return naoPode(b); som.pop(); b.animate([{ transform: "none" }, { transform: "scale(1.25) rotate(8deg)" }, { transform: "none" }], 300); };
$("pausa").onclick = () => {
  $("estado").textContent = `Som ${ligado ? "ligado" : "desligado"} (${audio ? audio.state + " " + audio.currentTime.toFixed(1) : "sem áudio"}${mudo ? mudo.paused ? ", apoio parado" : ", apoio tocando" : ""})`;
  $("adulto").classList.add("show");
};
// O iPhone só libera o som com um toque simples (arrastar não conta): por isso o ▶ na entrada, e de novo se o som morreu enquanto o jogo estava em segundo plano.
$("comeco").onclick = () => { acorda(); fecha(); som.magia(); if (!ocupado && !dormindo) corpo([{}, { transform: "translateY(-9%) scale(.96,1.05)" }, { transform: "scale(1.05,.94)" }, {}], 420); };
document.addEventListener("visibilitychange", async () => {
  if (document.hidden) { if (mudo) mudo.pause(); return; }
  if (!audio || !ligado) return;
  acorda(); await espera(300); const t = audio.currentTime; await espera(300);
  if (document.hidden || audio.currentTime > t) return;
  audio.close().catch(() => {}); audio = null; $("comeco").classList.add("show");
});
document.querySelectorAll(".fecha").forEach(b => { b.onclick = fecha; });
document.querySelectorAll(".over:not(#comeco)").forEach(o => o.addEventListener("click", e => { if (e.target === o) fecha(); }));
// sair pede 1 segundo de dedo firme, para a criança não sair sem querer (no teclado, Enter)
let segura = 0; const sair = $("sair"), vaiEmbora = () => { location.href = "../"; };
sair.onpointerdown = () => { sair.classList.add("indo"); segura = setTimeout(vaiEmbora, 1000); };
for (const n of ["pointerup", "pointerleave", "pointercancel"]) sair.addEventListener(n, () => { clearTimeout(segura); sair.classList.remove("indo"); });
sair.onclick = e => { if (e.detail === 0) vaiEmbora(); };
$("som").onclick = () => { ligado = !ligado; localStorage.sound = ligado ? "on" : "off"; desenhaSom(); if (!ligado && mudo) mudo.pause(); acorda(); som.pop(); };
document.addEventListener("contextmenu", e => e.preventDefault());

if (!liberado(S.quem)) S.quem = 0;
trocaMonstro(S.quem); desenhaPratos(); desenhaSom(); requestAnimationFrame(quadro);
