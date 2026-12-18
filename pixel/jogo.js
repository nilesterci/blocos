"use strict";
// Pixel Pop!: um desenho de bloquinhos; cada carta atira bolinhas da sua cor e tira os bloquinhos de baixo para cima (o número é quantos).
// Como o jogo da propaganda, mas sem perder: se as 5 vagas lotam e ninguém tem o que tirar, a carta mais antiga volta para a fila.
const COR = { r: "#ff3b3b", o: "#ff8a1f", y: "#ffe500", g: "#62dd2c", G: "#1f9e3a", b: "#2f9bff", c: "#7fd4ff", p: "#ff5ab4", v: "#a855ff", w: "#ffffff", k: "#3a2a5e", m: "#8b4a1c" };
const SOM = { r: 523, o: 587, y: 659, g: 698, G: 440, b: 784, c: 880, p: 988, v: 392, w: 1047, k: 349, m: 330 };
const DESENHOS = [
  ["cccccccccccc", "ccrrrccrrrcc", "crrwrrrrrrrc", "crwrrrrrrrrc", "crrrrrrrrrrc", "crrrrrrrrrrc",
   "ccrrrrrrrrcc", "cccrrrrrrccc", "ccccrrrrcccc", "cccccrrccccc", "cccccccccccc", "cccccccccccc"],
  ["cccccyyccccc", "cyccccccccyc", "cccooooooccc", "ccoyyyyyyocc", "coyykyykyyoc", "yoyyyyyyyyoy",
   "yoyyyyyyyyoy", "coykyyyykyoc", "ccoykkkkyocc", "cccooooooccc", "cyccccccccyc", "cccccyyccccc"],
  ["cccccccccccc", "cccccrrccccc", "ccccrrrrcccc", "cccrrrrrrccc", "ccrrrrrrrrcc", "crrrrrrrrrrc",
   "ccyyyyyyyycc", "ccybbyyyyycc", "ccybbyymmycc", "ccyyyyymmycc", "ggyyyyymmygg", "gggggggggggg"],
  ["bbbbbbbbbbbbbb", "bbbbbbbbbbbcbb", "bbbbbooooobbbb", "bbbooowowoobbo", "bbokoowowoooob",
   "booooowowooooo", "bboooowowoooob", "bbbooowowoobbo", "bbbbbooooobbbb", "bbcbbbbbbbbbbb"],
  ["cccccccccccccc", "cccccccccccccc", "ccccrrrrrccccc", "cccrwwrwwrcccc", "crrrwwrwwrrrrc",
   "crrrrrrrrrrrry", "crrrrrrrrrrrrc", "cckkkcccckkkcc", "mmkkkmmmmkkkmm", "mmmmmmmmmmmmmm"],
  ["vvvvvvvrvvvv", "vvvvvvrrvvvv", "vvvvppppvvvv", "vvvpwppppvvv", "vvppppppppvv", "vvppppppppvv", "vwwwwwwwwwwv",
   "vvoooooooovv", "vvvoooooovvv", "vvvvoooovvvv", "vvvvoooovvvv", "vvvvvoovvvvv", "vvvvvoovvvvv", "vvvvvvvvvvvv"],
  ["cccccccccccccccc", "ccccccccccggggcc", "cccccccccgggkggc", "cccccccccggggggg", "cccccccccggggccc",
   "ccccGcGcgggggccc", "cccGgGgGggggcccc", "ccgggggggggggccc", "cgggggggggggcccc", "gggcgggggggccccc",
   "ccccgggcgggccccc", "ccccggccggcccccc", "mmmmmmmmmmmmmmmm", "mmmmmmmmmmmmmmmm"],
];
DESENHOS.forEach((d, i) => { if (!d.every(l => l.length === d[0].length && [...l].every(ch => COR[ch]))) throw Error("desenho " + i + " torto"); });
const escura = {}; for (const [k, h] of Object.entries(COR)) escura[k] = "#" + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * .72).toString(16).padStart(2, "0")).join("");

