"use strict";
// Ventilador: botões 0, 1, 2 e 3 que ficam afundados como os de verdade, hélice com embalo (demora para parar),
// barulho de motor e vento, e as coisas jogadas na frente voam na nossa direção. 3 modelos: mesa, coluna e teto.
const MODELOS = [{ id: "mesa", nome: "De mesa", pas: 4 }, { id: "coluna", nome: "De coluna", pas: 3 }, { id: "teto", nome: "De teto", pas: 5 }];
const CORES = [["#2f9bff", "#1c62b8"], ["#ff3b3b", "#b81c1c"], ["#62dd2c", "#3a9a12"], ["#ff5ab4", "#c22f80"], ["#a855ff", "#6f2bc2"], ["#ff8a1f", "#c45a00"], ["#ffe500", "#c9a400"]];
const VEL = [0, 8, 14, 21]; // rad/s de cada botão
const TIPOS = { // g: peso (para cima se negativo), ar: freio do ar, pega: quanto o vento leva, tam: tamanho
  papel: { g: .9, ar: 2, pega: 1.2, tam: .8 }, folha: { e: "🍃", g: .6, ar: 2.2, pega: 1.1, tam: 1 },
  pena: { e: "🪶", g: .3, ar: 3, pega: 1.4, tam: 1 }, flor: { e: "🌸", g: .7, ar: 2, pega: 1, tam: .9 },
  balao: { e: "🎈", g: -.3, ar: 1.6, pega: .8, tam: 1.5 }, bolha: { g: -.05, ar: 2.5, pega: 1, tam: .9 },
};
const PAPEIS = ["#ff3b3b", "#2f9bff", "#ffe500", "#62dd2c", "#ff5ab4", "#a855ff", "#fff"], INK = "#160a2e";
let S = { modelo: 0, cor: 0 };
try { Object.assign(S, JSON.parse(localStorage.ventilador || "{}")); } catch (_) {}
S.modelo = (S.modelo | 0) % MODELOS.length; S.cor = (S.cor | 0) % CORES.length;
const salva = () => { localStorage.ventilador = JSON.stringify(S); };

// est: o que muda a cada quadro (também serve para desenhar as miniaturas)
const est = { alvo: 0, vel: 0, ang: 0, giro: 0, oscila: false, osT: 0, yaw: 0, luz: true, L: 1, puxa: 0 };
let itens = [], ares = [], G = null;
const cv = $("c"), ctx = cv.getContext("2d");
const persp = z => 1 / (.25 + .75 * z); // z = 1 no ventilador, 0 na nossa cara

// ---------- onde fica cada coisa ----------
function geoPara(m, w, top, bottom) {
  const av = bottom - top, cx = w / 2;
  if (m === "teto") { const R = Math.min(w * .46, av * .44); return { m, R, cx, cy: top + av * .44 }; }
  const k = m === "mesa" ? 3.15 : 3.75, R = Math.min(w * .4, av / k), cy = top + (av - k * R) / 2 + R * 1.02, baseY = cy + (k - 1.4) * R;
  return { m, R, cx, cy, baseY, chao: baseY + R * .3 };
}
function mede() {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, p = $("painel").getBoundingClientRect();
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const deLado = p.height > p.width; // deitado: painel na direita, o ventilador usa a altura toda
  G = geoPara(MODELOS[S.modelo].id, deLado ? p.left : W, deLado ? 12 : 78, deLado ? H - 50 : p.top - 10);
  G.W = W; G.H = H;
}

