"use strict";
// Os monstrinhos, em SVG de 400x400. Só desenho: quem mexe neles é o jogo.js.
const INK = "#160a2e";
function pelo() { // contorno peludo do laranja: um quadrado redondo com gominhos
  const n = 22, p = Array.from({ length: n }, (_, k) => {
    const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** -.25;
    return [200 + 150 * c * q, 228 + 142 * s * q];
  });
  return `M${p[0].map(v => v.toFixed(1)).join(" ")}` + p.map(([x, y], k) => {
    const [x2, y2] = p[(k + 1) % n], mx = (x + x2) / 2, my = (y + y2) / 2, d = Math.hypot(mx - 200, my - 228);
    return ` Q${(mx + (mx - 200) / d * 24).toFixed(1)} ${(my + (my - 228) / d * 24).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }).join("") + "Z";
}
// pede = quantas coisas descobertas (comidas e brinquedos) libertam o monstrinho. topo = onde vai o chapéu. olhos: [x, y, raio]. boca: [x, y, meia largura]
const MONSTROS = [
  { id: "verde", cor: "#62dd2c", barriga: "#d4ffae", ceu: "#86dcff", chao: "#ffd04a", pede: 0, topo: 66, dentes: 2,
    corpo: "M200 60 C310 60 362 150 362 250 C362 345 300 380 200 380 C100 380 38 345 38 250 C38 150 90 60 200 60Z",
    atras: `<path d="M92 112 L84 42 L146 78Z M308 112 L316 42 L254 78Z" fill="#ffe500"/>`,
    olhos: [[148, 158, 42], [252, 158, 42]], boca: [200, 236, 84], bracos: [[52, 262], [348, 262]] },
  { id: "roxo", cor: "#a855ff", barriga: "#e3c8ff", ceu: "#ffdf52", chao: "#ff8f4a", pede: 3, topo: 40, dentes: 2,
    corpo: "M200 34 C284 34 304 92 308 172 C314 262 336 380 200 380 C64 380 86 262 92 172 C96 92 116 34 200 34Z",
    atras: `<path d="M200 44 C196 14 216 8 214 -14" fill="none"/><circle cx="214" cy="-22" r="17" fill="#ff1f6b"/>`,
    olhos: [[200, 140, 62]], boca: [200, 248, 66], bracos: [[92, 262], [308, 262]] },
  { id: "laranja", cor: "#ff8a1f", barriga: "#ffd9a8", ceu: "#5fe6cf", chao: "#8f7bff", pede: 6, topo: 82, dentes: 1,
    corpo: pelo(),
    atras: `<circle cx="72" cy="96" r="44" fill="var(--cor)"/><circle cx="72" cy="96" r="22" fill="#ff5ab4"/><circle cx="328" cy="96" r="44" fill="var(--cor)"/><circle cx="328" cy="96" r="22" fill="#ff5ab4"/>`,
    olhos: [[118, 168, 30], [200, 148, 40], [282, 168, 30]], boca: [200, 240, 104], bracos: [[44, 266], [356, 266]] },
  { id: "azul", cor: "#2f9bff", barriga: "#bfe4ff", ceu: "#ffb0dc", chao: "#7ee03a", pede: 10, topo: 150, dentes: 1, // olhos no alto de dois talos
    corpo: "M200 150 C300 150 344 210 350 286 C354 340 350 384 326 384 C306 384 304 362 284 362 C262 362 262 384 242 384 C220 384 222 362 200 362 C178 362 180 384 158 384 C138 384 138 362 116 362 C96 362 94 384 74 384 C50 384 46 340 50 286 C56 210 100 150 200 150Z",
    atras: `<path d="M132 190 L118 80 M268 190 L282 80" stroke-width="44"/><path d="M132 190 L118 80 M268 190 L282 80" stroke="var(--cor)" stroke-width="26"/>`,
    olhos: [[116, 74, 46], [284, 74, 46]], boca: [200, 226, 82], bracos: [[62, 280], [338, 280]] },
  { id: "rosa", cor: "#ff5ab4", barriga: "#ffd1ea", ceu: "#c9f36a", chao: "#22c7bd", pede: 15, topo: 74, dentes: 2, // unicórnio gorducho
    corpo: "M200 70 C262 70 286 110 292 154 C340 178 372 226 366 284 C360 350 300 382 200 382 C100 382 40 350 34 284 C28 226 60 178 108 154 C114 110 138 70 200 70Z",
    atras: `<path d="M126 128 L92 62 L160 88Z M274 128 L308 62 L240 88Z" fill="var(--cor)"/><path d="M178 84 L206 -20 L228 84Z" fill="#ffe500"/><path d="M186 52 L222 40 M193 22 L214 14" stroke-width="7"/>`,
    olhos: [[150, 164, 38], [250, 164, 38]], boca: [200, 236, 70], bracos: [[42, 280], [358, 280]] },
  { id: "amarelo", cor: "#ffd21f", barriga: "#fff3b0", ceu: "#a78bff", chao: "#ff7aa8", pede: 20, topo: 52, dentes: 2, // dragãozinho de quatro olhos
    corpo: "M120 56 H280 C330 56 346 92 346 140 V300 C346 356 310 380 200 380 C90 380 54 356 54 300 V140 C54 92 70 56 120 56Z",
    atras: `<path d="M62 120 L14 100 L50 168 L4 168 L52 222Z M338 120 L386 100 L350 168 L396 168 L348 222Z" fill="#ff7a1a"/><path d="M130 62 L116 14 L166 56Z M270 62 L284 14 L234 56Z" fill="#ff7a1a"/>`,
    olhos: [[130, 128, 28], [270, 128, 28], [168, 178, 26], [232, 178, 26]], boca: [200, 246, 96], bracos: [[62, 270], [338, 270]] },
];
const caminhoBoca = (x, y, w, sobe, desce) => `M${x - w} ${y} Q${x} ${y + sobe} ${x + w} ${y} Q${x} ${y + desce} ${x - w} ${y}Z`;

function desenho(m, pre = "") { // pre separa os ids das miniaturas
  const [bx, by, bw] = m.boca;
  const braco = ([x, y], l) => {
    const d = `M${x} ${y} q${l * 34} 8 ${l * 40} 50`;
    return `<g class="braco ${l < 0 ? "e" : "d"}" style="transform-origin:${x}px ${y}px"><path d="${d}" stroke="${INK}" stroke-width="42"/><path d="${d}" stroke="var(--cor)" stroke-width="24"/></g>`;
  };
  const olho = ([x, y, r]) => `<g transform="translate(${x} ${y})">
    <g class="aberto"><circle r="${r}" fill="#fff"/><g class="pupila"><circle r="${r * .56}" fill="${INK}" stroke="none"/><circle cx="${r * .2}" cy="${-r * .2}" r="${r * .18}" fill="#fff" stroke="none"/>
      <path class="estrela" d="M0 ${-r * .46} L${r * .13} ${-r * .13} L${r * .46} 0 L${r * .13} ${r * .13} L0 ${r * .46} L${-r * .13} ${r * .13} L${-r * .46} 0 L${-r * .13} ${-r * .13}Z" fill="#ffe500" stroke="none"/></g></g>
    <path class="arco" d="M${-r * .8} ${r * .25} Q0 ${-r * 1.1} ${r * .8} ${r * .25}" fill="none" stroke-width="12"/>
    <path class="x" d="M${-r * .6} ${-r * .5} L${r * .4} 0 L${-r * .6} ${r * .5}" fill="none" stroke-width="12" transform="scale(${x > 200 ? -1 : 1} 1)"/></g>`;
  const boca = caminhoBoca(bx, by, bw, 36, 44), dente = x => `<rect x="${x}" y="${by - 40}" width="28" height="${bw < 72 ? 50 : 60}" rx="6"/>`;
  const migalhas = [[-74, -8, 9], [-52, 22, 7], [60, 14, 10], [84, -14, 7], [-20, 52, 8], [26, 50, 6], [-90, 18, 6], [40, -30, 7]];
  const p = (x, y) => `${bx + x} ${by + y}`, T = m.topo, o0 = m.olhos[0], oN = m.olhos[m.olhos.length - 1];
  const emoji = (c, e, x, y, t, g = 0) => `<text class="${c}" x="${x}" y="${y}" font-size="${t}" text-anchor="middle" stroke="none"${g ? ` transform="rotate(${g} ${x} ${y - t * .35})"` : ""}>${e}</text>`;
  const espuma = [[70, 150, 34], [110, 100, 40], [170, 76, 44], [235, 80, 40], [295, 108, 38], [334, 160, 34], [60, 230, 36], [340, 240, 38], [78, 310, 40], [322, 316, 40], [140, 350, 34], [255, 352, 36], [200, 340, 30]];
  return `<svg class="monstro" viewBox="0 0 400 400" style="--cor:${m.cor}" data-olho="normal" role="img" aria-label="monstrinho ${m.id}">
  <ellipse class="sombra" cx="200" cy="388" rx="140" ry="16"/>
  <g class="corpo"><g class="respira" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
    ${emoji("sombrinha", "☂️", 200, T + 10, 300)}${emoji("balao", "🎈", 352, 150, 190)}
    <g class="coelho"><path d="M150 90 C110 -10 120 -70 146 -70 C176 -70 184 10 176 84Z M250 90 C290 -10 280 -70 254 -70 C224 -70 216 10 224 84Z" fill="#fff"/><path d="M152 50 C138 0 140 -34 148 -34 C158 -34 162 10 162 50Z M248 50 C262 0 260 -34 252 -34 C242 -34 238 10 238 50Z" fill="#ff9ecb" stroke="none"/></g>
    ${m.atras}
    <ellipse cx="140" cy="378" rx="42" ry="20" fill="var(--cor)"/><ellipse cx="260" cy="378" rx="42" ry="20" fill="var(--cor)"/>
    <g fill="none">${braco(m.bracos[0], -1)}${braco(m.bracos[1], 1)}</g>
    <path d="${m.corpo}" fill="var(--cor)"/>
    <ellipse cx="200" cy="336" rx="74" ry="34" fill="${m.barriga}" stroke="none"/>
    ${m.olhos.map(olho).join("")}
    <g stroke="none" fill="#ff5a7d" opacity=".55"><circle cx="${bx - bw - 22}" cy="${by - 6}" r="17"/><circle cx="${bx + bw + 22}" cy="${by - 6}" r="17"/></g>
    <clipPath id="${pre}corte"><path class="boca" d="${boca}"/></clipPath>
    <path class="boca" d="${boca}" fill="#6b0c2c"/>
    <g clip-path="url(#${pre}corte)" stroke="none"><ellipse class="lingua" cx="${bx}" cy="${by + 60}" rx="${bw * .6}" ry="30" fill="#ff5a7d"/><g class="dentes" fill="#fff">${dente(bx - 34)}${m.dentes > 1 ? dente(bx + 6) : ""}</g></g>
    <g class="migalhas" stroke-width="3" fill="#c9812f">${migalhas.map(([x, y, r]) => `<circle cx="${bx + x}" cy="${by + y}" r="${r}"/>`).join("")}</g>
    <g class="macarrao" fill="none" stroke-linecap="round">${[-30, -10, 10, 30].map((x, k) => { const d = `M${p(x * .6, 14)} C${p(x * 1.6, 60)} ${p(x * .4, 90)} ${p(x * 1.3, 128 + k % 2 * 18)}`; return `<path d="${d}" stroke-width="20"/><path d="${d}" stroke="#ffe08a" stroke-width="10"/>`; }).join("")}</g>
    <g class="chiclete" style="transform-origin:${bx}px ${by + 16}px"><circle cx="${bx}" cy="${by + 16}" r="92" fill="#ff8fd0" fill-opacity=".94"/><path d="M${p(-52, -22)} Q${p(-40, -52)} ${p(-12, -56)}" fill="none" stroke="#fff" stroke-width="12"/></g>
    <g class="oculos">${m.olhos.map(([x, y, r]) => `<rect x="${x - r * 1.1}" y="${y - r * .85}" width="${r * 2.2}" height="${r * 1.75}" rx="${r * .5}" fill="#23233a"/><path d="M${x - r * .6} ${y + r * .1} L${x - r * .1} ${y - r * .45}" stroke="#fff" stroke-width="9"/>`).join("")}${m.olhos.length > 1 ? `<path d="M${o0[0] + o0[2]} ${o0[1] - 6} H${m.olhos[1][0] - m.olhos[1][2]}" fill="none"/>` : `<path d="M${o0[0] - o0[2]} ${o0[1] - 14} H${o0[0] - 98} M${oN[0] + oN[2]} ${oN[1] - 14} H${oN[0] + 98}" fill="none"/>`}</g>
    <g class="cartola"><path d="M146 ${T + 4} V${T - 92} Q200 ${T - 106} 254 ${T - 92} V${T + 4}Z" fill="#3a2a78"/><path d="M146 ${T - 18} H254 V${T - 38} H146Z" fill="#ff1f6b"/><path d="M104 ${T + 8} Q200 ${T - 14} 296 ${T + 8}" fill="none" stroke-width="22"/></g>
    <g class="coroa"><path d="M128 ${T + 10} L114 ${T - 70} L160 ${T - 34} L200 ${T - 92} L240 ${T - 34} L286 ${T - 70} L272 ${T + 10} Q200 ${T - 8} 128 ${T + 10}Z" fill="#ffc400"/><circle cx="200" cy="${T - 26}" r="11" fill="#ff1f6b" stroke-width="6"/><circle cx="154" cy="${T - 14}" r="8" fill="#2f9bff" stroke-width="6"/><circle cx="246" cy="${T - 14}" r="8" fill="#2f9bff" stroke-width="6"/></g>
    <g class="laco"><path d="M200 ${T - 8} L128 ${T - 48} Q112 ${T - 8} 128 ${T + 32}Z M200 ${T - 8} L272 ${T - 48} Q288 ${T - 8} 272 ${T + 32}Z" fill="#ff1f6b"/><circle cx="200" cy="${T - 8}" r="21" fill="#ff8fd0"/></g>
    <g class="espuma" fill="#fff" stroke-width="5">${espuma.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
    ${emoji("carro", "🚗", 200, 404, 300)}${emoji("foguete", "🚀", 200, 430, 250, -45)}
    <path class="bigode" d="M${p(-bw, -12)} Q${p(-bw * .5, -46)} ${p(0, -18)} Q${p(bw * .5, -46)} ${p(bw, -12)} Q${p(bw * .5, 14)} ${p(0, 2)} Q${p(-bw * .5, 14)} ${p(-bw, -12)}Z" fill="#fff" stroke-width="6"/>
    <g class="fogo" style="transform-origin:${bx}px ${by + 10}px"><path d="M${p(0, 6)} C${p(-70, 60)} ${p(-64, 120)} ${p(-34, 134)} C${p(-38, 112)} ${p(-18, 104)} ${p(-12, 150)} C${p(0, 176)} ${p(12, 160)} ${p(12, 136)} C${p(26, 110)} ${p(36, 116)} ${p(40, 134)} C${p(66, 110)} ${p(64, 58)} ${p(0, 6)}Z" fill="#ff8a00"/><path d="M${p(0, 16)} C${p(-34, 60)} ${p(-26, 96)} ${p(0, 118)} C${p(26, 96)} ${p(34, 60)} ${p(0, 16)}Z" fill="#ffe500" stroke="none"/></g>
    <g class="gelo"><rect x="22" y="22" width="356" height="364" rx="40" fill="#bff2ff" fill-opacity=".6"/><path d="M60 80 L110 44 M60 130 L170 50 M330 340 L350 320" fill="none" stroke="#fff" stroke-width="12"/></g>
  </g></g></svg>`;
}