let S = { feitos: 0 };
try { Object.assign(S, JSON.parse(localStorage.pixel || "{}")); } catch (_) {}
S.feitos = Math.max(0, S.feitos | 0);
const salva = () => { localStorage.pixel = JSON.stringify(S); };

const cv = $("c"), ctx = cv.getContext("2d");
let fig, LW, LH, viva, vivas, base, fila, vagas, voos, bolas, ganhou, L;

// ---------- monta a fase: as cartas saem de uma simulação tirando por baixo, então a ordem da fila sempre anda ----------
function monta(n) {
  fig = DESENHOS[n % DESENHOS.length]; LH = fig.length; LW = fig[0].length;
  viva = new Uint8Array(LW * LH).fill(1); vivas = LW * LH; base = Array(LW).fill(LH - 1);
  const b = base.slice(), resto = {}, cartas = [];
  for (const l of fig) for (const ch of l) resto[ch] = (resto[ch] || 0) + 1;
  for (let falta = vivas; falta > 0;) {
    const expostas = []; b.forEach((y, x) => { if (y >= 0) expostas.push(fig[y][x]); });
    const c = expostas[Math.random() * expostas.length | 0], quer = Math.min(resto[c], [6, 8, 10, 12][Math.random() * 4 | 0]);
    let tirou = 0;
    while (tirou < quer) {
      const xs = b.map((y, x) => y >= 0 && fig[y][x] === c ? x : -1).filter(x => x >= 0); if (!xs.length) break;
      b[xs[Math.random() * xs.length | 0]]--; tirou++;
    }
    resto[c] -= tirou; falta -= tirou;
    const ult = cartas[cartas.length - 1]; if (ult && ult.c === c && ult.n + tirou <= 15) ult.n += tirou; else cartas.push({ c, n: tirou });
  }
  // confere: cada cor tem exatamente as bolinhas que precisa
  const soma = {}; cartas.forEach(k => { soma[k.c] = (soma[k.c] || 0) + k.n; });
  for (const l of fig) for (const ch of l) soma[ch]--;
  if (Object.values(soma).some(v => v)) throw Error("cartas não fecham com o desenho");
  document.querySelectorAll(".carta").forEach(e => e.remove());
  fila = [[], [], []]; cartas.forEach((k, i) => { k.el = carta(k); fila[i % 3].push(k); });
  vagas = Array(5).fill(null); voos = []; bolas = []; ganhou = false;
  void document.body.offsetWidth; // aplica a posição de entrada antes de mandar as cartas para a fila
  mede();
}
function carta(k) {
  const e = document.createElement("div"); e.className = "carta"; e.style.setProperty("--c", COR[k.c]); e.textContent = k.n;
  e.style.transform = `translate(${innerWidth / 2 - 30}px, ${innerHeight + 40}px)`; // entra por baixo
  e.onclick = () => toca(k); document.body.append(e); return e;
}

// ---------- lugares na tela ----------
function mede() {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  L = { W, H };
  if (W > H * 1.15) { // deitado: desenho à esquerda, vagas e fila à direita
    const dir = W * .5, t = Math.min(64, (W - dir - 40) / 5.6, (H - 90) / 5.2);
    L.cs = Math.floor(Math.min((dir - 90) / LW, (H - 40) / LH)); L.bx = 76 + (dir - 90 - L.cs * LW) / 2; L.by = (H - L.cs * LH) / 2;
    L.t = t; L.vy = 78; L.meio = dir + (W - dir) / 2;
  } else {
    const t = Math.min(76, (W - 24) / 5.6), baixo = t * 4.4 + 40;
    L.cs = Math.floor(Math.min((W - 40) / LW, (H - 84 - baixo) / LH)); L.bx = (W - L.cs * LW) / 2; L.by = 80 + (H - 84 - baixo - L.cs * LH) / 2;
    L.t = t; L.vy = L.by + L.cs * LH + 22; L.meio = W / 2;
  }
  L.vx = i => L.meio + (i - 2) * L.t * 1.12 - L.t / 2;
  L.fx = j => L.meio + (j - 1) * L.t * 1.5 - L.t / 2;
  L.fy = r => L.vy + L.t * 1.45 + r * L.t * 1.06;
  document.body.style.setProperty("--t", L.t + "px");
  document.querySelectorAll(".vaga").forEach(e => e.remove());
  for (let i = 0; i < 5; i++) { const v = document.createElement("div"); v.className = "vaga"; v.style.transform = `translate(${L.vx(i)}px, ${L.vy}px)`; document.body.append(v); }
  arruma();
}
function arruma() {
  fila.forEach((col, j) => col.forEach((k, r) => {
    k.el.style.transform = `translate(${L.fx(j)}px, ${L.fy(Math.min(r, 2))}px)`;
    k.el.classList.toggle("atras", r > 0); k.el.classList.toggle("escondida", r > 2); k.el.style.zIndex = 10 - r;
  }));
  vagas.forEach((k, i) => { if (k) { k.el.style.transform = `translate(${L.vx(i)}px, ${L.vy}px)`; k.el.classList.remove("atras", "escondida"); } });
}

