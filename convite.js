// Motor do convite (compartilhado por todos os idiomas). Cada página define window.CFG.

const W = 1080, H = 1920;
const tela = document.getElementById('tela'), ctx = tela.getContext('2d');
const $ = id => document.getElementById(id);
const nome = $('nome'), igreja = $('igreja'), endereco = $('endereco'), hora = $('hora'), baixar = $('baixar'), compartilhar = $('compartilhar');
const fundo = new Image(); fundo.src = CFG.raiz + CFG.fundo;

const PET = '#062D3E', ARD = '#24394C', CIN = '#E6E3E3', OURO = '#e7c47d';
const F_MONT = (w, s, it) => `${it ? 'italic ' : ''}${w} ${s}px Montserrat, Arial, sans-serif`;
const F_PLAY = (w, s) => `${w} ${s}px "Playfair Display", Georgia, serif`;
const F_BOD = (w, s) => `${w} ${s}px "Bodoni Moda", "Bodoni 72", Georgia, serif`;   // numerais alinhados (Playfair usa antigos)

// quebra de texto com trechos em negrito: runs = [[texto, peso, itálico]]
function quebrar(runs, size, maxW) {
  const toks = [];
  runs.forEach(([t, p, i]) => t.split(/(\s+)/).forEach(x => { if (x) toks.push([x, p, i]); }));
  const linhas = []; let lin = [], lw = 0;
  for (const [t, p, i] of toks) {
    ctx.font = F_MONT(p, size, i); const w = ctx.measureText(t).width;
    if (/^\s+$/.test(t)) { if (lin.length) { lin.push([' ', p, i, w]); lw += w; } continue; }
    if (lw + w > maxW && lin.length) {
      while (lin.length && lin[lin.length - 1][0] === ' ') lw -= lin.pop()[3];
      linhas.push([lin, lw]); lin = []; lw = 0;
    }
    lin.push([t, p, i, w]); lw += w;
  }
  while (lin.length && lin[lin.length - 1][0] === ' ') lw -= lin.pop()[3];
  if (lin.length) linhas.push([lin, lw]);
  return linhas;
}
function quebrarSimples(txt, font, maxW) {
  ctx.font = font; const out = [];
  txt.split(/\n+/).forEach(par => {
    let l = '';
    par.trim().split(/\s+/).forEach(p => {
      const t = l ? l + ' ' + p : p;
      if (ctx.measureText(t).width > maxW && l) { out.push(l); l = p; } else l = t;
    });
    if (l) out.push(l);
  });
  return out;
}
function iconeCal(x, y, s, cor) {
  ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y + s * .12, s, s * .85, s * .12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + s * .38); ctx.lineTo(x + s, y + s * .38); ctx.moveTo(x + s * .28, y); ctx.lineTo(x + s * .28, y + s * .24); ctx.moveTo(x + s * .72, y); ctx.lineTo(x + s * .72, y + s * .24); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + s * .62, y + s * .68, s * .17, 0, 7); ctx.stroke(); ctx.restore();
}
function iconePin(x, y, s, cor) {
  ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = 3; const cx = x + s / 2, r = s * .3;
  ctx.beginPath(); ctx.arc(cx, y + r + 2, r, Math.PI * .85, Math.PI * .15); ctx.lineTo(cx, y + s * .84); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, y + r + 2, r * .38, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, y + s * .9, s * .4, s * .09, 0, 0, 7); ctx.stroke(); ctx.restore();
}

