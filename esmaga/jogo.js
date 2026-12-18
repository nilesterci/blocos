"use strict";
// Esmaga-Bolinhas!: física e regras, sem tela (usado pelo index.html e pelo sim.js).
// Caixa 100 x 160 (y para baixo). Duas engrenagens giram puxando as bolinhas para o meio; cada uma que passa no vão vira duas.
// Embaixo, um chão em telhado (Λ) leva as bolinhas para os lados, onde elevadores sobem com elas e soltam em cima de novo.
// Acima de MAXB bolinhas na tela, em vez de nascer outra, a que passou dobra de valor (o total continua crescendo).
const BW = 100, BH = 160, BR = 1.5, G = 220, MAXB = 450;
const ROL = [{ x: 30, y: 58, r: 18, w: 2.2 }, { x: 70, y: 58, r: 18, w: -2.2 }]; // w > 0: gira no sentido do relógio (o topo vai para a direita)
const PICO = [50, 138], BASE = 152, ELEV = 6, TOPO = 12;
const SEGS = [ // chão em telhado e rampas de cima que levam ao meio
  [0, BASE, PICO[0], PICO[1]], [PICO[0], PICO[1], BW, BASE],
  [ELEV, 16, 20, 26], [BW - ELEV, 16, BW - 20, 26],
];
const CORES = 6;

function nova(x, y, w = 1, rnd = Math.random) { return { x, y, px: x, py: y, w, c: Math.floor(rnd() * CORES), passou: false, sobe: false }; }
function novo(rnd = Math.random) {
  const W = { bolas: [], total: 0, ang: 0 };
  for (let i = 0; i < 10; i++) W.bolas.push(nova(15 + i * 7, 130, 1, rnd));
  W.total = 10; return W;
}
const soma = W => W.bolas.reduce((s, b) => s + b.w, 0);

const chao = x => BASE - (BASE - PICO[1]) * Math.max(0, 1 - Math.abs(x - PICO[0]) / PICO[0]);
// empurra a bolinha para fora de um segmento
function segmento(b, [x1, y1, x2, y2]) {
  const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy)));
  const qx = x1 + dx * t, qy = y1 + dy * t, ex = b.x - qx, ey = b.y - qy, d = Math.hypot(ex, ey);
  if (d >= BR || d < 1e-9) return;
  const nx = ex / d, ny = ey / d; b.x = qx + nx * BR; b.y = qy + ny * BR;
}

// um passo; devolve quantas bolinhas passaram no vão (para som)
function passo(W, dt, rnd = Math.random) {
  W.ang += dt;
  const L = W.bolas; let esmagou = 0;
  for (const b of L) {
    if (b.sobe) { // elevador: sobe reto encostado na parede
      b.x = b.x < BW / 2 ? ELEV / 2 : BW - ELEV / 2; b.y -= 70 * dt; b.px = b.x; b.py = b.y + 70 * dt;
      if (b.y < TOPO) { b.sobe = false; b.passou = false; b.px = b.x - (b.x < BW / 2 ? 1 : -1) * 45 * dt; } // solta para dentro
      continue;
    }
    let vx = (b.x - b.px) * .995, vy = (b.y - b.py) * .995 + G * dt * dt;
    const v = Math.hypot(vx, vy); if (v > 1.2) { vx *= 1.2 / v; vy *= 1.2 / v; } // teto: não atravessa chão nem rampa
    b.px = b.x; b.py = b.y; b.x += vx; b.y += vy;
  }
  // colisões entre bolinhas: grade de casas de 2*BR
  const C = 2 * BR, grade = new Map();
  L.forEach((b, i) => { if (b.sobe) return; const k = Math.floor(b.x / C) * 1000 + Math.floor(b.y / C); (grade.get(k) || grade.set(k, []).get(k)).push(i); });
  for (let it = 0; it < 2; it++) {
    for (const b of L) {
      if (b.sobe) continue;
      const gx = Math.floor(b.x / C), gy = Math.floor(b.y / C);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const lista = grade.get((gx + ox) * 1000 + gy + oy); if (!lista) continue;
        for (const j of lista) {
          const o = L[j]; if (o === b || o.sobe) continue;
          const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 >= 4 * BR * BR || d2 < 1e-12) continue;
          const d = Math.sqrt(d2), p = (2 * BR - d) / d * .5;
          b.x -= dx * p * .5; b.y -= dy * p * .5; o.x += dx * p * .5; o.y += dy * p * .5;
        }
      }
    }
    for (const b of L) {
      if (b.sobe) continue;
      for (const r of ROL) { // engrenagem: empurra para fora e arrasta junto com a superfície que gira
        const dx = b.x - r.x, dy = b.y - r.y, d = Math.hypot(dx, dy), m = r.r + BR;
        if (d < m && d > 1e-9) {
          const nx = dx / d, ny = dy / d; b.x = r.x + nx * m; b.y = r.y + ny * m;
          const tx = -ny * r.w * m * dt, ty = nx * r.w * m * dt; // deslocamento da superfície neste passo
          b.px = b.x - (b.x - b.px) * .75 - tx * .25; b.py = b.y - (b.y - b.py) * .75 - ty * .25; // atrito: a bolinha vai junto com a superfície
        }
      }
      for (const s of SEGS) segmento(b, s);
      const piso = chao(b.x) - BR; if (b.y > piso) b.y = piso; // o chão segura por altura: nunca fica bolinha embaixo dele
      if (b.x < BR) b.x = BR; else if (b.x > BW - BR) b.x = BW - BR;
      if (b.y < BR) b.y = BR; if (b.y > BH - BR) b.y = BH - BR;
    }
  }
  // passou no vão entre as engrenagens: vira duas
  const nasc = [];
  for (const b of L) {
    if (b.sobe) continue;
    if (!b.passou && b.y > ROL[0].y && b.y < ROL[0].y + 6 && Math.abs(b.x - BW / 2) < 4) {
      b.passou = true; esmagou++; W.total += b.w;
      if (L.length + nasc.length < MAXB) { const n = nova(b.x + (rnd() - .5) * .6, b.y + .4, b.w, rnd); n.px = b.px; n.py = b.py - .2; n.passou = true; nasc.push(n); }
      else b.w *= 2;
    }
    // chegou no canto de baixo: entra no elevador
    if (b.y > chao(b.x) - BR - 1 && (b.x < ELEV || b.x > BW - ELEV)) b.sobe = true;
  }
  for (const n of nasc) L.push(n);
  return esmagou;
}
// soltar uma bolinha nova onde tocou (em cima)
function solta(W, x, rnd = Math.random) {
  const b = nova(Math.max(ELEV + BR, Math.min(BW - ELEV - BR, x)), 6, 1, rnd);
  if (W.bolas.length < MAXB) W.bolas.push(b); else W.bolas[Math.floor(rnd() * W.bolas.length)].w += 1;
  W.total += 1;
}
const salvo = W => ({ total: W.total, w: W.bolas.map(b => b.w) });
function carrega(s, rnd = Math.random) {
  const W = { bolas: [], total: s.total || 0, ang: 0 };
  (s.w || []).forEach((w, i) => W.bolas.push(nova(10 + rnd() * 80, 100 + rnd() * 30, w, rnd)));
  if (!W.bolas.length) return novo(rnd);
  return W;
}

if (typeof module !== "undefined") module.exports = { BW, BH, BR, MAXB, ROL, SEGS, ELEV, TOPO, PICO, BASE, novo, passo, solta, soma, salvo, carrega };