// ---------- tocar numa carta ----------
function toca(k) {
  Kit.mexeu = performance.now(); fimDica();
  const j = fila.findIndex(col => col[0] === k), i = vagas.indexOf(null);
  if (j < 0 || i < 0 || ganhou) return Kit.naoPode(k.el);
  fila[j].shift(); vagas[i] = Object.assign(k, { t: 0, parado: 0, quando: performance.now() }); sons.pop(); arruma();
}
function sai(i) {
  const k = vagas[i]; vagas[i] = null;
  k.el.animate([{ transform: k.el.style.transform }, { transform: k.el.style.transform + " scale(1.25)", opacity: 1 }, { transform: k.el.style.transform + " scale(0)", opacity: 0 }], 350).finished.then(() => k.el.remove());
  tom(600, 900, .08, 0, "sine", .08);
}
function devolve() { // vagas lotadas e ninguém tem o que tirar: a mais antiga volta para o fim da fila mais curta
  let i = 0; vagas.forEach((k, n) => { if (k.quando < vagas[i].quando) i = n; });
  const k = vagas[i]; vagas[i] = null; fila.reduce((a, b) => b.length < a.length ? b : a).push(k); sons.volta(); arruma();
}

// ---------- tiros ----------
let ultimoPlic = 0;
function plic(c) { const t = performance.now(); if (t - ultimoPlic < 45) return; ultimoPlic = t; tom(SOM[c], SOM[c] * 1.3, .04, 0, "sine", .06); }
function acha(c, sx) {
  let melhor = -1, d = 1e9;
  for (let x = 0; x < LW; x++) { const y = base[x]; if (y < 0 || fig[y][x] !== c) continue; const dd = Math.abs(L.bx + (x + .5) * L.cs - sx); if (dd < d) { d = dd; melhor = x; } }
  return melhor;
}
function atira(dt) {
  vagas.forEach((k, i) => {
    if (!k || k.n <= 0) return;
    k.t += dt; if (k.t < .085) return;
    const sx = L.vx(i) + L.t / 2, x = acha(k.c, sx); if (x < 0) { k.parado += dt; return; }
    k.t = 0; k.parado = 0; const y = base[x]--; k.n--; k.el.textContent = k.n;
    voos.push({ x0: sx, y0: L.vy, x, y, c: k.c, t: 0 });
    if (k.n === 0) sai(i);
  });
  if (vagas.every(k => k && k.parado > 1.2) && !voos.length) devolve();
  voos = voos.filter(v => {
    v.t += dt / .22; if (v.t < 1) return true;
    viva[v.y * LW + v.x] = 0; vivas--; plic(v.c);
    const r = L.cs * .32; for (let n = 0; n < 2; n++) bolas.push({ x: L.bx + (v.x + .5) * L.cs, y: L.by + (v.y + .5) * L.cs, vx: (Math.random() - .5) * 240, vy: -Math.random() * 200, r, c: v.c, t: 0 });
    if (bolas.length > 220) bolas.splice(0, bolas.length - 220);
    return false;
  });
  if (!vivas && !voos.length && !ganhou) venceu();
}
async function venceu() {
  ganhou = true; S.feitos++; salva(); sons.festa(); setTimeout(sons.risada, 700);
  for (let i = 0; i < 30; i++) {
    const c = document.createElement("div"); c.className = "confete"; c.style.background = Object.values(COR)[i % 11]; c.style.left = L.W / 2 + "px"; c.style.top = L.H * .4 + "px"; document.body.append(c);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * L.W * .4;
    c.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 300}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1600 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).finished.then(() => c.remove());
  }
  await espera(2600); monta(S.feitos);
}

