"use strict";
// Regras do Vira-Vira!, sem tela: usado pelo index.html e pelo sim.js.
// Dois lados de 7 colunas x 4 peças viradas, com as figurinhas dos dois misturadas. A peça da mão vai para a coluna da
// figurinha dela, e a virada que estava ali vira a nova peça da mão. Se ela for do outro lado, a vez passa para ele.
const COL = 7, LIN = 4, VAGAS = 2 * COL * LIN, ESTRELAS = 4, ESTRELA = -1;
// peça 0..13 = figurinha (0..6 do lado 0, 7..13 do lado 1). vaga = lado * 28 + coluna * 4 + linha.
const ladoDe = f => f / COL | 0, ladoDaVaga = v => v / (COL * LIN) | 0, colunaDaVaga = v => v / LIN | 0;

class Jogo {
  constructor(comeca = 0, rnd = Math.random) {
    const p = []; for (let f = 0; f < 2 * COL; f++) for (let i = 0; i < LIN; i++) p.push(f);
    const mistura = v => { for (let i = v.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [v[i], v[j]] = [v[j], v[i]]; } return v; };
    mistura(p);
    this.monte = p.splice(0, ESTRELAS);                       // ficam de fora o mesmo tanto de peças que entram de estrelas
    this.vaga = mistura([...p, ...Array(ESTRELAS).fill(ESTRELA)]); // o que tem em cada vaga; null = vazia
    this.aberta = Array(VAGAS).fill(false);
    this.vez = comeca; this.ganhou = -1; this.mao = null; this.compra();
  }
  compra() { // sem peça na mão: pega do monte; acabou o monte, quem está na vez escolhe uma virada sua
    const meu = this.monte.findIndex(f => ladoDe(f) === this.vez); // a estrela dá uma peça do próprio lado, se houver
    this.mao = this.monte.length ? this.monte.splice(Math.max(0, meu), 1)[0] : null;
    if (this.mao !== null) this.vez = ladoDe(this.mao);
  }
  // vagas em que dá para mexer agora
  podem() {
    const ok = [];
    for (let v = 0; v < VAGAS; v++) if (!this.aberta[v] && (this.mao !== null ? colunaDaVaga(v) === this.mao : ladoDaVaga(v) === this.vez && this.vaga[v] !== null)) ok.push(v);
    // a vaga vazia só serve quando não há mais virada na coluna: assim sempre se vira uma peça nova
    const viradas = ok.filter(v => this.vaga[v] !== null); return viradas.length ? viradas : ok;
  }
  // devolve o que saiu da vaga: figurinha, ESTRELA ou null
  joga(v) {
    if (this.ganhou >= 0 || !this.podem().includes(v)) return undefined;
    const saiu = this.vaga[v];
    if (this.mao === null) this.vaga[v] = null;
    else { this.vaga[v] = this.mao; this.aberta[v] = true; this.mao = null; }
    for (const l of [this.vez, 1 - this.vez]) if (this.ganhou < 0 && this.falta(l) === 0) this.ganhou = l;
    if (this.ganhou >= 0) return saiu;
    if (saiu === null || saiu === ESTRELA) this.compra();
    else { this.mao = saiu; this.vez = ladoDe(saiu); }
    return saiu;
  }
  falta(l) { return this.aberta.slice(l * COL * LIN, (l + 1) * COL * LIN).filter(a => !a).length; }
}
if (typeof module !== "undefined") module.exports = { Jogo, VAGAS, LIN, ladoDe };
