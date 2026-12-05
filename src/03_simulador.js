
// =====================================================================
//  DESENHO NO SIMULADOR
// =====================================================================
const LEDHEX = { vd: '#00B000', am: '#FFC000', az: '#2060E0', vm: '#E02020' };
const DASH = { DashLine: '6 4', DotLine: '1 3', DashDotLine: '6 3 1 3', DashDotDotLine: '6 3 1 3 1 3' };
const corOk = c => /^#[0-9a-f]{6}$/i.test(c || '');

function valorSim(e) {
  const v = e.v, mn = num(v.min) ? +v.min : 0, mx = num(v.max) ? +v.max : 100;
  return mn + (mx - mn) * (+v.sim || 0) / 100;
}
function fmtSim(e) {
  const val = valorSim(e), f = e.v.format || '';
  const m = /%(-?)(0?)(\d*)(?:\.(\d+))?([fdixonbs])/.exec(f);
  if (!m) return String(+val.toFixed(2));
  const t = m[5];
  if (t === 'f') return val.toFixed(m[4] === undefined ? 6 : +m[4]);
  if (t === 'x') return Math.round(val).toString(16);
  if (t === 'o') return Math.round(val).toString(8);
  if (t === 'n') return Math.round(val).toString(2);
  if (t === 'b') return val >= 0.5 ? 'true' : 'false';
  if (t === 's') return 'texto';
  return String(Math.round(val));
}
function itensDe(v) {
  return String(v.items || '').split('\n').filter(l => l.trim() !== '').map(l => {
    const m = /^([^=]*)=(.*)$/.exec(l);
    return m && m[1].trim() !== '' && !/\s/.test(m[1].trim()) ? { v: m[1].trim(), t: m[2] } : { v: '', t: l };
  });
}
function faixasDe(v) {
  return String(v.ranges || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const p = l.split(/[\s;]+/);
    return { min: p[0], max: p[1], cor: p[2] || '#ff0000' };
  }).filter(r => r.min !== undefined && r.max !== undefined);
}
function svgArc(cx, cy, r, a0, a1) {   // ângulos em graus, 0 = 3h, sentido anti-horário (matemático)
  const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1), large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 0 : 1;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
function marcadores(id, cor) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${cor}"/></marker></defs>`;
}