// ---------- desenho ----------
function desenha(dt) {
  const { W, H, cs, bx, by } = L;
  ctx.clearRect(0, 0, W, H);
  ctx.beginPath(); ctx.roundRect(bx - 10, by - 10, cs * LW + 20, cs * LH + 20, 16); ctx.fillStyle = "#fff4dc"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#160a2e"; ctx.stroke();
  const p = Math.max(1, cs * .08);
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    if (!viva[y * LW + x]) continue; const ch = fig[y][x], X = bx + x * cs, Y = by + y * cs;
    ctx.fillStyle = escura[ch]; ctx.fillRect(X + .5, Y + .5, cs - 1, cs - 1);
    ctx.fillStyle = COR[ch]; ctx.fillRect(X + p, Y + p * .6, cs - p * 2, cs - p * 2.2);
  }
  const chao = by + cs * LH;
  for (const b of bolas) {
    b.t += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y > chao - b.r) { b.y = chao - b.r; b.vy *= -.35; b.vx *= .8; }
    if (b.x < bx + b.r || b.x > bx + cs * LW - b.r) { b.vx *= -.6; b.x = Math.min(bx + cs * LW - b.r, Math.max(bx + b.r, b.x)); }
  }
  bolas = bolas.filter(b => b.t < 1.8);
  for (const b of bolas) { ctx.globalAlpha = Math.min(1, (1.8 - b.t) / .5); bola(b.x, b.y, b.r, b.c); }
  ctx.globalAlpha = 1;
  for (const v of voos) {
    const tx = bx + (v.x + .5) * cs, ty = by + (v.y + .5) * cs, t = v.t;
    bola(v.x0 + (tx - v.x0) * t, v.y0 + (ty - v.y0) * t - Math.sin(Math.PI * t) * cs * 1.5, cs * .3, v.c);
  }
}
function bola(x, y, r, c) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = COR[c]; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .25); ctx.strokeStyle = "#160a2e"; ctx.stroke();
}
let antes = performance.now();
function quadro(agora) {
  const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
  if (!Kit.telaAberta()) atira(dt);
  desenha(dt); requestAnimationFrame(quadro);
}

// ---------- mãozinha: aponta uma carta da frente que já tem o que tirar ----------
function fimDica() { $("dedo").style.display = "none"; }
setInterval(() => {
  if (ganhou || Kit.telaAberta() || performance.now() - Kit.mexeu < 5000 || !vagas.includes(null)) return fimDica();
  const k = fila.map(col => col[0]).find(k => k && acha(k.c, 0) >= 0); if (!k) return;
  const r = k.el.getBoundingClientRect(), d = $("dedo"); d.style.display = "block"; d.style.left = r.left + r.width * .2 + "px"; d.style.top = r.top + r.height * .3 + "px";
}, 1000);

Kit.inicia({ ajuda: "Toque numa carta da frente: ela vai para uma vaga e atira bolinhas da cor dela, tirando os bloquinhos de baixo para cima. O número é quantos ela tira. Se as 5 vagas lotarem sem nada para tirar, a carta mais antiga volta para a fila sozinha." });
Kit.aoComecar = () => { Kit.mexeu = performance.now(); };
addEventListener("resize", mede);
monta(S.feitos); requestAnimationFrame(quadro);
