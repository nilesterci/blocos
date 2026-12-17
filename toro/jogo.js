// Regras do Toró!, sem tela: usado pelo index.html e pela simulação (node toro/sim.js).
// Mundo de 100 x 130. As gotas caem da nuvem, juntam moedas em cada guarda-chuva e só pagam ao cair num balde.
const L = 100, A = 130, R_GOTA = 1.8, R_GUARDA = 5.4, Y_NUVEM = 9, Y_BALDE = 113, N_BALDES = 5;
const GRAV = 95, VMAX = 85, QUIQUE = 0.45, OURO = 4, T_OURO = 15, MAX_GOTAS = 30;
const LINHAS = [4, 3, 4, 3, 4], N_GUARDAS = 18;

const novoEstado = () => ({ moedas: 0, fase: 1, gotas: [1, 1], compradas: 0, forca: 0, balde: 0, lv: Array(N_GUARDAS).fill(1), enchido: 0, nuvem: 50 });

const custo = {
  gota: S => Math.round(25 * 1.42 ** S.compradas),
  forca: S => Math.round(80 * 2.05 ** S.forca),
  balde: S => Math.round(120 * 1.8 ** S.balde),
  guarda: (S, i) => Math.round(8 * 1.65 ** (S.lv[i] - 1)),
};
const forca = S => 1.5 ** S.forca;
const valeGota = n => 3 ** (n - 1); // duas iguais (2x) viram uma que vale 3x: juntar sempre compensa
const raioGota = n => R_GOTA * Math.min(1.6, 1 + 0.12 * (n - 1));
/** Menor nível com duas gotas iguais; 0 se não houver par. */
const parDeGotas = S => { const vistos = new Set(); let menor = 0; for (const n of S.gotas) { if (vistos.has(n) && (!menor || n < menor)) menor = n; vistos.add(n); } return menor; };
/** Progresso salvo, conferido. Antes de existir "juntar", gotas era só a quantidade. */
function lerSalvo(g) {
  const S = novoEstado();
  if (!g || typeof g !== 'object') return S;
  for (const k of Object.keys(S)) if (typeof S[k] === 'number' && Number.isFinite(g[k])) S[k] = g[k];
  if (Array.isArray(g.lv) && g.lv.length === N_GUARDAS && g.lv.every(Number.isFinite)) S.lv = g.lv;
  if (Array.isArray(g.gotas) && g.gotas.length && g.gotas.length <= MAX_GOTAS && g.gotas.every(n => Number.isInteger(n) && n > 0)) S.gotas = g.gotas;
  else if (Number.isInteger(g.gotas) && g.gotas >= 2) { S.gotas = Array(Math.min(MAX_GOTAS, g.gotas)).fill(1); S.compradas = S.gotas.length - 2; }
  return S;
}
const multBalde = S => 1 + 0.25 * S.balde;
const meta = fase => Math.round(220 * 3.8 ** Math.min(fase - 1, 12) * 2.5 ** Math.max(0, fase - 13)); // depois da 13 as gotas já estão no máximo

