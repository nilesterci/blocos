"use strict";
// Pula-Pula!: o bichinho anda e quica sozinho; tocar em qualquer lugar faz pular alto (até 2 vezes no ar).
// Buraco não derruba: tem cama elástica. Sem derrota, sem tempo. Mundo em unidades de 600 de altura.
const H = 600, CHAO = 470, VEL = 150, TAM_CENARIO = 3800;
const INK = "#160a2e";
const CENARIOS = [
  { nome: "campo", ceu: "#86dcff", morro: "#62c94a", chao: "#7ee03a", terra: "#b8743a", enfeites: ["🌷", "🌻", "🌼", "🍄"], bicho: "🐢" },
  { nome: "praia", ceu: "#ffb0dc", morro: "#2fd6c8", chao: "#ffd85a", terra: "#e8a845", enfeites: ["🐚", "🌴", "⛱️", "🦀"], bicho: "🐙" },
  { nome: "neve", ceu: "#a78bff", morro: "#e6f2ff", chao: "#ffffff", terra: "#8fc4ff", enfeites: ["⛄", "🌲", "❄️", "🎁"], bicho: "🐧" },
  { nome: "espaco", ceu: "#2a1b6e", morro: "#5a3fd1", chao: "#c38bff", terra: "#7a4fe0", enfeites: ["🪐", "👽", "🛸", "🌙"], bicho: "👾", leve: true },
];
// pede = estrelas pegas no total para o personagem aparecer
const BICHOS = [
  { id: "bolota", cor: "#ff3b3b", pede: 0, som: [330, 660] },
  { id: "sapinho", cor: "#4fd62a", pede: 20, som: [140, 420], tipo: "sawtooth" },
  { id: "coelho", cor: "#ff8fd0", pede: 50, som: [500, 1000] },
  { id: "pintinho", cor: "#ffd21f", pede: 100, som: [1300, 2200], tipo: "sine" },
  { id: "geleia", cor: "#2f9bff", pede: 160, som: [200, 520], tipo: "sine" },
  { id: "gatinho", cor: "#ff8a1f", pede: 240, som: [700, 420] },
];
let S = { quem: 0, estrelas: 0, chegadas: 0 };
try { const x = JSON.parse(localStorage.pulapula); if (x && BICHOS[x.quem]) S = x; } catch (_) {}
const salva = () => { localStorage.pulapula = JSON.stringify(S); };
const liberado = i => S.estrelas >= BICHOS[i].pede;
if (!liberado(S.quem)) S.quem = 0;

const tela = $("tela"), g = tela.getContext("2d");
let W = 400, esc = 1, oy = 0; // oy: céu a mais em cima quando a tela é alta (celular em pé)
function mede() {
  const d = Math.min(devicePixelRatio || 1, 2); tela.width = innerWidth * d; tela.height = innerHeight * d;
  esc = Math.min(tela.height / H, tela.width / 430); W = tela.width / esc; oy = tela.height / esc - H;
}
addEventListener("resize", mede); mede();