// ---------- desenho ----------
function fundo(c, g, w, h) {
  if (g.m === "teto") { // forro visto de baixo: escuro, e clareia com a luz acesa
    c.fillStyle = "#2b1f66"; c.fillRect(0, 0, w, h);
    c.globalAlpha = est.L; c.fillStyle = "#ffcf3f"; c.fillRect(0, 0, w, h); c.globalAlpha = 1; return;
  }
  c.fillStyle = "#ffcf3f"; c.fillRect(0, 0, w, h);
  const y = g.baseY + g.R * .22; c.fillStyle = "#ff7a45"; c.fillRect(0, y, w, h - y);
  c.fillStyle = INK; c.fillRect(0, y - 3, w, 5);
}
function contorna(c, lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
function pe(c, g, [cor, esc]) {
  const { cx, cy, R, baseY } = g;
  if (g.m === "mesa") {
    c.beginPath(); c.rect(cx - R * .08, cy, R * .16, baseY - cy); c.fillStyle = esc; c.fill(); contorna(c, R * .035);
    c.beginPath(); c.roundRect(cx - R * .8, baseY, R * 1.6, R * .34, R * .12); c.fillStyle = cor; c.fill(); contorna(c, R * .04);
    for (let i = 0; i < 4; i++) { // os 4 botõezinhos da base, o ligado fica afundado
      c.beginPath(); c.roundRect(cx - R * .55 + i * R * .29, baseY - R * (i === est.alvo ? .02 : .09), R * .22, R * .12, R * .04);
      c.fillStyle = ["#ff3b3b", "#62dd2c", "#ffe500", "#ff8a1f"][i]; c.fill(); contorna(c, R * .025);
    }
  } else {
    c.beginPath(); c.ellipse(cx, baseY + R * .14, R * .75, R * .17, 0, 0, Math.PI * 2); c.fillStyle = cor; c.fill(); contorna(c, R * .04);
    c.beginPath(); c.rect(cx - R * .05, cy, R * .1, baseY + R * .1 - cy); c.fillStyle = esc; c.fill(); contorna(c, R * .03);
    c.beginPath(); c.roundRect(cx - R * .17, cy + R * 1.15, R * .34, R * .5, R * .08); c.fillStyle = cor; c.fill(); contorna(c, R * .03);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx + (i === est.alvo ? R * .02 : 0), cy + R * (1.24 + i * .11), R * .04, 0, Math.PI * 2); c.fillStyle = ["#ff3b3b", "#62dd2c", "#ffe500", "#ff8a1f"][i]; c.fill(); contorna(c, R * .015); }
  }
}
// pás: girando rápido viram um borrão macio (várias cópias fraquinhas), nunca um pisca-pisca
function pas(c, g, [, esc], dt) {
  const { R } = g, n = MODELOS[S.modelo].pas, f = est.vel / VEL[3], varre = est.vel * dt;
  const copias = Math.max(1, Math.min(10, Math.ceil(varre / .05))), A = .95 - f * .4, a = 1 - Math.pow(1 - A, 1 / copias);
  if (f > .05) { c.beginPath(); c.arc(0, 0, R * (g.m === "teto" ? .97 : .86), 0, Math.PI * 2); c.globalAlpha = f * .3; c.fillStyle = esc; c.fill(); }
  c.fillStyle = esc;
  for (let k = 0; k < copias; k++) for (let i = 0; i < n; i++) {
    c.save(); c.rotate(est.ang - varre * k / copias + i * Math.PI * 2 / n); c.beginPath();
    if (g.m === "teto") c.roundRect(R * .2, -R * .11, R * .78, R * .22, R * .09);
    else { c.moveTo(R * .12, -R * .05); c.bezierCurveTo(R * .4, -R * .42, R * .9, -R * .3, R * .86, 0); c.bezierCurveTo(R * .84, R * .22, R * .45, R * .2, R * .12, R * .05); c.closePath(); }
    c.globalAlpha = a; c.fill();
    if (copias === 1) { c.globalAlpha = 1; contorna(c, R * .025); }
    c.restore();
  }
  c.globalAlpha = 1;
}
function cabeca(c, g, cores, dt) {
  const { cx, cy, R } = g, [cor] = cores, s = Math.sin(est.yaw);
  c.save(); c.translate(cx, cy);
  c.beginPath(); c.arc(-s * R * .5, 0, R * .42, 0, Math.PI * 2); c.fillStyle = cor; c.fill(); contorna(c, R * .04); // motor, aparece atrás quando vira
  c.translate(s * R * .08, 0); c.scale(Math.cos(est.yaw), 1);
  pas(c, g, cores, dt);
  c.beginPath(); c.arc(0, 0, R * .13, 0, Math.PI * 2); c.fillStyle = cores[1]; c.fill(); contorna(c, R * .025);
  // grade
  c.lineWidth = Math.max(1.5, R * .016); c.strokeStyle = INK; c.globalAlpha = .85; c.beginPath();
  for (const r of [.32, .58, .8]) { c.moveTo(R * r, 0); c.arc(0, 0, R * r, 0, Math.PI * 2); }
  for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; c.moveTo(Math.cos(a) * R * .2, Math.sin(a) * R * .2); c.lineTo(Math.cos(a) * R * .96, Math.sin(a) * R * .96); }
  c.stroke(); c.globalAlpha = 1;
  c.beginPath(); c.arc(0, 0, R * .96, 0, Math.PI * 2); contorna(c, R * .07);
  c.beginPath(); c.arc(0, 0, R * .96, 0, Math.PI * 2); c.strokeStyle = cor; c.lineWidth = R * .03; c.stroke();
  c.beginPath(); c.arc(0, 0, R * .17, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); contorna(c, R * .03);
  c.beginPath(); c.arc(0, 0, R * .08, 0, Math.PI * 2); c.fillStyle = cor; c.fill();
  c.restore();
}
function teto(c, g, cores, dt) {
  const { cx, cy, R } = g, [cor] = cores;
  if (est.L > .01) { // brilho da lâmpada, aparece e some devagar
    const r = c.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.4); r.addColorStop(0, `rgba(255,255,220,${.7 * est.L})`); r.addColorStop(1, "rgba(255,255,220,0)");
    c.fillStyle = r; c.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8);
  }
  c.beginPath(); c.arc(cx, cy, R * .36, 0, Math.PI * 2); c.fillStyle = cor; c.fill(); contorna(c, R * .03);
  c.save(); c.translate(cx, cy); pas(c, g, cores, dt); c.restore();
  c.beginPath(); c.arc(cx, cy, R * .24, 0, Math.PI * 2); c.fillStyle = cor; c.fill(); contorna(c, R * .03);
  c.beginPath(); c.arc(cx, cy, R * .17, 0, Math.PI * 2);
  c.fillStyle = est.L > .5 ? "#fff6a8" : "#c9c2e0"; c.fill(); contorna(c, R * .025);
  // cordinha de puxar
  const y = cy + R * (.95 + .12 * est.puxa);
  c.beginPath(); c.moveTo(cx, cy + R * .17); c.lineTo(cx, y); c.lineWidth = Math.max(2, R * .015); c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.ellipse(cx, y + R * .05, R * .05, R * .08, 0, 0, Math.PI * 2); c.fillStyle = cores[1]; c.fill(); contorna(c, R * .02);
}
function ventilador(c, g, dt) {
  const cores = CORES[S.cor];
  if (g.m === "teto") return teto(c, g, cores, dt);
  pe(c, g, cores); cabeca(c, g, cores, dt);
}

