"use strict";
// Gelecas!: regras e física, sem tela (usado pelo index.html e pelo sim.js).
// Cada geleca é um anel de N pontos que quer voltar a ser redonda (casamento de forma), então amassa nas outras e preenche os cantos.
// Caixa: 100 de largura, 160 de altura, y cresce para baixo. Prateleira com 4 gelecas em cima; joga uma mirando com o dedo.
const BW = 100, BH = 160, LINE = 30, SHELF_Y = 12, N = 16, G = 260, SLOT_X = [16, 38, 62, 84];
const MOLE = .004; // quanto a geleca volta a ser redonda por iteração: menor = mais mole (quem segura o tamanho é a pressão)
const AREA0 = N / 2 * Math.sin(2 * Math.PI / N) / Math.PI; // área do polígono de N lados / área do círculo
const U = Array.from({ length: N }, (_, i) => [Math.cos(i / N * 2 * Math.PI), Math.sin(i / N * 2 * Math.PI)]);
const radius = k => Math.min(40, 5.2 * 1.2 ** (k - 1));

function blob(x, y, k, vx = 0, vy = 0, dt = 1 / 120) {
  const r = radius(k);
  return { k, r, rr: r, cx: x, cy: y, age: 0, high: 0, pop: 0,
    p: U.map(([ux, uy]) => ({ x: x + ux * r, y: y + uy * r, px: x + ux * r - vx * dt, py: y + uy * r - vy * dt })) };
}
function center(b) {
  let x = 0, y = 0; for (const p of b.p) { x += p.x; y += p.y; }
  b.cx = x / N; b.cy = y / N;
}
const vel = b => { let x = 0, y = 0; for (const p of b.p) { x += p.x - p.px; y += p.y - p.py; } return [x / N, y / N]; }; // por passo

function novo() { return { blobs: [], shelf: [], score: 0, best: 0, games: 0, over: false }; }
function maxK(W) { return W.blobs.reduce((m, b) => Math.max(m, b.k), 3); }
// gelecas novas: pequenas, um pouco maiores conforme a caixa cresce (nunca acima de 32)
function spawnK(W, rnd = Math.random) {
  const top = Math.max(2, Math.min(5, maxK(W) - 2));
  let k = 1; while (k < top && rnd() < .5) k++;
  return k;
}
function comeca(W, rnd = Math.random) {
  W.blobs = []; W.score = 0; W.games++; W.over = false;
  W.shelf = SLOT_X.map(() => spawnK(W, rnd));
}
// joga a geleca da vaga `slot` na direção do ponto (tx, ty); quanto mais longe o dedo, mais forte
function joga(W, slot, tx, ty, rnd = Math.random) {
  const k = W.shelf[slot], x = SLOT_X[slot], y = SHELF_Y;
  let vx = (tx - x) * 3.2, vy = (ty - y) * 3.2;
  const v = Math.hypot(vx, vy), MAX = 240; if (v > MAX) { vx *= MAX / v; vy *= MAX / v; }
  W.blobs.push(blob(x, y, k, vx, vy));
  W.shelf.splice(slot, 1); W.shelf.splice(slot, 0, spawnK(W, rnd)); // a nova entra na mesma vaga
}

// pontos de `a` que entraram em `b` saem para fora; o contorno de `b` cede um pouco (mais o da geleca menor)
function empurra(a, b) {
  let hit = false;
  const ma = a.r, mb = b.r, wa = mb / (ma + mb), wb = ma / (ma + mb), lim = b.r * 1.5; // peso pelo raio: a pequena que bate empurra a grande
  for (const p of a.p) {
    const dx = p.x - b.cx, dy = p.y - b.cy;
    if (Math.abs(dx) > lim || Math.abs(dy) > lim) continue;
    const d = Math.hypot(dx, dy); if (d < 1e-6) continue;
    let f = Math.atan2(dy, dx) / (2 * Math.PI) * N; f = (f + N) % N;
    const i0 = Math.floor(f) % N, i1 = (i0 + 1) % N, t = f - Math.floor(f), q0 = b.p[i0], q1 = b.p[i1];
    const rb = (1 - t) * Math.hypot(q0.x - b.cx, q0.y - b.cy) + t * Math.hypot(q1.x - b.cx, q1.y - b.cy);
    if (d >= rb) continue;
    const pen = Math.min(1.5, rb - d), nx = dx / d, ny = dy / d; // aos poucos: contorno muito amassado da outra não arremessa longe
    p.x += nx * pen * wa; p.y += ny * pen * wa;
    q0.x -= nx * pen * wb * (1 - t); q0.y -= ny * pen * wb * (1 - t);
    q1.x -= nx * pen * wb * t; q1.y -= ny * pen * wb * t;
    hit = true;
  }
  return hit;
}