// ---------- mundo ----------
const P = { x: 120, y: CHAO - 40, vy: 0, r: 34, noAr: 0, saltos: 0, achata: 0, gira: 0, olhar: 0 };
let chaos = [], camas = [], estrelas = [], pulas = [], baloes = [], enfeites = [], bandeiras = [], fx = [];
let feito = -400, camX = 0, pedido = 0, seguidas = 0, ultimaEstrela = 0;
const sorte = (a, b) => a + Math.random() * (b - a);
const cenarioEm = x => Math.floor(Math.max(0, x) / TAM_CENARIO) % CENARIOS.length;
function arco(x, y, n, dx, alto) { for (let k = 0; k < n; k++) { const q = n > 1 ? k / (n - 1) : .5; estrelas.push({ x: x + k * dx, y: y - alto * 4 * q * (1 - q), pega: 0 }); } }
function gera() {
  while (feito < camX + W * 2) {
    const fim = (Math.floor(feito / TAM_CENARIO) + 1) * TAM_CENARIO, c = CENARIOS[cenarioEm(feito)];
    let len = sorte(340, 680);
    const pertoDoFim = fim - feito < 900;
    if (pertoDoFim) len = fim - feito + 260; // a chegada fica no chão firme
    chaos.push({ x0: feito, x1: feito + len, y: CHAO, solo: true });
    for (let k = 0; k < 2; k++) enfeites.push({ x: feito + sorte(40, len - 40), e: c.enfeites[Math.random() * 4 | 0], t: sorte(34, 54) });
    if (pertoDoFim) { bandeiras.push({ x: fim, passou: false }); arco(fim - 320, CHAO - 60, 5, 60, 90); feito += len; continue; }
    const r = Math.random(), meio = feito + len / 2;
    if (feito < 300) { feito += len; continue; } // começo calmo, só chão
    if (r < .33) arco(feito + 80, CHAO - 70, 5, 55, 110);
    else if (r < .6) { pulas.push({ x: meio, y: CHAO, e: Math.random() < .5 ? c.bicho : "🍄", amassa: 0 }); arco(meio - 90, 190, 4, 60, 40); }
    else { const w = sorte(170, 260), x = feito + sorte(60, Math.max(70, len - w - 20)); chaos.push({ x0: x, x1: x + w, y: 340 }); arco(x + 30, 300, Math.round(w / 55), 50, 30); }
    if (Math.random() < .5) baloes.push({ x: feito + sorte(100, len), y: sorte(150, 270), cor: ["#ff3b3b", "#ffe500", "#2f9bff", "#ff5ab4"][Math.random() * 4 | 0], fase: sorte(0, 6) });
    feito += len;
    const vao = sorte(120, 200);
    camas.push({ x0: feito + 12, x1: feito + vao - 12, y: CHAO + 78, amassa: 0 }); arco(feito + vao / 2, 250, 1, 0, 0);
    feito += vao;
  }
  const atras = camX - 300;
  for (const l of [chaos, camas]) while (l.length && l[0].x1 < atras) l.shift();
  for (const l of [estrelas, pulas, baloes, enfeites, bandeiras]) while (l.length && l[0].x < atras) l.shift();
}

// ---------- toque ----------
let comecou = false;
function toque(e) {
  if (Kit.telaAberta() || e.target.closest(".top")) return;
  Kit.mexeu = performance.now(); $("dedo").style.display = "none"; comecou = true;
  if (!P.noAr) { pedido = performance.now(); return pula(); }
  if (P.saltos < 2) { P.saltos++; pula(.82); solta(P.x, P.y + P.r, 4, "#fff", 2); }
}
document.addEventListener("pointerdown", toque);
document.addEventListener("keydown", e => { if (e.code === "Space" || e.key === "Enter") toque({ target: document.body }); });
const b = () => BICHOS[S.quem];
function pula(f = 1) { P.vy = -680 * f * (CENARIOS[cenarioEm(P.x)].leve ? .82 : 1); P.noAr = 1; P.achata = -.25; const [a, z] = b().som; tom(a, z, .16, 0, b().tipo || "triangle", .17); }
function solta(x, y, n, cor, forca = 1, txt) {
  for (let k = 0; k < n; k++) { const a = sorte(0, Math.PI * 2), v = sorte(80, 220) * forca; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, vida: 1, cor, txt, t: sorte(8, 14), gira: sorte(-6, 6) }); }
}

