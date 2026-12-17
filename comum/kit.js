"use strict";
// Peças comuns dos jogos dos pequenos: som que funciona no iPhone, botão de som, pausa do adulto com "segure para sair", telas.
const $ = id => document.getElementById(id), espera = ms => new Promise(r => setTimeout(r, ms));
const Kit = { ligado: localStorage.sound !== "off", audio: null, saida: null, aoComecar: null };

// ---------- som feito na hora, sem arquivo, só depois do primeiro toque ----------
if (navigator.audioSession) navigator.audioSession.type = "playback";
// iPhone antigo não tem audioSession: um áudio vazio tocando em volta faz o som sair mesmo com a chavinha no silencioso
Kit.mudo = null;
if (/Apple/.test(navigator.vendor) && navigator.maxTouchPoints > 0) {
  const n = 8000, w = new DataView(new ArrayBuffer(44 + n)), txt = (p, s) => [...s].forEach((c, i) => w.setUint8(p + i, c.charCodeAt(0)));
  txt(0, "RIFF"); w.setUint32(4, 36 + n, true); txt(8, "WAVEfmt "); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true);
  w.setUint32(24, n, true); w.setUint32(28, n, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); txt(36, "data"); w.setUint32(40, n, true);
  for (let i = 44; i < 44 + n; i++) w.setUint8(i, 128);
  Kit.mudo = new Audio(URL.createObjectURL(new Blob([w.buffer], { type: "audio/wav" }))); Kit.mudo.loop = true;
}
function acorda() {
  if (!Kit.audio) try {
    const a = Kit.audio = new (window.AudioContext || window.webkitAudioContext)(); Kit.saida = a.createGain(); Kit.saida.gain.value = 2.6;
    Kit.saida.connect(a.createDynamicsCompressor()).connect(a.destination); // limitador: vários sons juntos não estouram
  } catch (_) {}
  if (Kit.audio && Kit.audio.state !== "running") Kit.audio.resume().catch(() => {});
  if (Kit.mudo && Kit.ligado && Kit.mudo.paused) Kit.mudo.play().catch(() => {});
}
for (const n of ["pointerup", "touchend", "click"]) document.addEventListener(n, acorda, true);
function tom(de, ate, d, quando = 0, tipo = "triangle", v = .15) {
  const a = Kit.audio; if (!Kit.ligado || !a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + quando;
  o.type = tipo; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + d);
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + d + .05);
  o.connect(g).connect(Kit.saida); o.start(t); o.stop(t + d + .08);
}
function chiado(f, d, quando = 0, v = .16) {
  const a = Kit.audio; if (!Kit.ligado || !a) return;
  const b = a.createBuffer(1, a.sampleRate * d | 0, a.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length);
  const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; q.type = "bandpass"; q.frequency.value = f; g.gain.value = v;
  s.connect(q).connect(g).connect(Kit.saida); s.start(a.currentTime + quando);
}
const sons = {
  pop: () => tom(300, 900, .09), volta: () => tom(420, 300, .12), abre: () => tom(300, 520, .12),
  magia: () => [784, 988, 1175, 1568].forEach((f, i) => tom(f, f, .16, i * .09, "sine", .12)),
  festa: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tom(f, f, i === 5 ? .4 : .14, i * .13, "triangle", .14)),
  risada: () => [0, .13, .26, .39].forEach((q, i) => tom(560 - i * 25, 420 - i * 20, .08, q)),
};

// ---------- telas ----------
Kit.telaAberta = () => !!document.querySelector(".over.show");
Kit.fecha = () => { document.querySelectorAll(".over").forEach(o => o.classList.remove("show")); Kit.mexeu = performance.now(); };
Kit.naoPode = b => { sons.volta(); b.animate([{ transform: "none" }, { transform: "rotate(-4deg)" }, { transform: "rotate(4deg)" }, { transform: "none" }], 220); };
Kit.tela = (id, html) => { // cria uma tela com cartão e botão ▶ de voltar
  const o = document.createElement("div"); o.className = "over"; o.id = id;
  o.innerHTML = `<div class="card">${html}<br><button class="fecha" aria-label="Voltar ao jogo">▶</button></div>`;
  document.body.append(o); o.querySelector(".fecha").onclick = Kit.fecha; o.addEventListener("click", e => { if (e.target === o) Kit.fecha(); }); return o;
};
Kit.botao = (txt, nome, fn) => { const b = document.createElement("button"); b.innerHTML = txt; b.setAttribute("aria-label", nome); b.onclick = fn; $("direita").prepend(b); return b; };
Kit.mexeu = performance.now();

// ajuda: texto para o adulto ler na pausa
Kit.inicia = ({ ajuda }) => {
  const top = document.createElement("div"); top.className = "top";
  top.innerHTML = `<div><button id="pausa" aria-label="Pausa, para o adulto">⏸️</button></div><div id="direita"><button id="som"></button></div>`;
  document.body.append(top);
  Kit.tela("adulto", `<p>Pausa. ${ajuda} Não tem como perder.</p><small id="estado"></small><button id="sair"><b>Segure para sair</b></button>`);
  const c = document.createElement("div"); c.className = "over show"; c.id = "comeco"; c.innerHTML = `<button aria-label="Jogar">▶</button>`; document.body.append(c);
  // O iPhone só libera o som com um toque simples (arrastar não conta): por isso o ▶ na entrada, e de novo se o som morreu em segundo plano.
  c.onclick = () => { acorda(); Kit.fecha(); sons.magia(); if (Kit.aoComecar) Kit.aoComecar(); };
  const desenhaSom = () => { $("som").textContent = Kit.ligado ? "🔊" : "🔇"; $("som").setAttribute("aria-label", Kit.ligado ? "Desligar o som" : "Ligar o som"); };
  $("som").onclick = () => { Kit.ligado = !Kit.ligado; localStorage.sound = Kit.ligado ? "on" : "off"; desenhaSom(); if (!Kit.ligado && Kit.mudo) Kit.mudo.pause(); acorda(); sons.pop(); };
  desenhaSom();
  $("pausa").onclick = () => {
    const a = Kit.audio, m = Kit.mudo;
    $("estado").textContent = `Som ${Kit.ligado ? "ligado" : "desligado"} (${a ? a.state + " " + a.currentTime.toFixed(1) : "sem áudio"}${m ? m.paused ? ", apoio parado" : ", apoio tocando" : ""})`;
    $("adulto").classList.add("show");
  };
  let segura = 0; const sair = $("sair"), vaiEmbora = () => { location.href = "../"; };
  sair.onpointerdown = () => { sair.classList.add("indo"); segura = setTimeout(vaiEmbora, 1000); };
  for (const n of ["pointerup", "pointerleave", "pointercancel"]) sair.addEventListener(n, () => { clearTimeout(segura); sair.classList.remove("indo"); });
  sair.onclick = e => { if (e.detail === 0) vaiEmbora(); };
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { if (Kit.mudo) Kit.mudo.pause(); return; }
    const a = Kit.audio; if (!a || !Kit.ligado) return;
    acorda(); await espera(300); const t = a.currentTime; await espera(300);
    if (document.hidden || a.currentTime > t) return;
    a.close().catch(() => {}); Kit.audio = null; $("comeco").classList.add("show");
  });
  document.addEventListener("contextmenu", e => e.preventDefault());
};
