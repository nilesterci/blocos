"use strict";
// Regras do Bolinhada!, sem tela: usado pelo index.html e pelo sim.js.
const COLS = 50, LINS = 102, L = 100, PW = L / (COLS + 0.5), PH = PW * Math.sqrt(3) / 2, A = LINS * PH + PW * 0.3;
const R = 0.95, VEL = 42, PASSO = 1 / 60; // a bola anda menos que R por passo: nunca atravessa uma peça
const MAX_BOLAS = 1200; // de cada lado. shortcut: teto para celular fraco aguentar, subir se sobrar folga
const FUROS = 3, R_FURO = 6, R_IMA = 24, F_IMA = 260;
const EU = 1, RIVAL = 2;

function sorteio(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const px = i => ((i % COLS) + 0.5 + ((i / COLS | 0) & 1) / 2) * PW, py = i => PW * 0.58 + (i / COLS | 0) * PH;

// Quantas batidas cada cor aguenta, na ordem das faixas. A cor da peça é sempre o que ainda falta bater.
function faixas(fase) {
  const f = [[1, 2, 1, 3], [1, 3, 2, 3], [2, 1, 4, 2], [1, 4, 2, 3], [2, 4, 1, 5], [3, 1, 5, 2], [2, 5, 3, 5], [3, 5, 1, 6]];
  return f[Math.min(fase - 1, f.length - 1)];
}
const DESENHOS = [
  (x, y, a) => x + 9 * Math.sin(y / 20 + a) + 4 * Math.sin(y / 9 + 2 * a),             // ondas em pé, como no vídeo
  (x, y, a) => Math.hypot(x - 50 - 15 * Math.cos(a), y - 88 - 30 * Math.sin(a)),       // anéis
  (x, y, a) => (x + y) * 0.75 + 6 * Math.sin((x - y) / 14 + a),                        // diagonais
  (x, y, a) => 26 * (Math.sin(x / 15 + a) + Math.sin(y / 17 - a)) + 60,                // manchas
  (x, y, a) => y + 8 * Math.sin(x / 13 + a),                                           // ondas deitadas
];
function mapa(fase) {
  const rnd = sorteio(fase * 977), a = rnd() * 6.28, d = DESENHOS[(fase - 1) % DESENHOS.length], hp = faixas(fase), v = new Uint8Array(COLS * LINS);
  for (let i = 0; i < v.length; i++) v[i] = hp[(Math.floor(d(px(i), py(i), a) / 12) % 4 + 4) % 4];
  return v;
}

// O rival fica mais rápido, fura mais e escolhe melhor a cada fase; para de piorar na 30.
function rivalDa(fase) {
  const f = Math.min(fase, 30);
  return { vel: VEL * (0.7 + 0.012 * f), atraso: Math.max(0.3, 2 - 0.12 * f), furos: f < 3 ? 1 : f < 7 ? 2 : 3, entre: Math.max(0.4, 4 - 0.2 * f), opcoes: 1 + Math.floor(f / 3), ima: f >= 5 };
}

class Jogo {
  constructor(fase, rnd = Math.random) {
    Object.assign(this, { fase, rnd, v: mapa(fase), n: 0, t: 0, furos: FUROS, imas: [null, null, null], mudou: [], placar: [0, 0, 0], bolas: [0, 0, 0], rival: rivalDa(fase), comecou: false });
    this.resta = this.total = this.v.length; this.dono = new Uint8Array(this.total); this.vel = [0, VEL, this.rival.vel];
    this.furosRival = this.rival.furos; this.proxFuro = this.rival.atraso; this.proxIma = 3;
    const m = MAX_BOLAS * 2;
    this.x = new Float32Array(m); this.y = new Float32Array(m); this.vx = new Float32Array(m); this.vy = new Float32Array(m); this.time = new Uint8Array(m);
  }
  em(x, y) { // peça que ocupa o ponto
    const l = Math.max(0, Math.min(LINS - 1, Math.floor(y / PH)));
    return l * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(x / PW - (l & 1) / 2)));
  }
  bola(x, y, time) {
    if (this.bolas[time] >= MAX_BOLAS) return;
    this.bolas[time]++;
    const a = this.rnd() * 6.2832, k = this.n++;
    this.x[k] = x; this.y[k] = y; this.vx[k] = this.vel[time] * Math.cos(a); this.vy[k] = this.vel[time] * Math.sin(a); this.time[k] = time;
  }
  ganha(i, time) { this.v[i] = 0; this.dono[i] = time; this.placar[time]++; this.resta--; this.mudou.push(i); }
  fura(x, y, time = EU) {
    if (time === EU && !this.furos) return false;
    x = Math.max(R_FURO, Math.min(L - R_FURO, x)); y = Math.max(R_FURO, Math.min(A - R_FURO, y));
    const tira = []; for (let i = 0; i < this.v.length; i++) if (this.v[i] && Math.hypot(px(i) - x, py(i) - y) < R_FURO) tira.push(i);
    if (tira.length < 12) return false; // ali já está quase tudo aberto: não gasta o furo
    for (const i of tira) this.ganha(i, time);
    if (time === EU) { this.furos--; this.comecou = true; }
    this.bola(x, y, time); return true;
  }
  // Melhor de n pontos ao acaso. nota(peças fechadas, batidas que elas pedem, peças abertas em volta)
  melhorPonto(n, nota) {
    let m = -1e9, b = null;
    for (let q = 0; q < n; q++) {
      const x = 8 + this.rnd() * (L - 16), y = 8 + this.rnd() * (A - 16); let s = 0, d = 0, c = 0;
      for (let i = q % 5; i < this.v.length; i += 5) if (Math.hypot(px(i) - x, py(i) - y) < 15) { this.v[i] ? (s++, d += this.v[i]) : c++; }
      const p = nota(s, d, c); if (p > m) { m = p; b = { x, y }; }
    }
    return b;
  }
  jogaRival() {
    const r = this.rival;
    if (this.furosRival && this.t >= this.proxFuro) {
      const p = this.melhorPonto(r.opcoes, (s, d, c) => s * 2 - d - c * 2);
      if (this.fura(p.x, p.y, RIVAL)) { this.furosRival--; this.proxFuro = this.t + r.entre; } else this.proxFuro = this.t + 0.3;
    }
    if (r.ima && this.t >= this.proxIma) { this.imas[RIVAL] = this.melhorPonto(r.opcoes, (s, d, c) => Math.min(s, c * 2)); this.proxIma = this.t + 0.8; }
  }
  passo() {
    if (!this.comecou) return;
    if (this.resta) { this.t += PASSO; this.jogaRival(); } // com tudo limpo as bolas só seguem voando
    const { x, y, vx, vy, v, imas, vel, time } = this;
    for (let k = 0, n = this.n; k < n; k++) {
      const eq = time[k], V = vel[eq], ima = imas[eq];
      if (ima) {
        const dx = ima.x - x[k], dy = ima.y - y[k], d = Math.hypot(dx, dy);
        if (d < R_IMA && d > 1) {
          vx[k] += dx / d * F_IMA * PASSO; vy[k] += dy / d * F_IMA * PASSO;
          const s = V / Math.hypot(vx[k], vy[k]); vx[k] *= s; vy[k] *= s;
        }
      }
      const fx = x[k] + vx[k] / V * R, fy = y[k] + vy[k] / V * R; // ponto da frente da bola
      if (fx < 0 || fx > L) { vx[k] = fx < 0 ? Math.abs(vx[k]) : -Math.abs(vx[k]); continue; }
      if (fy < 0 || fy > A) { vy[k] = fy < 0 ? Math.abs(vy[k]) : -Math.abs(vy[k]); continue; }
      const i = this.em(fx, fy);
      if (v[i]) {
        let nx = x[k] - px(i), ny = y[k] - py(i); const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
        const p = vx[k] * nx + vy[k] * ny;
        if (p < 0) { vx[k] -= 2 * p * nx; vy[k] -= 2 * p * ny; } else { vx[k] = -vx[k]; vy[k] = -vy[k]; }
        if (v[i] === 1) { this.ganha(i, eq); this.bola(px(i), py(i), eq); } else { v[i]--; this.mudou.push(i); }
      } else { x[k] += vx[k] * PASSO; y[k] += vy[k] * PASSO; }
    }
  }
  // Acaba com a tela limpa, ou quando sobra tão pouco que já não muda quem ganhou.
  fim() { return !this.resta || (this.resta < this.total * 0.01 && Math.abs(this.placar[EU] - this.placar[RIVAL]) > this.resta); }
}
// 0 = perdeu; quem passa da metade ganha, e quanto mais tela, mais estrelas.
function estrelas(j) { const p = j.placar[EU] / (j.placar[EU] + j.placar[RIVAL]); return p <= 0.5 ? 0 : p < 0.6 ? 1 : p < 0.7 ? 2 : 3; }
if (typeof module !== "undefined") module.exports = { Jogo, mapa, sorteio, estrelas, rivalDa, L, A, R, VEL, PASSO, MAX_BOLAS, FUROS, EU, RIVAL };