function desenhar() {
  ctx.clearRect(0, 0, W, H);
  if (fundo.complete && fundo.naturalWidth) ctx.drawImage(fundo, 0, 0, W, H);
  const vNome = nome.value.trim(), vIgr = igreja.value.trim(), vEnd = endereco.value.trim();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';

  // ── Convite (faixa cinza, entre o título e o cartão) ──
  const TOP = 940, BOT = 1190;
  const runs = vNome ? CFG.runsNome : CFG.runsAnon;
  let s = 1, L;
  for (; s > .6; s -= .04) {
    L = {};
    L.ns = vNome ? Math.round(74 * s) : 0;
    if (vNome) { ctx.font = F_PLAY(700, L.ns); while (ctx.measureText(vNome + ',').width > 900 && L.ns > 36) { L.ns -= 2; ctx.font = F_PLAY(700, L.ns); } }
    L.ts = 37 * s; L.lh = L.ts * 1.38; L.lin = quebrar(runs, L.ts, vNome ? 860 : 820);
    L.total = (vNome ? L.ns * 1.1 + 14 * s : 0) + L.lin.length * L.lh;
    if (L.total <= BOT - TOP) break;
  }
  let y = TOP + (BOT - TOP - L.total) / 2;
  if (vNome) { ctx.font = F_PLAY(700, L.ns); ctx.fillStyle = PET; ctx.fillText(vNome + ',', W / 2, y + L.ns * .85); y += L.ns * 1.1 + 14 * s; }
  ctx.textAlign = 'left'; ctx.fillStyle = ARD;
  L.lin.forEach(([lin, lw], i) => {
    let x = W / 2 - lw / 2;
    lin.forEach(([t, p, it, w]) => { ctx.font = F_MONT(p, L.ts, it); ctx.fillStyle = p === 700 ? PET : ARD; ctx.fillText(t, x, y + L.ts * .95 + i * L.lh); x += w; });
  });

  // ── Cartão petróleo: data/horário + igreja e endereço ──
  const CT = 1215, CB = 1545, CX = W / 2;
  const dTxt = CFG.data(hora.value);
  let k = 1, C;
  for (; k > .6; k -= .04) {
    C = {};
    C.ds = 54 * k; C.as = 29 * k; C.alh = C.as * 1.3;
    C.igr = vIgr ? quebrarSimples(vIgr.toUpperCase(), F_MONT(700, C.as), 700) : [];
    C.end = quebrarSimples(vEnd || CFG.endPh, F_MONT(400, C.as), 700);
    C.total = C.ds * 1.1 + C.as * 1.05 + C.as * .9 + 26 * k + (C.igr.length + C.end.length) * C.alh;
    if (C.total <= CB - CT - 70) break;
  }
  let cy = CT + (CB - CT - C.total) / 2;
  ctx.font = F_BOD(700, C.ds); const dw = ctx.measureText(dTxt).width, ic = C.ds * .85, gp = C.ds * .35;
  let x = CX - (ic + gp + dw) / 2; ctx.textAlign = 'left';
  iconeCal(x, cy + C.ds * .08, ic, OURO); ctx.fillStyle = OURO; ctx.font = F_BOD(700, C.ds); ctx.fillText(dTxt, x + ic + gp, cy + C.ds * .85);
  cy += C.ds * 1.1;
  const hp = CFG.hlabel.split(' · '), wkd = hp.length > 1 ? hp[0] : '', hlb = hp[hp.length - 1];
  ctx.textAlign = 'center';
  if (wkd) { ctx.font = F_MONT(700, C.as * .82); ctx.fillStyle = OURO; ctx.letterSpacing = '7px'; ctx.fillText(wkd, CX + 3, cy + C.as * .7); ctx.letterSpacing = '0px'; cy += C.as * 1.05; }
  ctx.font = F_MONT(600, C.as * .62); ctx.fillStyle = '#e9dfc8';
  ctx.letterSpacing = '4px'; ctx.fillText(hlb, CX, cy + C.as * .55); ctx.letterSpacing = '0px';
  cy += C.as * .9 + 26 * k;
  const lins = [...C.igr.map(t => [t, 700]), ...C.end.map(t => [t, 400])];
  const pw = C.as * 1.3, pg = C.as * .7;
  const tw = Math.max(...lins.map(([t, p]) => { ctx.font = F_MONT(p, C.as); return ctx.measureText(t).width; }));
  x = CX - (pw + pg + tw) / 2; ctx.textAlign = 'left';
  iconePin(x, cy + (lins.length * C.alh) / 2 - pw * .55, pw, OURO);
  ctx.globalAlpha = vEnd ? 1 : .5;
  lins.forEach(([t, p], i) => { ctx.font = F_MONT(p, C.as); ctx.fillStyle = CIN; ctx.fillText(t, x + pw + pg, cy + C.as * .95 + i * C.alh); });
  ctx.globalAlpha = 1;

  baixar.disabled = !vEnd;
  compartilhar.classList.toggle('hidden', !(vEnd && navigator.canShare));
}

function arquivoNome() {
  const n = nome.value.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  return CFG.arq + (n ? '-' + n : '') + '.jpg';
}
function arquivoFinal(cb) { tela.toBlob(b => cb(new File([b], arquivoNome(), { type: 'image/jpeg' })), 'image/jpeg', 0.92); }
let pronto = null, tPronto = null;
function atualizar() { desenhar(); pronto = null; clearTimeout(tPronto); if (endereco.value.trim()) tPronto = setTimeout(() => arquivoFinal(f => pronto = f), 250); }
[nome, igreja, endereco].forEach(el => el.addEventListener('input', atualizar)); hora.addEventListener('change', atualizar);
fundo.onload = atualizar;

// pré-preenchimento por link: ?nome=...&igreja=...&end=...&h=2245
const Q = new URLSearchParams(location.search);
if (Q.get('nome')) nome.value = Q.get('nome').slice(0, 40);
if (Q.get('igreja')) igreja.value = Q.get('igreja').slice(0, 50);
if (Q.get('end')) endereco.value = Q.get('end').slice(0, 120);
if (/^(2300|2245|2230|1730)$/.test(Q.get('h') || '')) hora.value = Q.get('h');

Promise.all(['300 30px Montserrat', '400 30px Montserrat', '600 30px Montserrat', '700 30px Montserrat', 'italic 700 30px Montserrat', '700 30px "Playfair Display"', '700 30px "Bodoni Moda"'].map(f => document.fonts.load(f))).then(atualizar, atualizar);
atualizar();

const UA = navigator.userAgent;
const CELULAR = /Android|iPhone|iPad|iPod/i.test(UA) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
const APP_INTERNO = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Snapchat|Twitter/i.test(UA);
function mostrarParaSalvar() {
  $('salvarImg').src = tela.toDataURL('image/jpeg', 0.92);
  $('t_inapp').classList.toggle('hidden', !APP_INTERNO);
  $('salvarBox').classList.remove('hidden');
}
$('salvarFechar').onclick = () => $('salvarBox').classList.add('hidden');
function baixarArquivo(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
baixar.onclick = () => {
  if (!CELULAR) { pronto ? baixarArquivo(pronto) : arquivoFinal(baixarArquivo); return; }
  if (!APP_INTERNO && pronto && navigator.canShare && navigator.canShare({ files: [pronto] })) {
    navigator.share({ files: [pronto], title: CFG.shareTitle }).catch(e => { if (e.name !== 'AbortError') mostrarParaSalvar(); });
    return;
  }
  mostrarParaSalvar();
};
compartilhar.onclick = () => {
  const go = f => { if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: CFG.shareTitle }).catch(() => {}); else mostrarParaSalvar(); };
  pronto ? go(pronto) : arquivoFinal(go);
};
