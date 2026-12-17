"use strict";
// Brinquedos e roupas: dados do mesmo jeito que a comida, mas ele não mastiga. veste = fica usando (dar de novo tira).
const pulinho = h => corpo([{}, { transform: `translateY(${-h}%) scale(.97,1.05)` }, { transform: "scale(1.05,.94)", offset: .88 }, {}], 400);
const BRINQUEDOS = {
  bola: { e: "⚽", async reage() {
    cara("riso"); const [x, y] = [200, M().topo];
    for (const dx of [-70, 80, -260]) {
      som.mola(); corpo([{}, { transform: "scale(1.04,.94)" }, { transform: "translateY(-5%)" }, {}], 420);
      const ida = solta("⚽", 1, { x: dx === 80 ? x - 70 : dx === -70 ? x : x + 80, y: y - 30, dx: dx === -70 ? -70 : dx === 80 ? 150 : -360, dy: 0, sobe: 150, ms: 620, tam: 84, gira: 360, reto: true });
      olhaPara(200, -60); await ida;
    }
    olhaPara(null); olhos("feliz"); som.risada(); await espera(400);
  } },
  carrinho: { e: "🚗", async reage() {
    mostra("carro", true); cara("riso"); bracos(true); sombra(false); som.vrum();
    await corpo([{}, { transform: "translateX(6%) rotate(3deg)", offset: .25 }, { transform: "translateX(-175%) rotate(-5deg)" }], 1100, 1, "forwards");
    som.buzina(); await corpo([{ transform: "translateX(175%) rotate(-5deg)" }, { transform: "translateX(-7%) rotate(4deg)", offset: .85 }, {}], 1100);
    mostra("carro", false); sombra(true); bracos(false); olhos("feliz"); await pulinho(8);
  } },
  foguete: { e: "🚀", async reage() {
    mostra("foguete", true); cara("o"); sombra(false); som.motor(); await treme(700, 1); cara("riso"); solta("💨", 5, { x: 200, y: 385, raio: 170, tam: 60 });
    await corpo([{}, { transform: "translateY(-230%)" }], 900, 1, "forwards"); mostra("foguete", false); mostra("sombrinha", true); olhos("feliz"); som.desce();
    await corpo([{ transform: "translateY(-230%)" }, { transform: "translate(-12%,-120%) rotate(8deg)" }, { transform: "translate(12%,-55%) rotate(-8deg)" }, {}], 2100);
    mostra("sombrinha", false); sombra(true); som.tombo(); await corpo([{ transform: "scale(1.1,.86)" }, {}], 260);
  } },
  balao: { e: "🎈", async reage() {
    mostra("balao", true); cara("riso"); som.enche();
    const b = (x, y, g) => ({ transform: `translate(${x}%,${y}%) rotate(${g}deg)` });
    await corpo([{}, b(5, -16, 5), b(-6, -24, -5), b(5, -18, 4), b(0, -22, 0)], 2300, 1, "forwards");
    mostra("balao", false); som.estoura(); cara("o"); solta("❤️", 6, { x: 300, y: 60, raio: 130, tam: 34 });
    await corpo([b(0, -22, 0), { transform: "scale(1.12,.84)", offset: .75 }, {}], 420); cara("riso"); olhos("feliz"); som.risada(); await espera(350);
  } },
  sabao: { e: "🧼", async reage() {
    mostra("espuma", true); olhos("feliz"); cara("riso"); som.esfrega(); solta("bolha", 12, { x: 200, y: 200, raio: 250, ms: 1900, tam: 48 });
    await corpo([{}, { transform: "rotate(-5deg) translateX(-3%)" }, { transform: "rotate(5deg) translateX(3%)" }, {}], 330, 5);
    mostra("espuma", false); som.magia(); olhos("brilho"); solta("✨", 10, { x: 200, y: 180, raio: 230 }); await pulinho(9); await espera(300);
  } },
  escova: { e: "🪥", async reage() {
    cara("dentes"); olhos("feliz"); som.esfrega();
    solta("🪥", 1, { x: boca()[0] + 90, y: boca()[1] + 16, dx: -150, ms: 480, tam: 110, reto: true, vezes: 4 }); solta("bolha", 7, { x: boca()[0], y: boca()[1], raio: 150, ms: 1900, tam: 26 });
    await treme(1900, .5); som.magia(); olhos("brilho"); solta("✨", 6, { x: boca()[0], y: boca()[1] + 20, raio: 120 }); await espera(900);
  } },
  trompete: { e: "🎺", async reage() {
    cara("o"); som.fanfarra(); solta("🎺", 1, { x: boca()[0], y: boca()[1] + 34, dx: 0, dy: -8, ms: 1700, tam: 120, reto: true });
    for (let k = 0; k < 4; k++) { solta("🎵", 2, { x: 130, y: 220, dx: k % 2 ? 130 : -150, dy: -190, ms: 1100, tam: 46 }); await corpo([{}, { transform: `rotate(${k % 2 ? 6 : -6}deg) scale(1.04,.97)` }, {}], 420); }
    cara("riso"); olhos("feliz"); await pulinho(8);
  } },
  tambor: { e: "🥁", async reage() {
    cara("riso"); const t = solta("🥁", 1, { x: 200, y: 352, ms: 2500, tam: 150, reto: true });
    for (let k = 0; k < 8; k++) { bracos(k % 2 === 0); som.tambor(k % 4 === 3); corpo([{}, { transform: `translateY(${k % 2 ? 0 : -4}%) scale(1.03,.96)` }, {}], 260); await espera(300); }
    bracos(true); olhos("feliz"); som.risada(); await t;
  } },
  cartola: { e: "🎩", veste: "cabeca", reage: () => experimenta("cartola") },
  coroa: { e: "👑", veste: "cabeca", reage: () => experimenta("coroa") },
  laco: { e: "🎀", veste: "cabeca", reage: () => experimenta("laco") },
  oculos: { e: "🕶️", veste: "olhos", reage: () => experimenta("oculos") },
};
async function experimenta(c) {
  const lugar = BRINQUEDOS[c].veste, tira = S.veste[lugar] === c;
  S.veste[lugar] = tira ? null : c; salva(); vesteRoupa(); som.pop();
  cara(tira ? "o" : "riso"); if (!tira) { olhos("feliz"); som.magia(); solta("✨", 7, { x: 200, y: M().topo, raio: 170 }); }
  await corpo([{}, { transform: "rotate(-7deg)" }, { transform: "rotate(7deg)" }, {}], 620, 2);
}
