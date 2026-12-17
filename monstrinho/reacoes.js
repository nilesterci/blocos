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
  pipoca: { e: "🍿", async reage() {
    cara("riso"); for (let k = 0; k < 7; k++) { som.pop(); solta("🍿", 2, { x: boca()[0], y: M().topo + 30, dx: (k % 3 - 1) * 150, dy: -110, cai: 150, ms: 900, tam: 44, gira: 200 }); await corpo([{}, { transform: `translateY(${-3 - k % 3 * 2}%)` }, {}], 210); }
    olhos("feliz"); await espera(350);
  } },
  bolo: { e: "🎂", async reage() {
    cara("riso"); olhos("brilho"); bracos(true); som.parabens(); for (let k = 0; k < 3; k++) { solta(["🎉", "🎊", "⭐"][k], 5, { x: 200, y: 110, raio: 240, cai: 60, ms: 1400, tam: 44, gira: 180 }); await corpo([{}, { transform: "translateY(-7%) rotate(5deg)" }, {}, { transform: "translateY(-7%) rotate(-5deg)" }, {}], 760); }
  } },
  pirulito: { e: "🍭", async reage() {
    cara("riso"); olhos("brilho"); som.magia(); const gira = corpo([{}, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, {}], 700, 4);
    for (const c of ["#ff5ab4", "#ffe500", "#62dd2c", "#2f9bff", "#a855ff", "#ff8a1f"]) { pele(c); som.gota(); await espera(430); }
    pele(null); await gira;
  } },
  ovo: { e: "🥚", async reage() {
    cara("reta"); som.mola(); await treme(500, 1); cara("fogo"); som.piu(); const [x, y] = boca();
    await solta("🐥", 1, { x, y: y + 30, dx: -60, dy: 326 - y, sobe: 60, ms: 620, tam: 78, reto: true }); cara("o");
    const t0 = performance.now(), anda = solta("🐥", 1, { x: x - 60, y: 356, dx: -260, pula: 5, ms: 1700, tam: 78, reto: true }); som.piu(); setTimeout(som.piu, 800);
    for (let t = 0; t < 1600; t = performance.now() - t0) { olhaPara(140 - 260 * t / 1700, 356); if (t > 500) cara("riso"); await espera(50); } await anda;
  } },
  repolho: { e: "🥬", async reage() { // pum!
    cara("reta"); olhos("normal"); await treme(600, .6); cara("o"); som.pum(); solta("puff", 5, { x: 300, y: 340, dx: 130, dy: -20, ms: 1500, tam: 70 });
    await corpo([{}, { transform: "translateY(-13%) rotate(-8deg)" }, { transform: "scale(1.06,.93)", offset: .85 }, {}], 480); await espera(250);
    cara("riso"); olhos("feliz"); som.risada(); await corpo([{}, { transform: "translateY(-3%)" }, {}], 230, 4);
  } },
  coco: { e: "🥥", async reage() {
    olhaPara(200, -100); cara("o"); await solta("🥥", 1, { x: 200, y: -140, dy: M().topo + 120, ms: 480, tam: 90, reto: true }); som.tombo();
    corpo([{ transform: "scale(1.12,.8)" }, { transform: "scale(.97,1.04)" }, {}], 420); solta("🥥", 1, { x: 200, y: M().topo - 20, dx: 260, dy: 180, sobe: 120, ms: 800, tam: 90, gira: 400, reto: true });
    olhaPara(null); olhos("aperta"); cara("careta"); som.tontura(); orbita("⭐", 4, 1900, M().topo, 120); await corpo([{}, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, {}], 950, 2);
  } },
  cebola: { e: "🧅", async reage() {
    cara("careta"); olhos("feliz"); som.choro();
    for (let k = 0; k < 7; k++) { for (const [x, y] of M().olhos) solta("gota", 1, { x, y: y + 20, dx: x < 200 ? -90 : 90, dy: -20, cai: 230, ms: 900, tam: 24 }); corpo([{}, { transform: "translateY(1.5%)" }, {}], 200); await espera(220); }
    cara("riso"); som.risada(); await corpo([{}, { transform: "translateY(-4%)" }, {}], 240, 3);
  } },
  cogumelo: { e: "🍄", async reage() {
    cara("o"); som.encolhe(); await corpo([1, .75, .85, .5, .6, .32].map(s => ({ transform: `scale(${s})` })), 900, 1, "forwards");
    som.fininho(); cara("riso"); const pq = (x, y) => ({ transform: `translate(${x}%,${y}%) scale(.32)` });
    await corpo([pq(0, 0), pq(-16, -10), pq(-30, 0), pq(-5, -10), pq(15, 0), pq(25, -10), pq(30, 0), pq(15, -10), pq(0, 0)], 1700, 1, "forwards");
    som.cresce(); await corpo([.32, .7, .55, 1.15, 1].map(s => ({ transform: `scale(${s})` })), 700);
  } },
  macarrao: { e: "🍝", async reage() {
    cara("o"); mostra("macarrao", true); const f = $m(".macarrao"); f.style.transformOrigin = `${boca()[0]}px ${boca()[1] + 14}px`; som.chupa();
    corpo([{}, { transform: "scale(.97,1.03)" }, {}], 300, 5); await f.animate([{ transform: "none" }, { transform: "scale(.9,.75) rotate(6deg)" }, { transform: "scale(.7,.5) rotate(-6deg)" }, { transform: "scale(.3,0)" }], 1500).finished;
    mostra("macarrao", false); som.pop(); cara("riso"); olhos("feliz"); await espera(500);
  } },
  mel: { e: "🍯", async reage() {
    cara("riso"); som.abelha(); const fim = orbita("🐝", 3, 2600, 170, 215), t0 = performance.now();
    for (let t = 0; t < 2500; t = performance.now() - t0) { const a = t / 2600 * Math.PI * 4; olhaPara(200 + 260 * Math.cos(a), 190 + 160 * Math.sin(a)); await espera(50); }
    await fim; olhaPara(null); olhos("feliz");
  } },
  refri: { e: "🥤", async reage() { // soluço
    for (let k = 0; k < 4; k++) { cara("reta"); await espera(260); cara("o"); som.soluco(); solta("bolha", 3, { x: boca()[0], y: boca()[1], dx: (k % 2 ? 1 : -1) * 70, dy: -150, ms: 900, tam: 30 }); await corpo([{}, { transform: "translateY(-9%) scale(.95,1.07)" }, {}], 270); }
    cara("riso"); olhos("feliz"); som.risada(); await espera(400);
  } },
  chiclete: { e: "🍬", async reage() {
    cara("reta"); mostra("chiclete", true); som.enche(); olhaPara(200, 300);
    await $m(".chiclete").animate([.05, .4, .3, .7, .6, 1.25].map(s => ({ transform: `scale(${s})` })), 1500).finished;
    mostra("chiclete", false); olhaPara(null); som.estoura(); solta("goma", 11, { x: boca()[0], y: boca()[1], raio: 210, cai: 70, tam: 26 }); cara("o"); await corpo([{ transform: "scale(1.1,.9)" }, {}], 350);
    cara("riso"); olhos("feliz"); som.risada(); await espera(500);
  } },
};
// Surpresas escondidas: ninguém avisa, a criança descobre mexendo. As sem reage() estão no jogo.js.
const SURPRESAS = {
  cocega: { e: "🤭" }, // tocar 3 vezes no monstrinho
  nuvem: { e: "🌧️" },  // tocar na nuvem
  soneca: { e: "😴" }, // ficar um tempo sem mexer
  arroto: { e: "💨", async reage() { // a mesma comida 3 vezes seguidas
    cara("reta"); await corpo([{}, { transform: "scale(1.12,1.04)" }, { transform: "scale(1.16,1.06)" }], 600, 1, "forwards");
    cara("fogo"); som.arroto(); solta("bolha", 12, { x: boca()[0], y: boca()[1], raio: 260, ms: 1700, tam: 46 });
    await corpo([{ transform: "scale(1.16,1.06)" }, { transform: "scale(.94,1.03)" }, {}], 480); olhos("feliz"); cara("riso"); som.risada(); await espera(700);
  } },
  arco: { e: "🌈", async reage() { // pimenta e logo depois sorvete
    olhos("brilho"); cara("riso"); som.magia(); $("arco").classList.add("show"); solta("💨", 5, { x: 200, y: 60, raio: 190, tam: 48 });
    await corpo([{}, { transform: "translateY(-8%)" }, {}], 520, 3); await espera(500); $("arco").classList.remove("show");
  } },
};
Object.assign(SURPRESAS, {
  colo: { e: "🤗" },   // pegar o monstrinho com o dedo e levantar
  festa: { e: "🥳", async reage() { // bolo e balão, em qualquer ordem
    cara("riso"); olhos("feliz"); bracos(true); som.parabens();
    for (let k = 0; k < 5; k++) { solta(["🎈", "🎉", "🎁", "🎊", "💛"][k], 6, { x: 200, y: 180, raio: 270, ms: 1500, tam: 54, gira: 90 }); await corpo([{}, { transform: `translate(${k % 2 ? 5 : -5}%,-9%) rotate(${k % 2 ? 8 : -8}deg)` }, {}], 480); }
  } },
});
// O jeito de cada monstrinho mostrar que gostou.
const SATISFEITO = {
  verde: () => { som.pulo(); return corpo([{}, { transform: "translateY(-10%) scale(.96,1.06)" }, { transform: "scale(1.06,.94)", offset: .9 }, {}], 360, 2); },
  roxo: () => { som.mola(); return corpo([{}, { transform: "scale(.86,1.18)" }, { transform: "scale(1.12,.86)" }, { transform: "scale(.96,1.06)" }, {}], 760); },
  laranja: () => { som.sacode(); bracos(true); return corpo([{}, { transform: "translateX(-5%) rotate(-7deg)" }, { transform: "translateX(5%) rotate(7deg)" }, {}], 380, 2); },
  azul: () => { som.gota(); return corpo([{}, { transform: "scale(1.1,.9)" }, { transform: "scale(.92,1.1)" }, { transform: "scale(1.06,.95)" }, {}], 420, 2); },
  rosa: () => { som.magia(); solta("💖", 5, { x: 200, y: 60, raio: 190, tam: 38 }); return corpo([{}, { transform: "translateY(-9%) rotate(8deg)" }, {}], 420, 2); },
  amarelo: () => { som.tambor(true); return corpo([{}, { transform: "translateX(-6%)" }, { transform: "translateY(-8%)" }, { transform: "translateX(6%)" }, {}], 760); },
};