function htmlEl(e, b) {
  const v = e.v, t = e.t, W = b.w, H = b.h;
  const px = fontPx(v), fg = corOk(v.color_fg) ? v.color_fg : '', bk = corOk(v.color_bk) ? v.color_bk : '';
  const st = `font-size:${px}px;${fg ? 'color:' + fg + ';' : ''}${bk ? 'background:' + bk + ';' : ''}${v.fontname ? 'font-family:' + esc(v.fontname) + ',sans-serif;' : ''}`;
  const al = v.alignment === 'left' ? ' l' : '';
  switch (t) {
    case 'edit': return `<div class="fld${al}" style="${st}">${esc(v.password ? '••••' : fmtSim(e))}</div>`;
    case 'readonly': {
      const its = itensDe(v);
      if (its.length) { const val = Math.round(valorSim(e)); const it = its.find(i => i.v !== '' && +i.v === val) || its[0]; return `<div class="fld ro l" style="${st}">${esc(it.t)}</div>`; }
      if (+v.w <= 2 && +v.h <= 2 && v.w && v.h) return `<div style="width:6px;height:6px;border-radius:50%;background:#e5484d" title="controle oculto 1×1"></div>`;
      return `<div class="fld ro${al}" style="${st}">${esc(fmtSim(e))}</div>`;
    }
    case 'combobox': { const its = itensDe(v); return `<div class="fld l" style="${st};justify-content:space-between">${esc(its[0] ? its[0].t : '')}<span>▾</span></div>`; }
    case 'itemlist': { const its = itensDe(v); return `<div class="fld ro l" style="${st}">${esc(its[0] ? its[0].t : '')}</div>`; }
    case 'listbox': return `<div class="lst" style="${st}">${itensDe(v).map(i => `<div>${esc(i.t.replace(/\\t/g, ' │ '))}</div>`).join('')}</div>`;
    case 'checkbox': return `<div style="${st};display:flex;align-items:center;gap:4px;height:100%;white-space:nowrap;overflow:hidden">${(+v.sim >= 50) ? '☑' : '☐'} ${esc(v.caption)}</div>`;
    case 'radiobutton': return `<div style="${st};display:flex;align-items:center;gap:4px;height:100%;white-space:nowrap;overflow:hidden">${(+v.sim >= 50) ? '◉' : '○'} ${esc(v.caption)}</div>`;
    case 'pushbutton': { const p = (+v.sim >= 50) && v.checkable, ic = imgDe(v.picture); return `<div class="btn3d" style="${st}${p ? ';background:linear-gradient(#c5ccd6,#e9edf2);border-style:inset' : ''};gap:4px">${ic ? `<img src="${ic.d}" style="max-height:80%;max-width:40%">` : ''}${esc(p && v.captionp ? v.captionp : v.caption)}</div>`; }
    case 'switch': {
      const on = +v.sim >= 50, vr = v.swal === 'vr';
      const k = vr ? `left:50%;transform:translateX(-50%);${on ? 'bottom' : 'top'}:2px;width:${W - 6}px;height:${H / 2 - 3}px` : `top:50%;transform:translateY(-50%);${on ? 'right' : 'left'}:2px;height:${H - 6}px;width:${W / 2 - 3}px`;
      return `<div style="position:relative;width:100%;height:100%;border:1px solid #555;border-radius:4px;background:${on ? '#9ad59a' : '#d4d8de'}"><div style="position:absolute;${k};background:#fff;border:1px solid #666;border-radius:3px"></div></div>`;
    }
    case 'led': { if (e.com && e.com.on === false) return `<div title="desligado no .com (;DEF)" style="width:100%;height:100%;border:1px dashed #555;background:repeating-linear-gradient(45deg,#ccc 0 3px,transparent 3px 6px)"></div>`; const on = +v.sim >= 50, c = on ? (LEDHEX[v.ledcor] || LEDHEX.vd) : (corOk(v.ledoff) ? v.ledoff : '#808080'); return `<div style="width:100%;height:100%;background:${c};${on ? 'box-shadow:0 0 6px ' + c : ''}"></div>`; }
    case 'progressbar': return barraSVG(e, W, H);
    case 'graphicbox': {
      let d = ''; for (let i = 0; i <= 40; i++) { const x = 4 + (W - 8) * i / 40, y = H / 2 - (H / 2 - 10) * Math.sin(i / 4); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      return `<svg width="${W}" height="${H}" style="background:${bk || '#fff'};border:1px solid #8792a0"><line x1="4" y1="${H - 4}" x2="${W - 4}" y2="${H - 4}" stroke="#999"/><line x1="4" y1="4" x2="4" y2="${H - 4}" stroke="#999"/><path d="${d}" fill="none" stroke="${corOk(v.ch0color) ? v.ch0color : '#00a000'}" stroke-width="${+v.ch0pen || 1}"/><text x="8" y="12" font-size="9" fill="#555">${esc(v.ordinate)}</text><text x="${W - 6}" y="${H - 7}" font-size="9" fill="#555" text-anchor="end">${esc(v.abscissa)}</text></svg>`;
    }
    case 'imagebox': return `<div class="ph">imagebox<br>${esc(v.name)}</div>`;
    case 'groupbox': return `<div style="width:100%;height:100%;border:1px solid #7f8a97;border-radius:3px;background:${bk || 'rgba(255,255,255,.25)'};position:relative"><div style="position:absolute;left:0;right:0;top:0;height:${GB_TITULO}px;padding:0 6px;font-weight:600;${st};background:rgba(0,90,158,.12);border-bottom:1px solid #b5c0cc;white-space:nowrap;overflow:hidden;display:flex;align-items:center">${esc(v.caption)}</div></div>`;
    case 'scrollarea': return `<div style="width:100%;height:100%;border:1px dashed #5c6672;background:rgba(255,255,255,.18);position:relative"><div style="position:absolute;right:0;top:0;bottom:0;width:8px;background:#c9d1da;border-left:1px solid #9aa5b1"><div style="margin:2px 1px;height:30%;background:#8592a0;border-radius:3px"></div></div><span style="position:absolute;left:3px;bottom:1px;font-size:9px;color:#5c6672">scrollarea</span></div>`;
    case 'text': return `<div class="txt" style="font-size:${px}px;${corOk(v.color) ? 'color:' + v.color + ';' : ''}${v.fontname ? 'font-family:' + esc(v.fontname) + ',sans-serif;' : ''}">${esc(v.text) || '&nbsp;'}</div>`;
    case 'box': return `<div style="width:100%;height:100%;background:${corOk(v.color) ? v.color : '#808080'}"></div>`;
    case 'line': {
      const c = corOk(v.color) ? v.color : '#000', mid = 'mk' + e.id, a = String(v.arrow || '').toUpperCase();
      const x1 = v.x1 - b.x, y1 = v.y1 - b.y, x2 = v.x2 - b.x, y2 = v.y2 - b.y;
      return `<svg width="${W}" height="${H}" style="overflow:visible">${marcadores(mid, c)}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${+v.penwidth || 1}" ${DASH[v.style] ? `stroke-dasharray="${DASH[v.style]}"` : ''} ${/P1/.test(a) ? `marker-start="url(#${mid})"` : ''} ${/P2/.test(a) ? `marker-end="url(#${mid})"` : ''}/></svg>`;
    }
    case 'ellipse': return `<svg width="${W}" height="${H}" style="overflow:visible"><ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}" fill="${corOk(v.fill) ? v.fill : 'none'}" stroke="${corOk(v.color) ? v.color : '#000'}" stroke-width="${+v.penwidth || 1}" ${DASH[v.style] ? `stroke-dasharray="${DASH[v.style]}"` : ''}/></svg>`;
    case 'arc': {
      const r = +v.radius || 10, th = +v.theta || 0, mu = +v.mu || 0, cw = v.atype === 'cw';
      const a1 = cw ? th - mu : th + mu, c = corOk(v.color) ? v.color : '#000', mid = 'mk' + e.id, a = String(v.arrow || '').toUpperCase();
      const path = svgArc(r, r, r, th, a1);
      const fill = corOk(v.fill) ? `<path d="M${r} ${r}L${path.slice(1)}Z" fill="${v.fill}" stroke="none"/>` : '';
      return `<svg width="${W}" height="${H}" style="overflow:visible">${marcadores(mid, c)}${fill}<path d="${path}" fill="none" stroke="${c}" stroke-width="${+v.penwidth || 1}" ${DASH[v.style] ? `stroke-dasharray="${DASH[v.style]}"` : ''} ${/P1/.test(a) ? `marker-start="url(#${mid})"` : ''} ${/P2/.test(a) ? `marker-end="url(#${mid})"` : ''}/></svg>`;
    }
    case 'img': {
      const k = baseImg(v.file), im = imgDe(v.file);
      return im ? `<div class="ph" style="border:0"><img src="${im.d}" style="${v.zrot ? 'transform:rotate(' + (+v.zrot) + 'deg)' : ''}"></div>` : `<div class="ph">🖼 ${esc(k || 'imagem')}</div>`;
    }
  }
  return '';
}

function barraSVG(e, W, H) {
  const v = e.v, mn = num(v.min) ? +v.min : 0, mx = num(v.max) ? +v.max : 100, val = valorSim(e), frac = mx > mn ? (val - mn) / (mx - mn) : 0;
  const fx = r => Math.max(0, Math.min(1, mx > mn ? (r - mn) / (mx - mn) : 0));
  const fr = faixasDe(v), bs = v.barstyle || '';
  const pfg = corOk(v.pfg) ? v.pfg : '#3c8dde', pbk = corOk(v.pbk) ? v.pbk : '#e3e8ee';
  let corBar = pfg;
  if (v.rmode === 'color_change') fr.forEach(r => { if (val >= +r.min && val <= +r.max) corBar = r.cor; });
  const moldura = v.frame !== 'false' ? `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#6b7480"/>` : '';
  const txtVal = v.showvalue ? (v.showfmt || '%d').replace(/%[-0-9.]*[dfi]/, String(Math.round(val))).replace(/%%/g, '%') : '';
  if (bs === 'user_arc' || bs === 'user_instrument') {
    // referência do manual: 0° = posição 270° (6h), sentido horário
    const st = num(v.startangle) ? +v.startangle : 60, ma = num(v.maxangle) ? +v.maxangle : 240, ccw = v.rot === 'ccw';
    const cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - Math.max(4, (+v.penwidthb || 8) / 2) - 2;
    const ang = g => 270 - (ccw ? -1 : 1) * g;          // converte para ângulo matemático
    const a0 = ang(st), a1 = ang(st + ma);
    let s = `<svg width="${W}" height="${H}">${moldura}`;
    if (bs === 'user_arc') {
      const pw = +v.penwidthb || 8, cap = v.pstyle === 'RoundedLine' ? 'round' : 'butt';
      s += `<path d="${svgArc(cx, cy, r, a0, a1)}" fill="none" stroke="${pbk}" stroke-width="${pw}"/>`;
      if (frac > 0.002) s += `<path d="${svgArc(cx, cy, r, a0, ang(st + ma * frac))}" fill="none" stroke="${corBar}" stroke-width="${pw}" stroke-linecap="${cap}"/>`;
    } else {
      fr.forEach(rg => { if (v.rmode !== 'color_change') s += `<path d="${svgArc(cx, cy, r - 3, ang(st + ma * fx(+rg.min)), ang(st + ma * fx(+rg.max)))}" fill="none" stroke="${rg.cor}" stroke-width="5"/>`; });
      s += `<path d="${svgArc(cx, cy, r, a0, a1)}" fill="none" stroke="#555" stroke-width="1"/>`;
      const n = num(v.steps) ? +v.steps : 6;
      for (let i = 0; i <= n; i++) {
        const a = ang(st + ma * i / n) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
        s += `<line x1="${cx + (r - 7) * c}" y1="${cy - (r - 7) * sn}" x2="${cx + r * c}" y2="${cy - r * sn}" stroke="#333"/>`;
        if (v.scale && v.scalevals && W >= 90) s += `<text x="${cx + (r - 16) * c}" y="${cy - (r - 16) * sn + 3}" font-size="${+v.scalefont || 8}" text-anchor="middle" fill="#333">${Math.round(mn + (mx - mn) * i / n)}</text>`;
      }
      const a = ang(st + ma * frac) * Math.PI / 180;
      s += `<line x1="${cx}" y1="${cy}" x2="${cx + (r - 4) * Math.cos(a)}" y2="${cy - (r - 4) * Math.sin(a)}" stroke="${corBar === pfg && !corOk(v.pfg) ? '#c00' : corBar}" stroke-width="${+v.penwidthb || 2}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="3" fill="#333"/>`;
    }
    if (txtVal) s += `<text x="${cx}" y="${cy + (bs === 'user_instrument' ? r / 2 : 4)}" font-size="${+v.showfont || 12}" text-anchor="middle" fill="${corOk(v.showcolor) ? v.showcolor : '#000'}">${esc(txtVal)}</text>`;
    return s + '</svg>';
  }
  // linear
  const vert = !!v.vert;
  let s = `<svg width="${W}" height="${H}"><rect x="0" y="0" width="${W}" height="${H}" fill="${pbk}"/>`;
  if (v.rmode !== 'color_change' && bs) fr.forEach(rg => {
    const a = fx(+rg.min), z = Math.min(frac, fx(+rg.max));
    if (z > a) s += vert ? `<rect x="0" y="${H * (1 - z)}" width="${W}" height="${H * (z - a)}" fill="${rg.cor}"/>` : `<rect x="${W * a}" y="0" width="${W * (z - a)}" height="${H}" fill="${rg.cor}"/>`;
  });
  const temFaixa = v.rmode !== 'color_change' && bs && fr.length;
  if (!temFaixa) s += vert ? `<rect x="0" y="${H * (1 - frac)}" width="${W}" height="${H * frac}" fill="${corBar}"/>` : `<rect x="0" y="0" width="${W * frac}" height="${H}" fill="${corBar}"/>`;
  if (v.scale) { const n = num(v.steps) ? +v.steps : 3; for (let i = 0; i <= n; i++) s += vert ? `<line x1="${W - 5}" x2="${W}" y1="${H * i / n}" y2="${H * i / n}" stroke="#333"/>` : `<line y1="${H - 5}" y2="${H}" x1="${W * i / n}" x2="${W * i / n}" stroke="#333"/>`; }
  if (txtVal) s += `<text x="${W / 2}" y="${H / 2 + 4}" font-size="${Math.min(+v.showfont || 11, H - 2)}" text-anchor="middle" fill="${corOk(v.showcolor) ? v.showcolor : '#000'}">${esc(txtVal)}</text>`;
  return s + moldura + '</svg>';
}

function desenharTela() {
  const t = tela(), sc = $('screen');
  sc.querySelectorAll('.el').forEach(n => n.remove());
  sc.style.background = corOk(t.cor) ? t.cor : '';
  sc.classList.toggle('grid', P.grade !== false);
  $('hdrT').textContent = t.soMenu ? '(só menu — sem tela)' : (t.titulo || '');
  $('hdrN').textContent = '[' + (t.soMenu ? (t.openRef || '—') : t.nome) + ']';
  const frag = document.createDocumentFragment();
  t.els.forEach((e, i) => {
    if (e.t === 'raw') return;
    const b = bbox(e), d = document.createElement('div');
    d.className = 'el' + (e.id === selId ? ' sel' : '');
    d.dataset.id = e.id;
    d.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;z-index:${(CONT.includes(e.t) ? 150 : TIPOS[e.t].sec === 'init' ? 200 : 2) + i}`;
    const c = (CONTROLES.includes(e.t) || e.t === 'led') ? catDe(e.v.refvar) : null;
    d.innerHTML = htmlEl(e, b) + (c && e.t !== 'led' ? `<div class="cat" style="background:${c[1]}" title="${c[2]}"></div>` : '') +
      `<span class="tag">${esc(e.v.name || TIPOS[e.t].n)}${e.v.refvar ? ' · ' + esc(e.v.refvar) : ''}</span>` + (redimensionavel(e) ? '<div class="rs"></div>' : '');
    frag.appendChild(d);
  });
  sc.appendChild(frag);
}

function desenharSoftkeys() {
  const t = tela(), H = $('hbar'), V = $('vbar');
  H.innerHTML = ''; V.innerHTML = '';
  const temBack = t.esp.back && !t.sk[16];
  for (let p = 1; p <= 16; p++) {
    const s = t.sk[p], d = document.createElement('div');
    let txt = s && s.cap ? s.cap.replace(/%n/g, '\n') : '';
    let cls = 'sk' + (txt ? ' cfg' : '');
    if (p === 16 && temBack) { txt = '<<\n' + (t.esp.back.cap || 'Voltar'); cls = 'sk esp'; }
    d.className = cls;
    d.innerHTML = `<i>${p <= 8 ? 'H' + p : 'V' + (p - 8)} · ${p}</i>${esc(txt || '—')}`;
    d.onclick = () => (p === 16 && temBack) ? editarEsp('back') : editarSoftkey(p);
    (p <= 8 ? H : V).appendChild(d);
  }
  const e = ['ok', 'cancel', 'accept'].filter(k => t.esp[k]);
  $('corner').innerHTML = e.length ? e.map(k => `<span style="color:#e7b76e;cursor:pointer" onclick="editarEsp('${k}')">${k.toUpperCase()}</span>`).join('<br>') : 'Easy XML<br>640×480';
}

function desenharAbas() {
  const bar = $('tabsbar'); bar.innerHTML = '';
  P.telas.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'ttab' + (t.id === telaId ? ' on' : '');
    d.innerHTML = `<span style="display:flex;color:var(--acd)">${t.soMenu ? ICO.menu : ICO.tela}</span>${esc(t.soMenu ? (t.menu || 'menu') : t.nome)} <small>${i === 0 ? '● main' : (t.soMenu ? 'menu' : (t.semMenu ? 'sem menu' : esc(menuDe(t, i))))}</small>`;
    d.title = 'Menu: ' + menuDe(t, i) + (t.arq ? ' · arquivo: ' + t.arq : '');
    d.onclick = () => abrirTela(t.id);
    bar.appendChild(d);
  });
  const b = document.createElement('button'); b.className = 'tadd'; b.textContent = '+'; b.title = 'Nova tela'; b.onclick = novaTela; bar.appendChild(b);
  desenharArvore(); atualizarStatus();
}

// ---------------- arrastar / redimensionar ----------------
let drag = null;
$('screen').addEventListener('mousedown', ev => {
  const d = ev.target.closest('.el');
  if (!d) { selecionar(null); return; }
  ev.preventDefault();
  const e = tela().els.find(x => x.id === d.dataset.id); if (!e) return;
  if (selId !== e.id) selecionar(e.id);
  const rs = ev.target.classList.contains('rs');
  const b = bbox(e);
  drag = { e, rs, sx: ev.clientX, sy: ev.clientY, ox: b.x, oy: b.y, ow: b.w, oh: b.h, mov: false, snap: JSON.stringify(e.v) };
});
document.addEventListener('mousemove', ev => {
  if (!drag) return;
  const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
  if (!drag.mov && Math.abs(dx) + Math.abs(dy) < 3) return;
  drag.mov = true;
  const g = P.snap || 1, e = drag.e;
  if (drag.rs) {
    e.v.w = Math.max(4, Math.round((drag.ow + dx) / g) * g);
    e.v.h = Math.max(4, Math.round((drag.oh + dy) / g) * g);
  } else {
    let nx = Math.round((drag.ox + dx) / g) * g, ny = Math.round((drag.oy + dy) / g) * g;
    nx = Math.max(-drag.ow + 4, Math.min(636, nx)); ny = Math.max(-drag.oh + 4, Math.min(476, ny));
    const b = bbox(e); mover(e, nx - b.x, ny - b.y);
  }
  const d = document.querySelector(`.el[data-id="${e.id}"]`), b = bbox(e);
  if (d) { d.style.left = b.x + 'px'; d.style.top = b.y + 'px'; d.style.width = b.w + 'px'; d.style.height = b.h + 'px'; if (drag.rs) d.innerHTML = htmlEl(e, b) + '<div class="rs"></div>'; }
  atualizarCamposGeo(e);
});
document.addEventListener('mouseup', () => { if (drag && drag.mov) mudou(); drag = null; });

document.addEventListener('keydown', ev => {
  const alvo = ev.target.tagName;
  const digitando = /INPUT|TEXTAREA|SELECT/.test(alvo);
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !digitando) { ev.preventDefault(); desfazer(ev.shiftKey ? 1 : -1); return; }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y' && !digitando) { ev.preventDefault(); desfazer(1); return; }
  if (digitando || $('mask').classList.contains('on')) return;
  const e = elSel(); if (!e) return;
  const passo = ev.shiftKey ? 10 : 1;
  const mapa = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
  if (mapa[ev.key]) { ev.preventDefault(); mover(e, ...mapa[ev.key]); mudou(); return; }
  if (ev.key === 'Delete') { ev.preventDefault(); excluirEl(); return; }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'd') { ev.preventDefault(); duplicarEl(); }
});

// ---------------- desfazer ----------------
const hist = { pilha: [], pos: -1, timer: null };
function gravarHist() {
  const s = JSON.stringify(Object.assign({}, P, { imgs: undefined }));   // imagens fora do histórico (economiza memória)
  if (hist.pilha[hist.pos] === s) return;
  hist.pilha = hist.pilha.slice(0, hist.pos + 1); hist.pilha.push(s);
  if (hist.pilha.length > 80) hist.pilha.shift();
  hist.pos = hist.pilha.length - 1;
}
function desfazer(dir) {
  const n = hist.pos + dir; if (n < 0 || n >= hist.pilha.length) return;
  const im = P.imgs; hist.pos = n; P = JSON.parse(hist.pilha[n]); P.imgs = im;
  if (!P.telas.some(t => t.id === telaId)) telaId = P.telas[0].id;
  if (!tela().els.some(e => e.id === selId)) selId = null;
  tudo(); toast(dir < 0 ? 'Desfeito' : 'Refeito');
}

// chamado depois de qualquer alteração no modelo
let tPrev = null;
function mudou(painel) {
  desenharTela(); desenharSoftkeys(); desenharAbas();
  if (painel) painelEl();
  sujo = true; atualizarTitulo();
  clearTimeout(hist.timer); hist.timer = setTimeout(() => { gravarHist(); montarToolbar(); }, 350);
  clearTimeout(tPrev); tPrev = setTimeout(() => { validarMostrar(); previaXML(); salvarLocal(); $('stSalvo').textContent = 'Salvo automaticamente ' + new Date().toLocaleTimeString().slice(0, 5); }, 250);
}
function tudo() {
  montarToolbar();
  desenharAbas(); desenharTela(); desenharSoftkeys(); painelEl(); painelTela(); painelProj(); painelCom();
  validarMostrar(); previaXML();
}
function toast(m, ms) { const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', ms || 1800); }
let avisoCota = false;
function salvarLocal() { try { localStorage.setItem('easyxml_v7', JSON.stringify(P)); } catch (e) { if (!avisoCota) { avisoCota = true; toast('Projeto grande demais (imagens) para o salvamento automático do navegador. Use Projeto → Salvar projeto .json.', 6000); } } }