// ---------- vento ----------
// aceleração do vento num ponto (x, y no plano do ventilador, z de 1 no ventilador a 0 na nossa cara)
function vento(x, y, z) {
  const f = est.vel / VEL[3], { cx, cy, R } = G; if (f < .03) return [0, 0, 0];
  if (G.m === "teto") { // gira em volta e desce até nós
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, alc = R * 2.4; if (d > alc) return [0, 0, 0];
    const q = f * (1 - d / alc);
    return [(-dy * 2.2 + dx * .3) / d * R * q, (dx * 2.2 + dy * .3) / d * R * q, -1.1 * q];
  }
  const s = Math.sin(est.yaw), meio = cx + s * (1 - z) * R * 2.5, d = Math.hypot(x - meio, (y - cy) * .45), alc = R * (1.05 + (1 - z) * 1.3);
  if (d > alc) return [0, 0, 0];
  const q = f * (1 - .5 * d / alc);
  return [s * R * 3 * q, -R * 1.4 * q, -1.5 * Math.cos(est.yaw) * q]; // vem para a frente e levanta
}
let ultimoFu = 0;
function passou(p) { // chegou na nossa cara
  const t = performance.now(); if (t - ultimoFu < 200) return; ultimoFu = t;
  if (p.k === "bolha") tom(700, 1500, .05, 0, "sine", .12); else chiado(1300, .22, 0, .1);
}
function mexe(dt) {
  const { R, cx, cy } = G;
  itens = itens.filter(p => {
    const t = TIPOS[p.k], [ax, ay, az] = vento(p.x, p.y, p.z), q = Math.hypot(ax, ay) / R;
    p.vx += (ax * t.pega + (Math.random() - .5) * R * 6 * q) * dt;
    p.vy += (ay * t.pega + (Math.random() - .5) * R * 6 * q + (G.m === "teto" ? 0 : t.g * R)) * dt;
    p.vz += (az * t.pega - (G.m === "teto" ? t.g * .12 : 0)) * dt;
    const k = Math.exp(-t.ar * dt); p.vx *= k; p.vy *= k; p.vz *= k;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.rot += p.vr * dt * (1 + q * 3); p.flip += dt * (1.5 + q * 10 + Math.abs(p.vy) / R);
    if (p.z > .97) { p.z = .97; p.vz = Math.min(0, p.vz); }
    const pp = persp(p.z);
    if (G.m !== "teto") {
      if (p.y > G.chao) { p.y = G.chao; p.vy = Math.min(0, p.vy); p.vx *= .9; p.vz *= .9; p.flip = Math.round(p.flip / Math.PI) * Math.PI; }
      const topo = cy - (cy - 40) / pp; if (p.y < topo) { p.y = topo; p.vy = Math.max(0, p.vy); }
    }
    const sx = cx + (p.x - cx) * pp, sy = cy + (p.y - cy) * pp;
    if (p.z < .07) { passou(p); return false; }
    return Math.abs(sx - G.W / 2) < G.W * 1.2 && sy > -G.H * .5 && sy < G.H * 1.5;
  });
  // fiapos de vento: linhas brancas que saem do ventilador e vêm até nós
  const f = est.vel / VEL[3];
  for (let n = f * 45 * dt; n > 0; n--) if (Math.random() < n && ares.length < 70) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R * .85;
    ares.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, z: .98, vz: 0 });
  }
  ares = ares.filter(p => {
    p.sx0 = cx + (p.x - cx) * persp(p.z); p.sy0 = cy + (p.y - cy) * persp(p.z);
    const [ax, ay, az] = vento(p.x, p.y, Math.min(p.z, .99));
    p.x += ax * dt * .35; p.y += ay * dt * (G.m === "teto" ? .35 : .05); p.z += (az * .5 - .15) * dt;
    return p.z > .1;
  });
}
const figuras = {};
function figura(e) {
  if (!figuras[e]) {
    const o = document.createElement("canvas"); o.width = o.height = 96; const x = o.getContext("2d");
    x.font = `76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 48, 54);
    figuras[e] = o;
  }
  return figuras[e];
}
function desenhaItens(c) {
  const { R, cx, cy } = G;
  c.lineCap = "round";
  for (const p of ares) {
    const pp = persp(p.z), sx = cx + (p.x - cx) * pp, sy = cy + (p.y - cy) * pp;
    c.globalAlpha = .55 * Math.sin(Math.PI * Math.min(1, (1 - p.z) / .9)); c.strokeStyle = "#fff"; c.lineWidth = 1.5 + pp * 1.5;
    c.beginPath(); c.moveTo(p.sx0, p.sy0); c.lineTo(sx + (sx - p.sx0) * 2, sy + (sy - p.sy0) * 2); c.stroke();
  }
  itens.sort((a, b) => b.z - a.z);
  for (const p of itens) {
    const t = TIPOS[p.k], pp = persp(p.z), sx = cx + (p.x - cx) * pp, sy = cy + (p.y - cy) * pp, s = R * .17 * pp * t.tam;
    c.globalAlpha = Math.min(1, (p.z - .07) / .12); c.save(); c.translate(sx, sy); c.rotate(p.rot);
    if (p.k === "papel") { c.scale(1, Math.cos(p.flip)); c.fillStyle = p.cor; c.fillRect(-s * .6, -s * .4, s * 1.2, s * .8); c.lineWidth = Math.max(1.5, s * .07); c.strokeStyle = INK; c.strokeRect(-s * .6, -s * .4, s * 1.2, s * .8); }
    else if (p.k === "bolha") {
      c.beginPath(); c.arc(0, 0, s * .6, 0, Math.PI * 2); c.fillStyle = "rgba(170,235,255,.35)"; c.fill(); c.lineWidth = Math.max(1.5, s * .06); c.strokeStyle = "#fff"; c.stroke();
      c.beginPath(); c.arc(-s * .2, -s * .22, s * .12, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill();
    } else { if (p.k !== "balao") c.scale(1, .55 + .45 * Math.abs(Math.cos(p.flip))); c.drawImage(figura(t.e), -s, -s, s * 2, s * 2); }
    c.restore();
  }
  c.globalAlpha = 1;
}

// ---------- coisas para jogar na frente ----------
const VEZ = ["papel", "folha", "pena", "bolha", "flor", "papel", "balao", "folha"]; let vez = 0;
function joga(k, x, y, z, n) {
  const { R } = G;
  for (let i = 0; i < n; i++) itens.push({ k, x: x + (Math.random() - .5) * R * .35, y: y + (Math.random() - .5) * R * .3, z: z + (Math.random() - .5) * .08,
    vx: (Math.random() - .5) * R, vy: -R * (.4 + Math.random() * .8), vz: 0, rot: Math.random() * 6, vr: (Math.random() - .5) * 6, flip: Math.random() * 6, cor: PAPEIS[Math.random() * PAPEIS.length | 0] });
  if (itens.length > 80) itens.splice(0, itens.length - 80);
}
function arruma() { // começo de cada modelo: papel picado no chão (ou balões no forro)
  itens = []; ares = []; const { R, cx, cy } = G;
  if (G.m === "teto") { for (let i = 0; i < 4; i++) joga("balao", cx + Math.cos(i * 1.6 + .5) * R * 1.3, cy + Math.sin(i * 1.6 + .5) * R * 1.3, .95, 1); return; }
  for (let i = 0; i < 14; i++) joga("papel", cx + (Math.random() - .5) * R * 2.2, G.chao, .82 + Math.random() * .15, 1);
  itens.forEach(p => { p.vy = 0; p.vx = 0; });
}
cv.addEventListener("pointerdown", e => {
  if (Kit.telaAberta()) return; Kit.mexeu = performance.now(); fimDica();
  const { R, cx, cy } = G;
  if (G.m === "teto" && Math.hypot(e.clientX - cx, e.clientY - (cy + R * 1.05)) < R * .2 + 24) return puxa();
  const k = VEZ[vez++ % VEZ.length], z = G.m === "teto" ? .85 : .8, pp = persp(z);
  joga(k, cx + (e.clientX - cx) / pp, cy + (e.clientY - cy) / pp, z, k === "balao" ? 1 : k === "bolha" ? 5 : 6);
  sons.pop();
});

// ---------- botões ----------
const clique = () => { chiado(2600, .03, 0, .5); tom(190, 120, .05, 0, "square", .07); };
function liga(v) {
  est.alvo = v; Kit.mexeu = performance.now(); fimDica(); clique();
  document.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("baixo", +b.dataset.v === v));
}
function puxa() { liga((est.alvo + 1) % 4); est.puxa = 1; }
document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => liga(+b.dataset.v));
function desenhaExtra() {
  const b = $("extra"), teto = MODELOS[S.modelo].id === "teto";
  b.textContent = teto ? "💡" : "↔️"; b.setAttribute("aria-label", teto ? "Acender a luz" : "Virar de um lado para o outro");
  b.classList.toggle("baixo", teto ? est.luz : est.oscila);
}
$("extra").onclick = () => {
  Kit.mexeu = performance.now(); clique();
  if (MODELOS[S.modelo].id === "teto") est.luz = !est.luz; else est.oscila = !est.oscila;
  desenhaExtra();
};

// ---------- som contínuo: zumbido do motor + chiado do vento, crescem com a velocidade ----------
let motor = null;
function somMotor() {
  const a = Kit.audio; if (!a) return;
  if (!motor || motor.a !== a) {
    const hum = a.createOscillator(), humF = a.createBiquadFilter(), humG = a.createGain();
    hum.type = "sawtooth"; humF.type = "lowpass"; humF.frequency.value = 240; humG.gain.value = 0;
    hum.connect(humF).connect(humG).connect(Kit.saida); hum.start();
    const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ar = a.createBufferSource(), arF = a.createBiquadFilter(), arG = a.createGain();
    ar.buffer = b; ar.loop = true; arF.type = "lowpass"; arG.gain.value = 0;
    ar.connect(arF).connect(arG).connect(Kit.saida); ar.start();
    motor = { a, hum, humG, arF, arG };
  }
  const f = est.vel / VEL[3], liga = Kit.ligado ? 1 : 0, t = a.currentTime;
  motor.hum.frequency.setTargetAtTime(45 + f * 70, t, .1);
  motor.humG.gain.setTargetAtTime(liga * .06 * Math.min(1, f * 4), t, .1);
  motor.arF.frequency.setTargetAtTime(250 + f * 1300, t, .1);
  motor.arG.gain.setTargetAtTime(liga * .3 * f, t, .1);
}

// ---------- quadro a quadro ----------
let antes = performance.now();
function quadro(agora) {
  const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
  const alvo = VEL[est.alvo], sobe = alvo > est.vel;
  est.vel += (alvo - est.vel) * (1 - Math.exp(-dt * (sobe ? 1.1 : .45))); // acelera em ~2 s, para devagar em ~6 s
  if (est.vel < .05 && !alvo) est.vel = 0;
  est.ang = (est.ang + est.vel * dt) % (Math.PI * 2);
  if (est.oscila && est.vel > 2) { est.osT += dt * .8; est.yaw = .7 * Math.sin(est.osT); }
  est.L += ((est.luz ? 1 : 0) - est.L) * (1 - Math.exp(-dt * 4));
  est.puxa = Math.max(0, est.puxa - dt * 4);
  mexe(dt);
  fundo(ctx, G, G.W, G.H); ventilador(ctx, G, dt); desenhaItens(ctx);
  somMotor();
  requestAnimationFrame(quadro);
}

// ---------- telas: modelos e cor ----------
Kit.inicia({ ajuda: "Os botões 0, 1, 2 e 3 ligam o ventilador; o último faz ele virar de um lado para o outro (ou acende a luz no de teto, que também liga puxando a cordinha). Tocar na tela joga papel, folhas, penas, bolhas e balões na frente do vento." });
Kit.tela("modelos", `<div class="lista" id="lista"></div>`);
Kit.botao("🎨", "Trocar a cor", () => { S.cor = (S.cor + 1) % CORES.length; salva(); sons.magia(); });
Kit.botao("🌀", "Trocar de ventilador", () => {
  $("lista").innerHTML = "";
  MODELOS.forEach((m, i) => {
    const b = document.createElement("button"), c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = 240; const g = geoPara(m.id, 240, 14, 226), salvo = { ...est };
    Object.assign(est, { vel: 0, yaw: 0, L: 1, puxa: 0, ang: .4 }); const sm = S.modelo; S.modelo = i;
    fundo(x, g, 240, 240); ventilador(x, g, 0); S.modelo = sm; Object.assign(est, salvo);
    b.append(c); b.insertAdjacentHTML("beforeend", `<span class="falta">${m.nome}</span>`); b.setAttribute("aria-label", "Ventilador " + m.nome.toLowerCase());
    b.onclick = () => { S.modelo = i; salva(); Kit.fecha(); mede(); arruma(); desenhaExtra(); sons.abre(); };
    $("lista").append(b);
  });
  $("modelos").classList.add("show"); sons.abre();
});
Kit.aoComecar = () => { Kit.mexeu = performance.now(); };

// ---------- mãozinha: mostra o botão 1 enquanto ele não foi ligado ----------
function fimDica() { $("dedo").style.display = "none"; }
setInterval(() => {
  if (est.alvo || Kit.telaAberta() || performance.now() - Kit.mexeu < 5000) return;
  const r = document.querySelector('[data-v="1"]').getBoundingClientRect(), d = $("dedo");
  d.style.display = "block"; d.style.left = r.left + r.width * .2 + "px"; d.style.top = r.top - r.height * .2 + "px";
}, 1000);

addEventListener("resize", () => { mede(); arruma(); });
mede(); arruma(); desenhaExtra(); requestAnimationFrame(quadro);