// balão de água: a área fica igual (pressão empurra a borda para fora/dentro) e os gomos da borda ficam do mesmo tamanho
function balao(b) {
  const P = b.p;
  let A1 = 0; for (let i = 0; i < N; i++) { const a = P[i], c = P[(i + 1) % N]; A1 += a.x * c.y - c.x * a.y; }
  if (A1 / 2 < Math.PI * b.rr * b.rr * AREA0 * .3) { // espremida demais (ou virou do avesso): refaz redonda e menor no mesmo lugar, com a mesma velocidade
    const [vx, vy] = vel(b);
    U.forEach(([ux, uy], i) => { const p = P[i]; p.x = b.cx + ux * b.rr * .6; p.y = b.cy + uy * b.rr * .6; p.px = p.x - vx; p.py = p.y - vy; });
    return;
  }
  for (let i = 0; i < N; i++) { // gomos
    const a = P[i], c = P[(i + 1) % N], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
    const f = (d - 2 * b.rr * Math.sin(Math.PI / N)) / d * .08;
    a.x += dx * f; a.y += dy * f; c.x -= dx * f; c.y -= dy * f;
  }
  let A = 0, per = 0;
  for (let i = 0; i < N; i++) { const a = P[i], c = P[(i + 1) % N]; A += a.x * c.y - c.x * a.y; per += Math.hypot(c.x - a.x, c.y - a.y); }
  const falta = (Math.PI * b.rr * b.rr * AREA0 - A / 2) / per; // quanto a borda anda para fora
  const nx = new Array(N), ny = new Array(N);
  for (let i = 0; i < N; i++) {
    const a = P[(i + N - 1) % N], c = P[(i + 1) % N], tx = c.x - a.x, ty = c.y - a.y, t = Math.hypot(tx, ty) || 1e-6;
    nx[i] = ty / t; ny[i] = -tx / t;
  }
  for (let i = 0; i < N; i++) { P[i].x += nx[i] * falta; P[i].y += ny[i] * falta; }
}
function paredes(b, atrito = 1) { // escorrega: quase sem atrito (atrito só no fim do passo, 1x)
  for (const p of b.p) {
    if (p.x < 0) p.x = 0; else if (p.x > BW) p.x = BW;
    if (p.y < 0) p.y = 0;
    if (p.y >= BH) { p.y = BH; p.px = p.x - (p.x - p.px) * atrito; }
  }
}
// um passo de física; devolve as junções que aconteceram [{k, x, y}]
function passo(W, dt) {
  const L = W.blobs;
  for (const b of L) {
    b.age += dt; if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 4);
    b.rr = Math.min(b.r, b.rr + b.r * dt * 2.5); // a que acabou de juntar cresce em ~0,3 s
    for (const p of b.p) {
      let vx = (p.x - p.px) * .998, vy = (p.y - p.py) * .998 + G * dt * dt;
      const v = Math.hypot(vx, vy); if (v > 2.2) { vx *= 2.2 / v; vy *= 2.2 / v; } // teto de velocidade: nada sai voando
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy;
    }
  }
  const toque = new Set();
  for (let it = 0; it < 4; it++) {
    for (const b of L) { // volta a ficar redonda, aos poucos (é isso que faz parecer geleca)
      center(b);
      for (let i = 0; i < N; i++) { const p = b.p[i]; p.x += (b.cx + U[i][0] * b.rr - p.x) * MOLE; p.y += (b.cy + U[i][1] * b.rr - p.y) * MOLE; }
      balao(b);
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; center(a); center(b);
      const dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy), R = a.r + b.r;
      if (d > R * 1.3) continue;
      // miolo: uma não engole a outra (jogada forte, pilha pesada)
      const core = R * .6;
      if (d < core) {
        const nx = d > 1e-6 ? dx / d : 0, ny = d > 1e-6 ? dy / d : 1, pen = Math.min(.8, core - d), // aos poucos: espremida no meio de duas não espirra longe
          ma = a.r, mb = b.r;
        const sa = pen * mb / (ma + mb), sb = pen * ma / (ma + mb);
        for (const p of a.p) { p.x -= nx * sa; p.y -= ny * sa; }
        for (const p of b.p) { p.x += nx * sb; p.y += ny * sb; }
        center(a); center(b);
      }
      const h1 = empurra(a, b), h2 = empurra(b, a);
      if ((h1 || h2) && a.k === b.k) toque.add(i * 4096 + j);
    }
    for (const b of L) paredes(b);
  }
  for (const b of L) { paredes(b, .985); center(b); }
  return junta(W, toque);
}
// duas iguais encostadas viram uma do dobro, onde se encontraram
function junta(W, toque) {
  const L = W.blobs, morto = new Set(), feitas = [];
  for (const c of [...toque].sort((x, y) => x - y)) {
    const i = Math.floor(c / 4096), j = c % 4096;
    if (morto.has(i) || morto.has(j)) continue;
    const a = L[i], b = L[j], ma = a.r * a.r, mb = b.r * b.r;
    const x = (a.cx * ma + b.cx * mb) / (ma + mb), y = (a.cy * ma + b.cy * mb) / (ma + mb);
    const [ax, ay] = vel(a), [bx, by] = vel(b);
    const m = blob(x, y, a.k + 1, (ax + bx) / 2 * 120, (ay + by) / 2 * 120);
    // a nova nasce do tamanho da maior das duas e cresce aos poucos (não arremessa as vizinhas)
    const r0 = Math.max(a.r, b.r) / m.r; m.rr = m.r * r0;
    for (const p of m.p) { p.x = x + (p.x - x) * r0; p.y = y + (p.y - y) * r0; p.px = x + (p.px - x) * r0; p.py = y + (p.py - y) * r0; }
    paredes(m); m.pop = 1; m.age = 1; // já está em jogo: conta para a linha na hora
    L[i] = m; morto.add(j);
    W.score += 2 ** m.k; if (W.score > W.best) W.best = W.score;
    feitas.push({ k: m.k, x, y });
  }
  if (morto.size) W.blobs = L.filter((_, i) => !morto.has(i));
  return feitas;
}
// fim: uma geleca PARADA passando da linha por 2 s
function confereTopo(W, dt) {
  for (const b of W.blobs) {
    let top = BH; for (const p of b.p) top = Math.min(top, p.y);
    const [, vy] = vel(b);
    b.high = b.age > 1.2 && top < LINE && Math.abs(vy) < .15 ? b.high + dt : 0;
    if (b.high > 2) { W.over = true; return true; }
  }
  return false;
}
const salvo = W => ({ score: W.score, best: W.best, games: W.games, shelf: W.shelf, blobs: W.blobs.map(b => ({ x: +b.cx.toFixed(2), y: +b.cy.toFixed(2), k: b.k })) });
function carrega(W, s) {
  Object.assign(W, { score: s.score || 0, best: s.best || 0, games: s.games || 0, shelf: s.shelf || [] });
  W.blobs = (s.blobs || []).map(b => blob(b.x, b.y, b.k));
}

if (typeof module !== "undefined") module.exports = { BW, BH, LINE, SHELF_Y, N, SLOT_X, radius, blob, novo, comeca, joga, passo, confereTopo, maxK, spawnK, salvo, carrega, vel };
