"use strict";
// Regras do Gosmas! sem desenho (unidade = 1 casa), para o jogo e para a simulação de balanço (sim.js).
// Campo: COLS x ROWS casas, linha de defesa em y = 0, canhão acima dela. As gosmas sobem uma casa por rodada.
const COLS = 7, ROWS = 11, BR = 0.13, SPD = 15;
const RAD = { gosma: 0.42, pino: 0.17, bola: 0.24, chefe: 0.95 };
const CANHAO = { x: COLS / 2, y: -0.7 };

function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }
const ondasDaFase = s => Math.min(20, 9 + s);

function novaFase(fase, bolas, seed) {
  const G = { fase, bolas, vidas: 3, ondas: 0, total: ondasDaFase(fase), ents: [], voando: [], faltam: 0, tiro: 0, t: 0,
              estado: "mirar", estouradas: 0, rnd: rng(seed != null ? seed : fase * 7919 + 1) };
  for (let i = 0; i < 3; i++) { sobe(G, false); onda(G); }
  return G;
}

// força da gosma acompanha as bolas que o jogador tem e a fase
function vida(G, mult) {
  return Math.max(1, Math.round(G.bolas * Math.min(1.5, 0.75 + 0.045 * G.fase) * (0.6 + G.rnd() * 0.8) * mult));
}

function onda(G) {
  G.ondas++;
  if (G.ondas === G.total) { // última onda: o chefão, ocupando 2x2
    const hp = vida(G, 6);
    G.ents.push({ tipo: "chefe", x: COLS / 2, y: ROWS - 1, hp, max: hp });
    return;
  }
  const cols = [...Array(COLS).keys()].sort(() => G.rnd() - 0.5);
  const n = Math.min(6, 2 + Math.floor(G.rnd() * 3) + Math.min(1, Math.floor(G.fase / 6)));
  const pinos = Math.floor(G.rnd() * 3);
  let k = 0;
  for (; k < n && k < cols.length; k++) {
    const hp = vida(G, G.rnd() < 0.1 ? 2 : 1);
    G.ents.push({ tipo: "gosma", x: cols[k] + 0.5, y: ROWS - 0.5, hp, max: hp });
  }
  if (G.rnd() < 0.75 && k < cols.length) G.ents.push({ tipo: "bola", x: cols[k++] + 0.5, y: ROWS - 0.5 });
  for (let p = 0; p < pinos && k < cols.length; p++) G.ents.push({ tipo: "pino", x: cols[k++] + 0.5, y: ROWS - 0.5 });
}

// tudo sobe uma casa; gosma que passa da linha morde (chefão morde 3)
function sobe(G, morde = true) {
  const ev = [];
  for (const e of G.ents) e.y -= 1;
  G.ents = G.ents.filter(e => {
    if (e.y > 0) return true;
    if (morde && (e.tipo === "gosma" || e.tipo === "chefe")) {
      G.vidas -= e.tipo === "chefe" ? 3 : 1; ev.push({ tipo: "mordida", x: e.x });
    }
    return false;
  });
  return ev;
}

function atirar(G, ang) { // ang em radianos, 0 = direita, PI/2 = para baixo
  if (G.estado !== "mirar") return;
  const a = Math.max(0.17, Math.min(Math.PI - 0.17, ang));
  G.dir = { x: Math.cos(a), y: Math.sin(a) };
  G.faltam = G.bolas; G.tiro = 0; G.t = 0; G.estado = "voando";
}

function endireita(b) { // nunca deixa a bola andar quase na horizontal (ficaria quicando para sempre)
  if (Math.abs(b.vy) < 0.25) { b.vy = b.vy < 0 ? -0.25 : 0.25; const l = Math.hypot(b.vx, b.vy); b.vx /= l; b.vy /= l; }
}

function passo(G, dt, pressa = 1) {
  const ev = [];
  if (G.estado !== "voando") return ev;
  G.t += dt;
  const v = SPD * pressa * (G.t > 8 ? 2.5 : 1);
  if (G.faltam > 0 && (G.tiro -= dt) <= 0) {
    G.voando.push({ x: CANHAO.x, y: CANHAO.y, vx: G.dir.x, vy: G.dir.y }); G.faltam--; G.tiro = Math.min(0.075, 3 / G.bolas) / pressa; // muitas bolas: saem mais juntas
  }
  const n = Math.max(1, Math.ceil(v * dt / 0.08)), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const b of G.voando) {
      b.x += b.vx * v * h; b.y += b.vy * v * h;
      let bateu = false;
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx); bateu = true; }
      if (b.x > COLS - BR) { b.x = COLS - BR; b.vx = -Math.abs(b.vx); bateu = true; }
      if (b.y > ROWS - BR) { b.y = ROWS - BR; b.vy = -Math.abs(b.vy); bateu = true; }
      for (const e of G.ents) {
        if (e.hp === 0) continue;
        const dx = b.x - e.x, dy = b.y - e.y, r = RAD[e.tipo] + BR, d2 = dx * dx + dy * dy;
        if (d2 >= r * r) continue;
        if (e.tipo === "bola") { e.hp = 0; G.bolas++; ev.push({ tipo: "pegou", x: e.x, y: e.y }); continue; }
        const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
        b.x = e.x + nx * r; b.y = e.y + ny * r; bateu = true;
        if (e.tipo !== "pino") {
          e.hp--; e.toque = 1;
          ev.push({ tipo: "acerto", e });
          if (e.hp <= 0) { e.hp = 0; G.estouradas++; ev.push({ tipo: "estourou", x: e.x, y: e.y, chefe: e.tipo === "chefe" }); }
        }
      }
      if (bateu) endireita(b);
      if (b.y < 0 && b.vy < 0) b.volta = true;
    }
    G.voando = G.voando.filter(b => !b.volta);
  }
  G.ents = G.ents.filter(e => e.hp !== 0);
  if (G.t > 30) G.voando = []; // garantia: rodada nunca trava
  if (G.faltam === 0 && G.voando.length === 0) ev.push(...fimDaRodada(G));
  return ev;
}

function vivas(G) { return G.ents.some(e => e.tipo === "gosma" || e.tipo === "chefe"); }

function fimDaRodada(G) {
  if (G.ondas >= G.total && !vivas(G)) { G.estado = "venceu"; return [{ tipo: "venceu" }]; }
  const ev = sobe(G);
  if (G.vidas <= 0) { G.vidas = 0; G.estado = "perdeu"; return ev.concat({ tipo: "perdeu" }); }
  if (G.ondas < G.total) onda(G);
  if (G.ondas >= G.total && !vivas(G)) { G.estado = "venceu"; return ev.concat({ tipo: "venceu" }); }
  G.estado = "mirar";
  return ev;
}

if (typeof module !== "undefined") module.exports = { COLS, ROWS, BR, RAD, CANHAO, novaFase, atirar, passo, ondasDaFase };
