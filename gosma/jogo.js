"use strict";
// Regras do Gosmas! sem desenho (unidade = 1 casa), para o jogo e para a simulação de balanço (sim.js).
// Campo: COLS x ROWS casas, linha de defesa em y = 0, canhão acima dela. As gosmas sobem uma casa por rodada.
const COLS = 7, ROWS = 11, BR = 0.13;
const V0 = 6.9, GRAV = 7.7, VMAX = 12.3, REST = 0.75, TETO = -1.25; // casas/s, casas/s²
const RAD = { gosma: 0.42, pino: 0.17, bola: 0.24, chefe: 0.95, mola: 0.26, estrela: 0.3 };
const GRANDE = 2.2; // bola que volta a passar da linha amarela cresce esse tanto (só uma por vez)
const EXPLOSAO = 1.6; // raio da bola-bomba, em casas
const IMPULSO = 7.5; // velocidade com que a pedra-mola joga a bola
const CANHAO = { x: COLS / 2, y: -0.7 };

function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }
const ondasDaFase = s => Math.min(20, 9 + s);

function novaFase(fase, bolas, seed) {
  const G = { fase, bolas, vidas: 3, ondas: 0, total: ondasDaFase(fase), ents: [], voando: [], faltam: 0, tiro: 0, t: 0,
              estado: "mirar", estouradas: 0, rnd: rng(seed != null ? seed : fase * 7919 + 1) };
  // pedras-mola fixas: ficam nos cruzamentos da grade, nunca em cima do centro de uma gosma
  G.molas = [];
  for (let n = 0; G.molas.length < 3 && n < 100; n++) {
    const m = { x: 1 + Math.floor(G.rnd() * (COLS - 1)), y: 2 + Math.floor(G.rnd() * (ROWS - 3)), toque: 0 };
    if (G.molas.every(o => Math.hypot(o.x - m.x, o.y - m.y) >= 2)) G.molas.push(m);
  }
  for (let i = 0; i < 3; i++) { sobe(G, false); onda(G); }
  estrela(G);
  return G;
}

// estrela-bomba: uma por rodada, num cruzamento livre; a bola que pegar vira bomba
function estrela(G) {
  for (let n = 0; n < 50; n++) {
    const x = 1 + Math.floor(G.rnd() * (COLS - 1)), y = 2 + Math.floor(G.rnd() * (ROWS - 4));
    if (G.molas.every(m => m.x !== x || m.y !== y)) { G.estrela = { x, y }; return; }
  }
  G.estrela = null;
}

function dano(G, e, n, ev) {
  e.hp = Math.max(0, e.hp - n); e.toque = 1;
  ev.push({ tipo: "acerto", e });
  if (e.hp === 0) { G.estouradas++; ev.push({ tipo: "estourou", x: e.x, y: e.y, chefe: e.tipo === "chefe" }); }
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

function passo(G, dt, pressa = 1) {
  const ev = [];
  if (G.estado !== "voando") return ev;
  dt *= pressa; G.t += dt;
  if (G.faltam > 0 && (G.tiro -= dt) <= 0) {
    G.voando.push({ x: CANHAO.x, y: CANHAO.y, vx: G.dir.x * V0, vy: G.dir.y * V0, parada: 0 });
    G.faltam--; G.tiro = Math.min(0.15, 5 / G.bolas); // muitas bolas: saem mais juntas
  }
  const n = Math.max(1, Math.ceil(VMAX * dt / 0.06)), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const b of G.voando) {
      b.vy += GRAV * h;
      const v = Math.hypot(b.vx, b.vy);
      if (v > VMAX) { b.vx *= VMAX / v; b.vy *= VMAX / v; }
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.y > 0.5) b.desceu = true;
      if (b.desceu && b.y < 0 && !b.r && !G.voando.some(o => o.r)) { b.r = BR * GRANDE; ev.push({ tipo: "cresceu", x: b.x, y: b.y }); }
      const br = b.r || BR;
      const s = G.estrela;
      if (s && (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < (RAD.estrela + br) ** 2) { b.bomba = true; G.estrela = null; ev.push({ tipo: "bomba", x: s.x, y: s.y }); }
      if (b.x < br) { b.x = br; b.vx = Math.abs(b.vx) * 0.9; }
      if (b.x > COLS - br) { b.x = COLS - br; b.vx = -Math.abs(b.vx) * 0.9; }
      if (b.y < TETO + br) { b.y = TETO + br; b.vy = Math.abs(b.vy); }
      if (b.y > ROWS + br) { b.sai = true; continue; } // saiu por baixo
      for (const m of G.molas) { // bateu na pedra-mola: sai voando para um lado qualquer
        const dx = b.x - m.x, dy = b.y - m.y, r = RAD.mola + br;
        if (dx * dx + dy * dy >= r * r) continue;
        const a = Math.random() * 2 * Math.PI, v = Math.max(IMPULSO, Math.hypot(b.vx, b.vy));
        b.x = m.x + Math.cos(a) * r; b.y = m.y + Math.sin(a) * r;
        b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
        m.toque = 1; ev.push({ tipo: "mola", x: m.x, y: m.y });
      }
      for (const e of G.ents) {
        if (e.hp === 0) continue;
        const dx = b.x - e.x, dy = b.y - e.y, r = RAD[e.tipo] + br, d2 = dx * dx + dy * dy;
        if (d2 >= r * r) continue;
        if (e.tipo === "bola") { e.hp = 0; G.bolas++; ev.push({ tipo: "pegou", x: e.x, y: e.y }); continue; }
        const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
        b.x = e.x + nx * r; b.y = e.y + ny * r;
        if (vn >= 0) continue;
        const j = (Math.random() - 0.5) * 0.46; // um tiquinho de sorte, para não equilibrar em cima de nada
        b.vx -= (1 + REST) * vn * nx - ny * j; b.vy -= (1 + REST) * vn * ny + nx * j;
        if (e.tipo !== "pino" && -vn > 0.92) { // batida de leve (bola rolando) não conta
          dano(G, e, 1, ev);
          if (b.bomba) { // explode: tira metade das bolas de vida de tudo que estiver perto
            b.bomba = false; ev.push({ tipo: "explodiu", x: b.x, y: b.y });
            for (const o of G.ents) if (o.hp > 0 && o.tipo !== "pino" && o.tipo !== "bola" &&
              Math.hypot(o.x - b.x, o.y - b.y) < EXPLOSAO + RAD[o.tipo]) dano(G, o, Math.ceil(G.bolas / 2), ev);
          }
        }
      }
    }
    G.voando = G.voando.filter(b => !b.sai);
  }
  for (const b of G.voando) { // bola presa (parada num canto) some depois de um tempo
    b.parada = Math.hypot(b.vx, b.vy) < 1.15 ? b.parada + dt : 0;
    if (b.parada > 1) b.sai = true;
  }
  G.voando = G.voando.filter(b => !b.sai);
  G.ents = G.ents.filter(e => e.hp !== 0);
  if (G.t > 30) G.voando = []; // garantia: rodada nunca trava
  if (G.ondas >= G.total && !vivas(G)) { // estourou a última gosma: fase acaba na hora, sem esperar as bolas
    G.voando = []; G.faltam = 0; G.estado = "venceu"; ev.push({ tipo: "venceu" }); return ev;
  }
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
  G.estado = "mirar"; estrela(G);
  return ev;
}

if (typeof module !== "undefined") module.exports = { COLS, ROWS, BR, GRANDE, EXPLOSAO, V0, GRAV, RAD, CANHAO, novaFase, atirar, passo, ondasDaFase };
