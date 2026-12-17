"use strict";
// Regras do Bolinhada!, sem tela: usado pelo index.html e pelo sim.js.
const COLS = 50, LINS = 102, L = 100, PW = L / (COLS + 0.5), PH = PW * Math.sqrt(3) / 2, A = LINS * PH + PW * 0.3;
const R = 0.95, VEL = 42, PASSO = 1 / 60; // a bola anda menos que R por passo: nunca atravessa uma peça
const MAX_BOLAS = 2500; // shortcut: teto para celular fraco aguentar, subir se sobrar folga
const FUROS = 3, R_FURO = 6, R_IMA = 24, F_IMA = 260, N_CORES = 4;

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
  fase = desenhoDe(fase);
  const rnd = sorteio(fase * 977), a = rnd() * 6.28, d = DESENHOS[(fase - 1) % DESENHOS.length], hp = faixas(fase), v = new Uint8Array(COLS * LINS);
  for (let i = 0; i < v.length; i++) v[i] = hp[(Math.floor(d(px(i), py(i), a) / 12) % 4 + 4) % 4];
  return v;
}

class Jogo {
  constructor(fase, rnd = Math.random) {
    Object.assign(this, { fase, rnd, v: mapa(fase), n: 0, t: 0, furos: FUROS, ima: null, mudou: [] });
    this.resta = this.total = this.v.length;
    this.x = new Float32Array(MAX_BOLAS); this.y = new Float32Array(MAX_BOLAS); this.vx = new Float32Array(MAX_BOLAS); this.vy = new Float32Array(MAX_BOLAS); this.cor = new Uint8Array(MAX_BOLAS);
  }
  em(x, y) { // peça que ocupa o ponto
    const l = Math.max(0, Math.min(LINS - 1, Math.floor(y / PH)));
    return l * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(x / PW - (l & 1) / 2)));
  }
  bola(x, y) {
    if (this.n >= MAX_BOLAS) return;
    const a = this.rnd() * 6.2832, k = this.n++;
    this.x[k] = x; this.y[k] = y; this.vx[k] = VEL * Math.cos(a); this.vy[k] = VEL * Math.sin(a); this.cor[k] = this.rnd() * N_CORES;
  }
  fura(x, y) {
    if (!this.furos) return false;
    x = Math.max(R_FURO, Math.min(L - R_FURO, x)); y = Math.max(R_FURO, Math.min(A - R_FURO, y));
    const tira = []; for (let i = 0; i < this.v.length; i++) if (this.v[i] && Math.hypot(px(i) - x, py(i) - y) < R_FURO) tira.push(i);
    if (tira.length < 12) return false; // ali já está quase tudo aberto: não gasta o furo
    for (const i of tira) { this.v[i] = 0; this.mudou.push(i); }
    this.resta -= tira.length; this.furos--; this.bola(x, y); return true;
  }
  passo() {
    if (this.n && this.resta) this.t += PASSO; // com tudo limpo as bolas seguem voando, só o relógio para
    const { x, y, vx, vy, v, ima } = this;
    for (let k = 0, n = this.n; k < n; k++) {
      if (ima) {
        const dx = ima.x - x[k], dy = ima.y - y[k], d = Math.hypot(dx, dy);
        if (d < R_IMA && d > 1) {
          vx[k] += dx / d * F_IMA * PASSO; vy[k] += dy / d * F_IMA * PASSO;
          const s = VEL / Math.hypot(vx[k], vy[k]); vx[k] *= s; vy[k] *= s;
        }
      }
      const fx = x[k] + vx[k] / VEL * R, fy = y[k] + vy[k] / VEL * R; // ponto da frente da bola
      if (fx < 0 || fx > L) { vx[k] = fx < 0 ? Math.abs(vx[k]) : -Math.abs(vx[k]); continue; }
      if (fy < 0 || fy > A) { vy[k] = fy < 0 ? Math.abs(vy[k]) : -Math.abs(vy[k]); continue; }
      const i = this.em(fx, fy);
      if (v[i]) {
        let nx = x[k] - px(i), ny = y[k] - py(i); const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
        const p = vx[k] * nx + vy[k] * ny;
        if (p < 0) { vx[k] -= 2 * p * nx; vy[k] -= 2 * p * ny; } else { vx[k] = -vx[k]; vy[k] = -vy[k]; }
        this.mudou.push(i);
        if (!--v[i]) { this.resta--; this.bola(px(i), py(i)); }
      } else { x[k] += vx[k] * PASSO; y[k] += vy[k] * PASSO; }
    }
  }
}
// Meta das 3 estrelas, em segundos: mediana de partidas com 3 furos espalhados e sem usar o dedo.
// Mudou mapa, dureza ou velocidade? Gere de novo com `node bolinhada/sim.js metas`.
const METAS = [11, 15, 13, 16, 18, 19, 26, 30, 29, 25, 27, 21, 26, 24, 25, 24, 24, 28, 24, 34, 27, 24, 25, 24, 36, 25, 29, 29, 28, 27, 27, 28, 24, 23, 32, 28, 24, 27, 22, 27];
const N_FASES = 40, desenhoDe = fase => fase <= N_FASES ? fase : N_FASES / 2 + 1 + (fase - 1) % (N_FASES / 2); // depois da 40, repete da 21 à 40
const tempoMeta = fase => METAS[desenhoDe(fase) - 1];
const estrelas = (t, meta) => t <= meta ? 3 : t <= meta * 1.5 ? 2 : 1;
if (typeof module !== "undefined") module.exports = { Jogo, mapa, sorteio, COLS, LINS, L, A, R, VEL, PASSO, MAX_BOLAS, FUROS, px, py, tempoMeta, estrelas, N_FASES };