// ---------- física ----------
function passo(dt) {
  const c = CENARIOS[cenarioEm(P.x)], grav = c.leve ? 950 : 1500, baseAntes = P.y + P.r;
  P.vy = Math.min(P.vy + grav * dt, 900); P.y += P.vy * dt; P.x += VEL * dt; P.gira += VEL * dt / P.r;
  P.achata += (0 - P.achata) * Math.min(1, dt * 9);
  if (P.y < P.r + 8) { P.y = P.r + 8; P.vy = Math.max(P.vy, 0); }
  const base = P.y + P.r;
  for (const q of chaos) {
    if (P.x < q.x0 - P.r * .45 || P.x > q.x1 + P.r * .45) continue;
    if (P.vy >= 0 && baseAntes <= q.y + 2 && base >= q.y) { P.y = q.y - P.r; aterrissa(); }
  }
  for (const q of chaos) if (q.solo && base > q.y + 10 && P.x + P.r > q.x0 && P.x < q.x0 + 20) P.x = q.x0 - P.r; // parede do buraco: espera a cama jogar para cima
  for (const q of camas) if (P.vy > 0 && base >= q.y && P.x > q.x0 - 20 && P.x < q.x1 + 20) {
    P.y = q.y - P.r; P.vy = -880; P.noAr = 1; P.saltos = 0; P.achata = .45; q.amassa = 1; tom(110, 520, .35, 0, "sine", .25); solta(P.x, q.y, 6, "#fff");
  }
  if (P.y + P.r > H - 20 && P.vy > 0) { P.vy = -900; P.noAr = 1; P.saltos = 0; P.achata = .45; tom(110, 520, .35, 0, "sine", .25); } // rede de segurança: nunca some lá embaixo
  for (const q of pulas) if (P.vy > 0 && Math.hypot(P.x - q.x, base - (q.y - 40)) < 52) {
    P.vy = -1020; P.noAr = 1; P.saltos = 0; P.achata = .5; q.amassa = 1; tom(90, 700, .45, 0, "sine", .25); tom(400, 1200, .2, .1, "triangle", .08); solta(q.x, q.y - 70, 8, "#ffe500", 1.2);
  }
  for (const s of estrelas) if (!s.pega && Math.hypot(P.x - s.x, P.y - s.y) < P.r + 28) {
    s.pega = 1; S.estrelas++; const agora = performance.now(); seguidas = agora - ultimaEstrela < 900 ? seguidas + 1 : 0; ultimaEstrela = agora;
    const f = 880 * Math.pow(2, Math.min(seguidas, 12) / 12); tom(f, f * 1.5, .12, 0, "sine", .16); solta(s.x, s.y, 5, "#ffe500", .8);
    const novo = BICHOS.findIndex(x => x.pede === S.estrelas); if (novo > 0) apareceBicho(novo);
    if (S.estrelas % 5 === 0) salva();
  }
  for (const q of baloes) if (!q.pum && Math.hypot(P.x - q.x, P.y - q.y) < P.r + 34) {
    q.pum = 1; chiado(1600, .12, 0, .6); tom(500, 90, .1); solta(q.x, q.y, 10, q.cor, 1.3); P.vy = Math.min(P.vy, -520); P.saltos = 0;
  }
  for (const q of bandeiras) if (!q.passou && P.x > q.x) { q.passou = true; S.chegadas++; salva(); sons.festa(); for (let k = 0; k < 4; k++) solta(q.x + sorte(-200, 300), sorte(60, 260), 10, ["#ff3b3b", "#ffe500", "#2f9bff", "#62dd2c", "#ff5ab4"][k], 1.4); }
  for (const q of [...camas, ...pulas]) q.amassa = Math.max(0, q.amassa - dt * 3);
  for (const p of fx) { p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt * .9; }
  fx = fx.filter(p => p.vida > 0);
  camX += (P.x - W * .3 - camX) * Math.min(1, dt * 6);
  gera();
}
function aterrissa() {
  const forte = P.vy > 600; P.saltos = 0; P.noAr = 0; P.achata = forte ? .4 : .22;
  if (forte) { tom(160, 70, .14, 0, "sine", .25); solta(P.x, P.y + P.r, 5, "#fff", .7); }
  if (performance.now() - pedido < 160) return pula(); // tocou um pouquinho antes de encostar: vale
  P.vy = -330; P.noAr = 1; tom(260, 340, .06, 0, "sine", .06); // quica sozinho
}
function apareceBicho(i) {
  salva(); sons.magia(); solta(P.x, P.y - 40, 16, BICHOS[i].cor, 1.6);
  const q = $("quem"); q.animate([{ transform: "scale(1)" }, { transform: "scale(1.5) rotate(10deg)" }, { transform: "scale(1)" }], { duration: 700, iterations: 3 });
}

