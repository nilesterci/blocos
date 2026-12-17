"use strict";
// Alimentos e o que cada um provoca. Cada reação é curta (até ~3 s), alegre, e o jogo.js devolve o monstrinho ao normal no fim.
// As ferramentas (cara, olhos, corpo, solta, som, espera...) também vêm do jogo.js.
const deitado = y => ({ transform: `translate(44%,${y}%) rotate(-84deg)` });
const boia = (y, g) => ({ transform: `translateY(${y}%) scale(1.14,1.08) rotate(${g}deg)` });
const COMIDAS = {
  maca: { e: "🍎", async reage() {
    cara("riso"); olhos("brilho"); som.magia(); solta("✨", 9, { x: 200, y: 130, raio: 230 });
    await corpo([{}, { transform: "translateY(-11%) scale(.97,1.05)" }, {}], 420, 2); await espera(500);
  } },
  banana: { e: "🍌", async reage() {
    cara("o"); som.escorrega(); solta("🍌", 1, { x: 200, y: 372, dx: 190, ms: 1000, gira: 500 });
    await corpo([{}, { transform: "translate(24%,-34%) rotate(-40deg)", offset: .4 }, deitado(-33)], 620, 1, "forwards");
    som.tombo(); cara("riso"); olhos("feliz"); som.risada();
    await corpo([deitado(-33), deitado(-37), deitado(-33)], 230, 4, "forwards");
    await corpo([deitado(-33), { transform: "rotate(10deg)", offset: .7 }, {}], 560);
  } },
  pimenta: { e: "🌶️", async reage() {
    pele("#ff3b30"); cara("o"); bracos(true); await treme(500, 2);
    cara("fogo"); mostra("fogo", true); som.fogo(); treme(1300, 1.4);
    await $m(".fogo").animate([{ transform: "scale(.1)" }, { transform: "scale(1.15)" }, { transform: "scale(.95)" }, { transform: "scale(1.1)" }, { transform: "scale(0)" }], 1350).finished;
    mostra("fogo", false); cara("o"); pele(null); bracos(false);
    solta("💨", 3, { x: boca()[0], y: boca()[1], dx: 60, dy: -150, tam: 46 }); som.sopro(); await espera(550);
  } },
  limao: { e: "🍋", async reage() {
    cara("careta"); olhos("aperta"); pele("#e6f03a"); som.azedo();
    await corpo([{}, { transform: "scale(.84,1.07)" }, { transform: "scale(.89,1.04)" }, { transform: "scale(.84,1.07)" }, { transform: "scale(.89,1.04)" }, {}], 1250);
    cara("o"); olhos("normal"); pele(null); await corpo([{}, { transform: "rotate(-6deg)" }, { transform: "rotate(6deg)" }, {}], 170, 3);
  } },
  melancia: { e: "🍉", async reage() {
    for (let k = 0; k < 6; k++) {
      const l = k % 2 ? 1 : -1;
      cara("o"); som.cospe(); solta("semente", 2, { x: boca()[0], y: boca()[1] + 14, dx: 190 * l, dy: -30 - k * 22, cai: 190, ms: 900, tam: 20 });
      corpo([{}, { transform: `rotate(${5 * l}deg) scale(1.03,.97)` }, {}], 200); await espera(140); cara("reta"); await espera(130);
    }
  } },
  sorvete: { e: "🍦", async reage() {
    cara("careta"); pele("#7fd8ff"); await treme(400, 1); mostra("gelo", true); som.gelo(); parado(true);
    solta("❄️", 6, { x: 200, y: 180, raio: 210, ms: 1500 }); await treme(1200, .5);
    parado(false); mostra("gelo", false); pele(null); som.quebra(); solta("gelinho", 10, { x: 200, y: 210, raio: 230, cai: 90, tam: 30 });
    cara("riso"); olhos("feliz"); await corpo([{}, { transform: "translateY(-12%)" }, {}], 460);
  } },
  biscoito: { e: "🍪", async reage() {
    mostra("migalhas", true); olhos("feliz"); som.risada(); await corpo([{}, { transform: "translateY(-3%)" }, {}], 260, 3); await espera(500);
    olhos("normal"); som.sacode(); solta("migalha", 12, { x: boca()[0], y: boca()[1], raio: 190, cai: 120, tam: 18 }); mostra("migalhas", false);
    await corpo([{}, { transform: "rotate(-9deg)" }, { transform: "rotate(9deg)" }, {}], 200, 3);
  } },
  brocolis: { e: "🥦", async reage() {
    cara("riso"); bracos(true); som.cresce();
    await corpo([1, 1.1, 1.05, 1.2, 1.15, 1.28].map(s => ({ transform: `scale(${s})` })), 1000, 1, "forwards");
    olhos("feliz"); solta("💪", 2, { x: 200, y: 110, raio: 200, tam: 56 }); await espera(750); bracos(false); som.encolhe();
    await corpo([{ transform: "scale(1.28)" }, { transform: "scale(.92,.86)", offset: .6 }, {}], 480);
  } },
  cenoura: { e: "🥕", async reage() {
    mostra("coelho", true); olhos("brilho"); som.pop();
    await $m(".coelho").animate([{ transform: "translateY(160px)" }, { transform: "translateY(-14px)" }, { transform: "none" }], 360).finished;
    cara("riso");
    for (const x of [-9, 9, 0]) { som.pulo(); await corpo([{}, { transform: `translate(${x}%,-15%) scale(.95,1.07)` }, { transform: "scale(1.06,.93)", offset: .9 }, {}], 480); }
    await $m(".coelho").animate([{ transform: "none" }, { transform: "translateY(170px)" }], 240).finished; mostra("coelho", false);
  } },
  uva: { e: "🍇", async reage() {
    pele("#8a3dff"); cara("o"); bracos(true); som.enche();
    await corpo([{}, boia(-13, -3)], 900, 1, "forwards");
    await corpo([boia(-13, -3), boia(-16, 4), boia(-13, -3)], 800, 1, "forwards");
    som.murcha(); pele(null); bracos(false); olhos("feliz"); solta("💨", 3, { x: boca()[0], y: boca()[1], raio: 160, tam: 44 });
    await corpo([boia(-13, -3), { transform: "translate(-9%,-9%) rotate(12deg)" }, { transform: "translate(8%,-5%) rotate(-12deg)" }, { transform: "scale(1.08,.88)", offset: .85 }, {}], 780);
  } },
  queijo: { e: "🧀", async reage() { // um ratinho passa correndo, e ele acompanha com os olhos
    cara("o"); som.ratinho(); const ms = 2000, t0 = performance.now(), r = solta("🐁", 1, { x: 430, y: 366, dx: -470, ms, tam: 76, reto: true });
    for (let t = 0; t < ms; t = performance.now() - t0) { olhaPara(430 - 470 * t / ms, 366); if (t > ms / 2) cara("riso"); await espera(50); }
    await r; olhaPara(null); olhos("feliz"); som.risada(); await corpo([{}, { transform: "translateY(-4%)" }, {}], 220, 2);
  } },
  leite: { e: "🥛", async reage() {
    mostra("bigode", true); olhos("feliz"); som.pop(); await corpo([{}, { transform: "rotate(5deg)" }, { transform: "rotate(-5deg)" }, {}], 620, 2);
    olhos("normal"); cara("o"); som.arroto(); solta("bolha", 5, { x: boca()[0], y: boca()[1], dx: 60, dy: -190, ms: 1200, tam: 34 });
    await corpo([{}, { transform: "scale(1.06,.94)" }, {}], 440);
  } },
};
// Surpresas escondidas: ninguém avisa, a criança descobre mexendo. As sem reage() estão no jogo.js.
const SURPRESAS = {
  cocega: { e: "🤭" }, // tocar 3 vezes no monstrinho
  nuvem: { e: "🌧️" },  // tocar na nuvem
  soneca: { e: "😴" }, // ficar um tempo sem mexer
  arroto: { e: "🫧", async reage() { // a mesma comida 3 vezes seguidas
    cara("reta"); await corpo([{}, { transform: "scale(1.12,1.04)" }, { transform: "scale(1.16,1.06)" }], 600, 1, "forwards");
    cara("fogo"); som.arroto(); solta("bolha", 12, { x: boca()[0], y: boca()[1], raio: 260, ms: 1700, tam: 46 });
    await corpo([{ transform: "scale(1.16,1.06)" }, { transform: "scale(.94,1.03)" }, {}], 480); olhos("feliz"); cara("riso"); som.risada(); await espera(700);
  } },
  arco: { e: "🌈", async reage() { // pimenta e logo depois sorvete
    olhos("brilho"); cara("riso"); som.magia(); $("arco").classList.add("show"); solta("💨", 5, { x: 200, y: 60, raio: 190, tam: 48 });
    await corpo([{}, { transform: "translateY(-8%)" }, {}], 520, 3); await espera(500); $("arco").classList.remove("show");
  } },
};
// O jeito de cada monstrinho mostrar que gostou.
const SATISFEITO = {
  verde: () => { som.pulo(); return corpo([{}, { transform: "translateY(-10%) scale(.96,1.06)" }, { transform: "scale(1.06,.94)", offset: .9 }, {}], 360, 2); },
  roxo: () => { som.mola(); return corpo([{}, { transform: "scale(.86,1.18)" }, { transform: "scale(1.12,.86)" }, { transform: "scale(.96,1.06)" }, {}], 760); },
  laranja: () => { som.sacode(); bracos(true); return corpo([{}, { transform: "translateX(-5%) rotate(-7deg)" }, { transform: "translateX(5%) rotate(7deg)" }, {}], 380, 2); },
};
