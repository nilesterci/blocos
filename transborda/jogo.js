"use strict";
// Transborda!: uma bolinha num círculo com uma forma girando no meio; cada batida forte na forma divide a bolinha em duas.
// Enche até CAP e o círculo estoura. Verlet com passo fixo e grade, sem tela (usado pelo index.html e pelo sim.js).
const R = 46, BR = 1.6, G = 120, CAP = 500, DT = 1 / 240, VMAX = 1.1, TH = 1.4, E = .93, EP = 1, QUIQUE = 55, BATIDA = 10, ESPERA = 50;
const CORES = ["#ff1f6b", "#ffe500", "#00d9ff", "#7dff1a", "#ff8a00", "#9b5cff"];

const rad = g => g * Math.PI / 180;
function arco(cx, cy, r, a0, a1, n = 20) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return p;
}
// cada forma: linhas (listas de pontos) em volta do eixo (0,0); fechada = liga o último ponto ao primeiro.
// Alcance até ~35: folga grande até a parede (R 46), senão a bolinha fica presa entre a forma e a parede e é só arrastada.
const FORMAS = [
  { nome: "Argola", linhas: [arco(17, 0, 17, rad(205), rad(515), 26)] },
  { nome: "Três", linhas: [arco(0, -17, 17, rad(90), rad(-150), 24), arco(0, 17, 17, rad(-90), rad(150), 24)] },
  { nome: "Hélice", linhas: [[[2, -2], [32, -8], [35, 0], [32, 8], [2, 2]]], fechada: true },
  { nome: "Cruz", linhas: [[[-34, 0], [34, 0]], [[0, -34], [0, 34]]] },
];
const SEGS = FORMAS.map(f => {
  const s = [];
  for (const l of f.linhas) {
    for (let i = 0; i + 1 < l.length; i++) s.push([...l[i], ...l[i + 1]]);
    if (f.fechada) s.push([...l[l.length - 1], ...l[0]]);
  }
  return s;
});

function sorteador(seed) { let s = seed % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

function novo(forma = 0, seed = Date.now()) {
  const rnd = sorteador(seed);
  return { balls: [{ x: 0, y: -28, px: -.15, py: -28, cd: 0, c: 0 }], forma, ang: 0, w: 2, wBase: 2, rnd,
    estado: "enche", t: 0, tEstouro: 0, batidas: 0, pedacos: null };
}

// grade para bolinha x bolinha
let grade = new Map();
const CEL = BR * 2;
function vizinhos(W) {
  grade.clear();
  W.balls.forEach((b, i) => {
    const k = (Math.floor(b.x / CEL) + 100) * 1000 + Math.floor(b.y / CEL) + 100;
    const l = grade.get(k); l ? l.push(i) : grade.set(k, [i]);
  });
  const B = W.balls, D2 = (2 * BR) ** 2;
  for (const [k, l] of grade) {
    const gx = Math.floor(k / 1000), gy = k % 1000;
    for (let dx = 0; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy < 0) continue;
      const m = dx === 0 && dy === 0 ? l : grade.get((gx + dx) * 1000 + gy + dy);
      if (!m) continue;
      for (let a = 0; a < l.length; a++) for (let c = (m === l ? a + 1 : 0); c < m.length; c++) {
        const p = B[l[a]], q = B[m[c]], ex = q.x - p.x, ey = q.y - p.y, d2 = ex * ex + ey * ey;
        if (d2 >= D2 || d2 < 1e-9) continue;
        const d = Math.sqrt(d2), f = (2 * BR - d) / d * .5;
        p.x -= ex * f; p.y -= ey * f; q.x += ex * f; q.y += ey * f;
      }
    }
  }
}

// bate na forma girando: empurra para fora, reflete com a velocidade da superfície; batida forte divide a bolinha
function forma(W, b, segs, c, s) {
  let bateu = null;
  for (const [x1, y1, x2, y2] of segs) {
    const ax = x1 * c - y1 * s, ay = x1 * s + y1 * c, bx = x2 * c - y2 * s, by = x2 * s + y2 * c;
    const ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey;
    const t = Math.max(0, Math.min(1, ((b.x - ax) * ex + (b.y - ay) * ey) / l2));
    const qx = ax + ex * t, qy = ay + ey * t;
    let nx = b.x - qx, ny = b.y - qy;
    const d = Math.hypot(nx, ny), lim = BR + TH / 2;
    if (d >= lim) continue;
    if (d < 1e-6) { nx = -ey; ny = ex; } // em cima da linha: sai pelo lado normal
    const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    b.x += nx * (lim - d); b.y += ny * (lim - d);
    const sx = -W.w * qy * DT, sy = W.w * qx * DT; // velocidade da superfície no ponto, por passo
    let vx = b.x - b.px - sx, vy = b.y - b.py - sy;
    const vn = vx * nx + vy * ny;
    if (vn < 0) {
      vx -= (1 + E) * vn * nx; vy -= (1 + E) * vn * ny;
      b.px = b.x - (vx + sx); b.py = b.y - (vy + sy);
      if (-vn / DT > BATIDA) bateu = [nx, ny];
    }
  }
  return bateu;
}