function sorteio(semente) { return () => ((semente = (semente * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }

/** Guarda-chuvas da fase: sempre 18, para o nível de cada um valer na fase seguinte. */
function montar(fase) {
  const rnd = sorteio(fase * 7919), forma = (fase - 1) % 4, balanca = fase >= 3 ? fase % LINHAS.length : -1;
  const lista = [];
  LINHAS.forEach((n, l) => {
    for (let k = 0; k < n; k++) {
      const x = (n === 4 ? 14 : 26) + 24 * k;
      const d = (x - 50) / 36; // -1 a 1
      const dy = forma === 1 ? 7 * d * d - 3 : forma === 2 ? 3 - 7 * d * d : forma === 3 ? 4 * d : 0;
      lista.push({ x0: x + (rnd() - 0.5) * 4, y: 30 + l * 16 + dy + (rnd() - 0.5) * 2, amp: l === balanca ? 3 : 0, x: 0, bate: 0 });
      lista[lista.length - 1].x = lista[lista.length - 1].x0;
    }
  });
  return lista;
}

class Jogo {
  constructor(S, rnd = Math.random) {
    this.S = S; this.rnd = rnd; this.t = 0; this.ouro = 2; this.noOuro = 0; this.gotas = []; this.eventos = [];
    this.guardas = montar(S.fase);
    S.gotas.forEach((n, i) => this.novaGota(n, i * 0.35));
  }
  novaGota(n, espera = 0) { this.gotas.push({ n, r: raioGota(n), espera, x: 0, y: 0, vx: 0, vy: 0, v: 0, vida: 0 }); this.solta(this.gotas.at(-1), espera); }
  solta(g, espera) {
    Object.assign(g, { espera, x: this.S.nuvem + (this.rnd() - 0.5) * 9, y: Y_NUVEM + 4, vx: (this.rnd() - 0.5) * 8, vy: 5, v: 0, vida: 0 });
  }
  passo(dt) {
    this.t += dt;
    if ((this.noOuro += dt) >= T_OURO) { this.noOuro = 0; this.ouro = (this.ouro + 1 + Math.floor(this.rnd() * (N_BALDES - 1))) % N_BALDES; }
    for (const u of this.guardas) { if (u.amp) u.x = u.x0 + u.amp * Math.sin(this.t * 0.8); u.bate = Math.max(0, u.bate - dt * 4); }
    for (const g of this.gotas) {
      if (g.espera > 0) { if ((g.espera -= dt) <= 0) this.solta(g, 0); continue; }
      const n = Math.max(1, Math.ceil(VMAX * dt / R_GOTA)), h = dt / n;
      for (let i = 0; i < n && g.espera <= 0; i++) this.anda(g, h);
    }
  }
  anda(g, h) {
    g.vida += h;
    g.vy += GRAV * h;
    if (g.x < 10) g.vx += 9 * (10 - g.x) * h; else if (g.x > L - 10) g.vx -= 9 * (g.x - L + 10) * h; // vento da beirada: senão a gota desce colada na parede
    const v = Math.hypot(g.vx, g.vy);
    if (v > VMAX) { g.vx *= VMAX / v; g.vy *= VMAX / v; }
    g.x += g.vx * h; g.y += g.vy * h;
    if (g.x < g.r) { g.x = g.r; g.vx = Math.abs(g.vx) * QUIQUE; }
    if (g.x > L - g.r) { g.x = L - g.r; g.vx = -Math.abs(g.vx) * QUIQUE; }
    this.guardas.forEach((u, i) => {
      const dx = g.x - u.x, dy = g.y - u.y, d = Math.hypot(dx, dy), soma = g.r + R_GUARDA;
      if (d >= soma || dy > 1) return; // só a cúpula segura a gota; por baixo ela passa
      const nx = dx / (d || 1), ny = d ? dy / d : -1, vn = g.vx * nx + g.vy * ny;
      g.x = u.x + nx * soma; g.y = u.y + ny * soma;
      if (vn >= 0) return;
      g.vx -= (1 + QUIQUE) * vn * nx; g.vy -= (1 + QUIQUE) * vn * ny;
      g.vx += (this.rnd() - 0.5) * 10; // nunca para equilibrada no topo
      if (vn > -6) return; // escorregando não conta como batida
      g.v += this.S.lv[i] * forca(this.S) * valeGota(g.n); u.bate = 1;
    });
    if (g.y > Y_BALDE + 3 || g.vida > 15) this.cai(g);
  }
  cai(g) {
    const k = Math.max(0, Math.min(N_BALDES - 1, Math.floor(g.x / (L / N_BALDES)))), ouro = k === this.ouro;
    const ganho = Math.ceil(Math.max(1, g.v) * multBalde(this.S) * (ouro ? OURO : 1));
    this.S.moedas += ganho; this.S.enchido += ganho;
    this.eventos.push({ tipo: 'balde', k, ouro, ganho, x: g.x });
    this.solta(g, 0.25 + this.rnd() * 0.5);
  }
  compra(tipo, i) {
    const S = this.S, c = custo[tipo](S, i);
    if (S.moedas < c) return false;
    S.moedas -= c;
    if (tipo === 'gota') { if (S.gotas.length >= MAX_GOTAS) this.junta(); S.gotas.push(1); S.compradas++; this.novaGota(1); }
    else if (tipo === 'guarda') S.lv[i]++; else S[tipo]++;
    return true;
  }
  /** Chuva cheia: o menor par vira uma gota maior, de graça, e abre lugar. Só aqui: juntando sempre, sobrariam 3 ou 4 gotas na tela. */
  junta() {
    const S = this.S, par = parDeGotas(S);
    S.gotas.splice(S.gotas.indexOf(par), 1); S.gotas[S.gotas.indexOf(par)]++;
    const [a, b] = this.gotas.filter(g => g.n === par); // a que sobra cresce no lugar e leva as moedas da outra
    a.n++; a.r = raioGota(a.n); a.v += b.v; this.gotas.splice(this.gotas.indexOf(b), 1);
    this.eventos.push({ tipo: 'junta', n: a.n, x: a.x, y: a.y });
  }
  cheio() { return this.S.enchido >= meta(this.S.fase); }
  proximaFase() {
    const bonus = Math.round(meta(this.S.fase) * 0.15);
    this.S.moedas += bonus; this.S.fase++; this.S.enchido = 0; this.noOuro = 0; this.guardas = montar(this.S.fase);
    this.gotas.forEach((g, i) => this.solta(g, 0.2 + i * 0.12));
    return bonus;
  }
}
if (typeof module !== 'undefined') module.exports = { Jogo, novoEstado, lerSalvo, parDeGotas, custo, meta, montar, sorteio, MAX_GOTAS, N_GUARDAS, R_GUARDA, R_GOTA, L, N_BALDES, T_OURO };
