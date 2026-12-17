"use strict";
// Os três monstrinhos, em SVG de 400x400. Só desenho: quem mexe neles é o jogo.js.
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
// pede = quantas comidas descobertas libertam o monstrinho. olhos: [x, y, raio]. boca: [x, y, meia largura]
const MONSTROS = [
  { id: "verde", cor: "#62dd2c", barriga: "#d4ffae", ceu: "#86dcff", chao: "#ffd04a", pede: 0,
    corpo: "M200 60 C310 60 362 150 362 250 C362 345 300 380 200 380 C100 380 38 345 38 250 C38 150 90 60 200 60Z",
    atras: `<path d="M92 112 L84 42 L146 78Z M308 112 L316 42 L254 78Z" fill="#ffe500"/>`,
    olhos: [[148, 158, 42], [252, 158, 42]], boca: [200, 236, 84], bracos: [[52, 262], [348, 262]] },
  { id: "roxo", cor: "#a855ff", barriga: "#e3c8ff", ceu: "#ffdf52", chao: "#ff8f4a", pede: 4,
    corpo: "M200 34 C284 34 304 92 308 172 C314 262 336 380 200 380 C64 380 86 262 92 172 C96 92 116 34 200 34Z",
    atras: `<path d="M200 44 C196 14 216 8 214 -14" fill="none"/><circle cx="214" cy="-22" r="17" fill="#ff1f6b"/>`,
    olhos: [[200, 140, 62]], boca: [200, 248, 66], bracos: [[92, 262], [308, 262]] },
  { id: "laranja", cor: "#ff8a1f", barriga: "#ffd9a8", ceu: "#5fe6cf", chao: "#8f7bff", pede: 8,
    corpo: pelo(),
    atras: `<circle cx="72" cy="96" r="44" fill="var(--cor)"/><circle cx="72" cy="96" r="22" fill="#ff5ab4"/><circle cx="328" cy="96" r="44" fill="var(--cor)"/><circle cx="328" cy="96" r="22" fill="#ff5ab4"/>`,
    olhos: [[118, 168, 30], [200, 148, 40], [282, 168, 30]], boca: [200, 240, 104], bracos: [[44, 266], [356, 266]] },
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
  const boca = caminhoBoca(bx, by, bw, 36, 44), dente = x => `<rect x="${x}" y="${by - 40}" width="28" height="${m.id === "roxo" ? 50 : 60}" rx="6"/>`;
  const migalhas = [[-74, -8, 9], [-52, 22, 7], [60, 14, 10], [84, -14, 7], [-20, 52, 8], [26, 50, 6], [-90, 18, 6], [40, -30, 7]];
  const p = (x, y) => `${bx + x} ${by + y}`;
  return `<svg class="monstro" viewBox="0 0 400 400" style="--cor:${m.cor}" data-olho="normal" role="img" aria-label="monstrinho ${m.id}">
  <ellipse class="sombra" cx="200" cy="388" rx="140" ry="16"/>
  <g class="corpo"><g class="respira" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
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
    <g clip-path="url(#${pre}corte)" stroke="none"><ellipse class="lingua" cx="${bx}" cy="${by + 60}" rx="${bw * .6}" ry="30" fill="#ff5a7d"/><g class="dentes" fill="#fff">${dente(bx - 34)}${m.id === "laranja" ? "" : dente(bx + 6)}</g></g>
    <g class="migalhas" stroke-width="3" fill="#c9812f">${migalhas.map(([x, y, r]) => `<circle cx="${bx + x}" cy="${by + y}" r="${r}"/>`).join("")}</g>
    <path class="bigode" d="M${p(-bw, -12)} Q${p(-bw * .5, -46)} ${p(0, -18)} Q${p(bw * .5, -46)} ${p(bw, -12)} Q${p(bw * .5, 14)} ${p(0, 2)} Q${p(-bw * .5, 14)} ${p(-bw, -12)}Z" fill="#fff" stroke-width="6"/>
    <g class="fogo" style="transform-origin:${bx}px ${by + 10}px"><path d="M${p(0, 6)} C${p(-70, 60)} ${p(-64, 120)} ${p(-34, 134)} C${p(-38, 112)} ${p(-18, 104)} ${p(-12, 150)} C${p(0, 176)} ${p(12, 160)} ${p(12, 136)} C${p(26, 110)} ${p(36, 116)} ${p(40, 134)} C${p(66, 110)} ${p(64, 58)} ${p(0, 6)}Z" fill="#ff8a00"/><path d="M${p(0, 16)} C${p(-34, 60)} ${p(-26, 96)} ${p(0, 118)} C${p(26, 96)} ${p(34, 60)} ${p(0, 16)}Z" fill="#ffe500" stroke="none"/></g>
    <g class="gelo"><rect x="22" y="22" width="356" height="364" rx="40" fill="#bff2ff" fill-opacity=".6"/><path d="M60 80 L110 44 M60 130 L170 50 M330 340 L350 320" fill="none" stroke="#fff" stroke-width="12"/></g>
  </g></g></svg>`;
}