function passo(W) {
  W.t += DT;
  if (W.estado === "estoura") return estourando(W);
  W.ang += W.w * DT;
  W.w += (W.wBase - W.w) * .0015;
  const c = Math.cos(W.ang), s = Math.sin(W.ang), segs = SEGS[W.forma], novas = [];
  for (const b of W.balls) {
    let vx = (b.x - b.px) * .99995, vy = (b.y - b.py) * .99995 + G * DT * DT;
    const v = Math.hypot(vx, vy);
    if (v > VMAX) { vx *= VMAX / v; vy *= VMAX / v; }
    b.px = b.x; b.py = b.y; b.x += vx; b.y += vy;
    if (b.cd > 0) b.cd--;
  }
  vizinhos(W);
  for (const b of W.balls) {
    const hit = forma(W, b, segs, c, s);
    if (hit && b.cd === 0 && W.balls.length + novas.length < CAP) {
      // a nova sai do mesmo ponto, com a velocidade girada para o lado
      const vx = b.x - b.px, vy = b.y - b.py, a = (W.rnd() < .5 ? -1 : 1) * (.4 + W.rnd() * .5), ca = Math.cos(a), sa = Math.sin(a);
      const nb = { x: b.x + hit[0] * .4, y: b.y + hit[1] * .4, cd: ESPERA, c: Math.floor(W.rnd() * CORES.length) };
      nb.px = nb.x - (vx * ca - vy * sa); nb.py = nb.y - (vx * sa + vy * ca);
      b.cd = ESPERA; novas.push(nb); W.batidas++;
    }
    // parede do círculo
    const d = Math.hypot(b.x, b.y), lim = R - BR;
    if (d > lim) {
      const nx = b.x / d, ny = b.y / d;
      b.x = nx * lim; b.y = ny * lim;
      let vx = b.x - b.px, vy = b.y - b.py;
      const vn = vx * nx + vy * ny;
      // parede não perde força e devolve pelo menos QUIQUE para dentro (como no vídeo): sem isso a bolinha desliza
      // encostada na parede feito pêndulo e nunca volta para o meio
      if (vn > -QUIQUE * DT) { const novo = -Math.max(vn * EP, QUIQUE * DT); vx += (novo - vn) * nx; vy += (novo - vn) * ny; b.px = b.x - vx; b.py = b.y - vy; }
    }
  }
  W.balls.push(...novas);
  if (W.balls.length >= CAP) estoura(W);
  return novas.length;
}

// o anel quebra em pedaços que voam; as bolinhas saem para fora e caem
function estoura(W) {
  W.estado = "estoura"; W.tEstouro = W.t;
  W.pedacos = Array.from({ length: 24 }, (_, i) => {
    const a = (i + .5) / 24 * Math.PI * 2, v = 25 + W.rnd() * 20;
    return { a0: i / 24 * Math.PI * 2, a1: (i + 1) / 24 * Math.PI * 2, x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, rot: 0, vr: (W.rnd() - .5) * 3 };
  });
  for (const b of W.balls) {
    const d = Math.hypot(b.x, b.y) || 1;
    b.px = b.x - b.x / d * .35 * (.5 + W.rnd()); b.py = b.y - b.y / d * .35 * (.5 + W.rnd()) + .2;
  }
}
function estourando(W) {
  for (const p of W.pedacos) { p.vy += G * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.rot += p.vr * DT; }
  for (const b of W.balls) {
    const vx = b.x - b.px, vy = b.y - b.py + G * DT * DT;
    b.px = b.x; b.py = b.y; b.x += vx; b.y += vy;
  }
  return 0;
}
const acabouEstouro = W => W.estado === "estoura" && W.t - W.tEstouro > 2.6;

if (typeof module !== "undefined") module.exports = { R, BR, CAP, DT, CORES, FORMAS, SEGS, novo, passo, acabouEstouro };