// ---------- desenho ----------
const mistura = (a, z, q) => { const p = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), A = p(a), Z = p(z); return `rgb(${A.map((v, i) => Math.round(v + (Z[i] - v) * q)).join()})`; };
function corDoCenario(k) { // troca de cor suave perto da chegada
  const x = P.x, i = cenarioEm(x), d = TAM_CENARIO - (x % TAM_CENARIO);
  const a = CENARIOS[i][k]; if (d > 500) return a;
  return mistura(a, CENARIOS[(i + 1) % CENARIOS.length][k], 1 - d / 500);
}
function caminho(pts) { g.beginPath(); pts(); g.fill(); g.stroke(); }
function desenhaBicho(ctx, bi, x, y, r, ach, gira, voando, olhar = 0) {
  ctx.save(); ctx.translate(x, y + r); ctx.scale(1 + ach * .5, 1 - ach * .5); ctx.translate(0, -r);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.fillStyle = bi.cor;
  const forma = () => { ctx.beginPath();
    if (bi.id === "sapinho") ctx.ellipse(0, 4, r * 1.15, r * .9, 0, 0, 7);
    else if (bi.id === "geleia") { ctx.moveTo(-r, r); ctx.lineTo(-r, -r * .3); ctx.quadraticCurveTo(-r, -r, 0, -r); ctx.quadraticCurveTo(r, -r, r, -r * .3); ctx.lineTo(r, r); ctx.closePath(); }
    else ctx.arc(0, 0, r, 0, 7);
  };
  // orelhas e coisas atrás do corpo
  const orelha = (lado) => {
    if (bi.id === "coelho") { ctx.save(); ctx.rotate(lado * (.25 + Math.max(-.3, Math.min(.5, -P.vy / 1500)))); ctx.beginPath(); ctx.ellipse(lado * 12, -r * 1.25, 11, 30, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(lado * 12, -r * 1.25, 4, 18, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.fillStyle = bi.cor; }
    if (bi.id === "gatinho") { ctx.beginPath(); ctx.moveTo(lado * r * .85, -r * .35); ctx.lineTo(lado * r * .75, -r * 1.2); ctx.lineTo(lado * r * .15, -r * .85); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (bi.id === "sapinho") { ctx.beginPath(); ctx.arc(lado * r * .48, -r * .62, r * .42, 0, 7); ctx.fill(); ctx.stroke(); }
  };
  orelha(-1); orelha(1);
  if (bi.id === "pintinho") { ctx.beginPath(); ctx.moveTo(-6, -r + 2); ctx.quadraticCurveTo(-10, -r - 22, 2, -r - 16); ctx.quadraticCurveTo(10, -r - 26, 10, -r + 2); ctx.fill(); ctx.stroke(); }
  forma(); ctx.fill(); ctx.stroke();
  // listras que giram (só na bolota), mostram que ela rola
  if (bi.id === "bolota") { ctx.save(); forma(); ctx.clip(); ctx.rotate(gira); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 10; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * r * 1.6, 0, r * 1.25, 0, 7); ctx.stroke(); } ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6; }
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.ellipse(-r * .45, -r * .5, r * .18, r * .12, -.6, 0, 7); ctx.fill();
  // olhos
  const oy = bi.id === "sapinho" ? -r * .62 : -r * .15, ox = bi.id === "sapinho" ? r * .48 : r * .36;
  for (const k of [-1, 1]) {
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(k * ox + 4, oy, r * .27, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(k * ox + 4 + r * .08, oy + olhar * r * .1, r * .14, 0, 7); ctx.fill();
  }
  ctx.lineWidth = 5;
  // boca
  const by = bi.id === "sapinho" ? r * .25 : r * .38;
  if (bi.id === "pintinho") { ctx.fillStyle = "#ff8a1f"; ctx.beginPath(); ctx.moveTo(-8, by - 14); ctx.lineTo(16, by - 8); ctx.lineTo(-8, by); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (voando) { ctx.fillStyle = "#6b0c2c"; ctx.beginPath(); ctx.ellipse(4, by, r * .22, r * .2, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(4, by - r * .12, bi.id === "sapinho" ? r * .55 : r * .25, .3, Math.PI - .3); ctx.stroke(); }
  if (bi.id === "gatinho") { ctx.lineWidth = 3; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * r * .3, by - 6); ctx.lineTo(k * r * .95, by - 12); ctx.moveTo(k * r * .3, by); ctx.lineTo(k * r * .95, by + 2); ctx.stroke(); } }
  ctx.fillStyle = "rgba(255,90,140,.45)"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * r * .62, r * .2, r * .13, r * .08, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function estrela(x, y, t, giro) {
  g.save(); g.translate(x, y); g.rotate(giro); g.beginPath();
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? t * .45 : t; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = "#ffe500"; g.fill(); g.lineWidth = 5; g.stroke(); g.restore();
}
function desenha(t) {
  g.setTransform(esc, 0, 0, esc, 0, oy * esc); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK;
  const ceu = corDoCenario("ceu"); g.fillStyle = ceu; g.fillRect(0, -oy, W, H + oy); document.body.style.background = ceu;
  const espaco = CENARIOS[cenarioEm(P.x)].leve;
  // longe: sol (ou planeta) e nuvens/pontinhos devagar
  g.lineWidth = 6; g.fillStyle = espaco ? "#ffd21f" : "#ffe500"; const sy = 150 - oy * .4; g.beginPath(); g.arc(W - 120, sy, 46, 0, 7); g.fill(); g.stroke();
  if (espaco) { g.beginPath(); g.ellipse(W - 120, sy, 80, 18, -.3, 0, 7); g.stroke(); for (let k = 0; k < 30; k++) { g.fillStyle = "#fff"; g.fillRect(((k * 137 - camX * .1) % W + W) % W, (k * 71) % (380 + oy) - oy, 4, 4); } }
  else { g.fillStyle = "#fff"; g.lineWidth = 5; for (let k = 0; k < 4; k++) { const x = ((k * 330 - camX * .15) % (W + 300) + W + 300) % (W + 300) - 150, y = 90 + (k % 2) * 70 - oy * (.3 + k % 2 * .25); caminho(() => { g.ellipse(x, y, 60, 24, 0, 0, 7); }); } }
  // morros
  g.fillStyle = corDoCenario("morro"); g.lineWidth = 6; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, 360 + Math.sin((x + camX * .4) / 170) * 40 + Math.sin((x + camX * .4) / 61) * 10);
  g.lineTo(W, H); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(-camX, 0);
  const terra = corDoCenario("terra"), chao = corDoCenario("chao");
  // fundo dos buracos e camas elásticas
  for (const q of camas) {
    g.fillStyle = mistura(CENARIOS[cenarioEm(q.x0)].terra, "#160a2e", .35); g.fillRect(q.x0 - 14, CHAO + 40, q.x1 - q.x0 + 28, H);
    const y = q.y + q.amassa * 14, m = (q.x0 + q.x1) / 2;
    g.lineWidth = 6; g.beginPath(); g.moveTo(q.x0 + 10, y); g.lineTo(q.x0 + 4, H); g.moveTo(q.x1 - 10, y); g.lineTo(q.x1 - 4, H); g.stroke();
    g.fillStyle = "#ff1f6b"; caminho(() => { g.moveTo(q.x0, y - 8); g.quadraticCurveTo(m, y + q.amassa * 30, q.x1, y - 8); g.lineTo(q.x1, y + 8); g.quadraticCurveTo(m, y + 16 + q.amassa * 30, q.x0, y + 8); g.closePath(); });
  }
  for (const q of chaos) {
    const c = CENARIOS[cenarioEm(q.x0)];
    if (q.solo) { g.fillStyle = terra; g.lineWidth = 6; caminho(() => g.roundRect(q.x0, q.y, q.x1 - q.x0, H, [22, 22, 0, 0])); g.fillStyle = chao; caminho(() => g.roundRect(q.x0, q.y, q.x1 - q.x0, 30, 22)); }
    else { g.fillStyle = chao; g.lineWidth = 6; caminho(() => g.roundRect(q.x0, q.y, q.x1 - q.x0, 34, 17)); g.fillStyle = c.terra; g.fillRect(q.x0 + 18, q.y + 34, 10, 4); }
  }
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  for (const e of enfeites) { g.font = `${e.t}px sans-serif`; g.fillText(e.e, e.x, CHAO + 6); }
  for (const q of bandeiras) {
    g.lineWidth = 7; g.beginPath(); g.moveTo(q.x, CHAO); g.lineTo(q.x, CHAO - 210); g.stroke();
    const on = Math.sin(t / 250) * 8; g.fillStyle = "#ff1f6b"; caminho(() => { g.moveTo(q.x, CHAO - 210); g.quadraticCurveTo(q.x + 50, CHAO - 225 + on, q.x + 100, CHAO - 200 + on); g.lineTo(q.x, CHAO - 150); g.closePath(); });
    g.fillStyle = "#fff"; g.font = "34px sans-serif"; g.fillText("⭐", q.x + 40, CHAO - 168 + on / 2);
  }
  for (const q of pulas) { g.save(); g.translate(q.x, q.y); g.scale(1 + q.amassa * .25, 1 - q.amassa * .35); g.font = "84px sans-serif"; g.fillText(q.e, 0, 8); g.restore(); }
  for (const q of baloes) if (!q.pum) {
    const y = q.y + Math.sin(t / 600 + q.fase) * 10; g.lineWidth = 3; g.beginPath(); g.moveTo(q.x, y + 34); g.quadraticCurveTo(q.x - 10, y + 60, q.x, y + 84); g.stroke();
    g.lineWidth = 5; g.fillStyle = q.cor; caminho(() => g.ellipse(q.x, y, 28, 34, 0, 0, 7)); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(q.x - 9, y - 12, 6, 10, -.4, 0, 7); g.fill();
  }
  for (const s of estrelas) if (!s.pega) estrela(s.x, s.y + Math.sin(t / 300 + s.x) * 5, 24, Math.sin(t / 500 + s.x) * .25);
  g.fillStyle = "rgba(22,10,46,.2)"; const ch = Math.max(.3, 1 - (CHAO - P.y - P.r) / 300); if (P.y < CHAO) { g.beginPath(); g.ellipse(P.x, CHAO + 4, P.r * ch, 8 * ch, 0, 0, 7); g.fill(); }
  desenhaBicho(g, b(), P.x, P.y, P.r, P.achata, P.gira, P.vy < -400, Math.max(-1, Math.min(1, P.vy / 600)));
  for (const p of fx) {
    g.globalAlpha = Math.min(1, p.vida * 2);
    if (p.cor === "#ffe500") estrela(p.x, p.y, p.t * .9, p.vida * p.gira);
    else { g.fillStyle = p.cor; g.lineWidth = 3; caminho(() => g.arc(p.x, p.y, p.t * .7, 0, 7)); }
  }
  g.globalAlpha = 1; g.restore();
  // placar de estrelas, discreto
  g.font = `800 ${oy > 0 ? 40 : 30}px Rubik, sans-serif`; g.textAlign = "left"; g.textBaseline = "middle";
  const py = 100 * (tela.width / esc / W) - oy + (oy > 0 ? 20 : 0); estrela(W / 2 - 34, py, 20, 0); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = "#fff"; g.strokeText(S.estrelas, W / 2 - 6, py + 2); g.fillText(S.estrelas, W / 2 - 6, py + 2);
}

let antes = 0;
function quadro(t) {
  const dt = Math.min(.033, (t - antes) / 1000 || 0); antes = t;
  if (!Kit.telaAberta() && !document.hidden) passo(dt);
  desenha(t);
  if (comecou && !Kit.telaAberta() && performance.now() - Kit.mexeu > 9000 || !comecou && !Kit.telaAberta() && performance.now() - Kit.mexeu > 3000) { const d = $("dedo"); if (d.style.display !== "block") { d.style.display = "block"; } }
  requestAnimationFrame(quadro);
}

// ---------- escolher o bichinho ----------
function miniatura(i, tam = 120) {
  const c = document.createElement("canvas"); c.width = c.height = tam * 2; const x = c.getContext("2d"); x.scale(2, 2);
  desenhaBicho(x, BICHOS[i], tam / 2, tam / 2 + 8, tam * .3, 0, 0, false); return c;
}
Kit.inicia({ ajuda: "Toque em qualquer lugar para pular. Tocando no ar, pula de novo. Estrelas liberam bichinhos novos." });
Kit.tela("bichos", `<div class="lista" id="lista"></div>`);
const quem = Kit.botao("", "Trocar de bichinho", () => {
  $("lista").innerHTML = "";
  BICHOS.forEach((bi, i) => {
    const bt = document.createElement("button"); bt.className = liberado(i) ? "" : "preso"; bt.style.setProperty("--fundo", CENARIOS[i % 4].ceu);
    bt.setAttribute("aria-label", liberado(i) ? bi.id : `${bi.id}, faltam ${bi.pede - S.estrelas} estrelas`); bt.append(miniatura(i));
    if (!liberado(i)) bt.insertAdjacentHTML("beforeend", `<span class="falta">⭐ ${bi.pede - S.estrelas}</span>`);
    bt.onclick = () => { if (!liberado(i)) return Kit.naoPode(bt); S.quem = i; salva(); Kit.fecha(); sons.pop(); desenhaQuem(); P.achata = -.4; };
    $("lista").append(bt);
  });
  $("bichos").classList.add("show"); sons.abre();
});
quem.id = "quem";
const desenhaQuem = () => { quem.innerHTML = ""; const c = miniatura(S.quem, 40); c.style.width = c.style.height = "40px"; quem.append(c); };
desenhaQuem();
addEventListener("pagehide", salva); document.addEventListener("visibilitychange", () => { if (document.hidden) salva(); });
gera(); requestAnimationFrame(quadro);
