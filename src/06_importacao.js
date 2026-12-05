
// =====================================================================
//  IMPORTAÇÃO de arquivos Easy XML
// =====================================================================
const gaL = e => { const o = {}; for (const a of e.attributes) o[a.name.toLowerCase()] = a.value; return o; };
const filhos = e => [...e.children];
const tg = e => e.localName.toLowerCase();
// o parser Siemens aceita "<" e "&" soltos em condições; o XML padrão não
const sanear = t => t.replace(/^﻿/, '').replace(/<\?xml[^?]*\?>/i, '')
  .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')
  .replace(/<(?![A-Za-z\/!?])/g, '&lt;');
const ser = n => new XMLSerializer().serializeToString(n).split('\n').map(l => l.trim()).filter(Boolean).join('\n');
const serFilhos = n => filhos(n).map(ser).join('\n');
const xaDe = (at, conhecidos) => Object.entries(at).filter(([k]) => !conhecidos.includes(k)).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
const vNum = v => num(v) ? +v : v;

const CT_AT = ['name', 'xpos', 'ypos', 'width', 'height', 'fieldtype', 'refvar', 'hotlink', 'type', 'format', 'display_format', 'font', 'fontpixelsize', 'fontname', 'color_fg', 'color_bk', 'item_data', 'function', 'time'];
const FT_OK = ['edit', 'readonly', 'combobox', 'itemlist', 'listbox', 'checkbox', 'radiobutton', 'pushbutton', 'switch', 'progressbar', 'graphicbox', 'imagebox', 'groupbox', 'scrollarea'];

function lerControle(n) {
  const at = gaL(n), ft = (at.fieldtype || 'edit').trim().toLowerCase();
  if (!num(at.xpos) || !num(at.ypos) || !FT_OK.includes(ft)) return null;
  if (!CONT.includes(ft) && filhos(n).some(c => tg(c) === 'control')) return null;
  const e = novoEl(ft, {}); const v = e.v;
  Object.keys(DEFV[ft] || {}).forEach(k => { if (!['name'].includes(k)) delete v[k]; });
  v.hotlink = false;
  Object.assign(v, {
    name: at.name || '', x: +at.xpos, y: +at.ypos, w: num(at.width) ? +at.width : '', h: num(at.height) ? +at.height : '',
    refvar: at.refvar || '', hotlink: (at.hotlink || '').toLowerCase() === 'true', vtype: at.type || '', format: at.format || '', display_format: at.display_format || '',
    font: at.font || '', fontpixelsize: vNum(at.fontpixelsize || ''), fontname: at.fontname || '', color_fg: at.color_fg || '', color_bk: at.color_bk || '',
    item_data: vNum(at.item_data || ''), function: at.function || '', time: at.time || ''
  });
  if (!at.fieldtype) v._noft = true;
  let conhecidos = [...CT_AT];
  if (ft === 'switch') { v.swal = at.alignment || 'hr'; conhecidos.push('alignment'); }
  e.xa = xaDe(at, conhecidos);
  const its = [], ranges = [], kids = []; let falhou = false;
  if (CONT.includes(ft) && !v.name) v.name = nomeLivre(ft);
  filhos(n).forEach(c => {
    const k = tg(c), a = gaL(c), txt = c.textContent.trim();
    if (k === 'control' && CONT.includes(ft)) { const r = lerControle(c); if (!r) { falhou = true; return; } r[0].v.parent = v.name; kids.push(...r); return; }
    if (k === 'caption' && ft === 'groupbox' && !Object.keys(a).length && v.caption === undefined) { v.caption = txt; return; }
    if (k === 'item') { its.push((a.value !== undefined && a.value !== '' ? a.value + '=' : '') + txt); return; }
    if (k === 'caption' && ['checkbox', 'radiobutton', 'pushbutton'].includes(ft)) {
      const ks = Object.keys(a);
      if (!ks.length && v.caption === undefined) { v.caption = txt; return; }
      if (ft === 'pushbutton' && ks.length === 1 && (a.pressed || '').toLowerCase() === 'true') { v.captionp = txt; return; }
    }
    if (k === 'property' && lerPropriedade(e, a, txt, ranges)) return;
    e.sub.push(ser(c));
  });
  if (v.caption === undefined && ['checkbox', 'radiobutton', 'pushbutton'].includes(ft)) v.caption = '';
  if (its.length) v.items = its.join('\n');
  if (ranges.length) { v.ranges = ranges.map(r => `${r.min} ${r.max} ${r.color}`).join('\n'); v.rmode = ranges[0].modo; }
  if (falhou) return null;
  if (ft === 'groupbox' && v.caption === undefined) v.caption = '';
  return [e, ...kids];
}
// devolve true se a propriedade foi absorvida em campos editáveis
function lerPropriedade(e, a, txt, ranges) {
  const v = e.v, t = e.t, ks = Object.keys(a), so = (...l) => ks.every(k => l.includes(k));
  if ((a.color_range || a.color_change) && so('color_range', 'color_change', 'color', 'min', 'max') && t === 'progressbar') {
    const modo = a.color_change ? 'color_change' : 'color_range';
    if (ranges.length && ranges[0].modo !== modo) return false;
    ranges.push({ modo, min: a.min, max: a.max, color: a.color || '#ff0000' }); return true;
  }
  if (t === 'progressbar' && a.scale !== undefined && so('scale', 'showvalue', 'steps', 'fontpixelsize') && !txt) {
    v.scale = a.scale === 'on'; v.scalevals = a.showvalue === 'on'; v.steps = vNum(a.steps || ''); v.scalefont = vNum(a.fontpixelsize || ''); return true;
  }
  if (t === 'progressbar' && a.showvalue !== undefined && so('showvalue', 'color', 'fontpixelsize')) {
    v.showvalue = a.showvalue === 'on'; v.showcolor = a.color || ''; v.showfont = vNum(a.fontpixelsize || '');
    const m = /^_T"([\s\S]*)"$/.exec(txt); if (txt && !m) return false; v.showfmt = m ? m[1] : ''; return true;
  }
  if (t === 'graphicbox' && a.channel === '0' && so('channel', 'color', 'penwidth')) { v.ch0color = a.color || ''; v.ch0pen = vNum(a.penwidth || ''); return true; }
  if (txt) return false;
  if (t === 'switch') {
    const mp = { left_position: 'p1', upper_position: 'p1', right_position: 'p2', lower_position: 'p2' };
    if (ks.length === 1 && mp[ks[0]]) { v[mp[ks[0]]] = a[ks[0]]; return true; }
    return false;
  }
  const simples = {
    min: 1, max: 1, default: 1, factor: 1, password: 1, multiline: 1, disable: 1, tooltip: 1, accesslevel: 1, cursortext: 1, checkable: 1,
    barstyle: 1, frame: 1, startangle: 1, maxangle: 1, penwidth: 1, type: 1, style: 1, backgroundpicture: 1, alignment: 1, color_fg: 1, color_bk: 1,
    ordinate: 1, abscissa: 1, fix_time_area: 1, picture: 1
  };
  if (!ks.every(k => simples[k])) return false;
  const pb = t === 'progressbar';
  const permit = k => {
    if (['min', 'max'].includes(k)) return ['edit', 'progressbar', 'graphicbox'].includes(t);
    if (['default', 'factor', 'password'].includes(k)) return t === 'edit';
    if (['multiline', 'cursortext'].includes(k)) return ['edit', 'readonly'].includes(t);
    if (k === 'alignment') return ['edit', 'readonly'].includes(t) || (pb && a.alignment === 'vr');
    if (['barstyle', 'frame', 'startangle', 'maxangle', 'penwidth', 'type', 'style', 'backgroundpicture', 'color_fg', 'color_bk'].includes(k)) return pb;
    if (['checkable', 'picture'].includes(k)) return t === 'pushbutton';
    if (['ordinate', 'abscissa', 'fix_time_area'].includes(k)) return t === 'graphicbox';
    return ['tooltip', 'accesslevel', 'disable'].includes(k);
  };
  if (!ks.every(permit)) return false;
  ks.forEach(k => {
    const x = a[k];
    switch (k) {
      case 'password': case 'multiline': case 'disable': case 'checkable': v[k] = x.toLowerCase() === 'true'; break;
      case 'alignment': if (pb) v.vert = true; else v.alignment = x; break;
      case 'penwidth': v.penwidthb = vNum(x); break;
      case 'type': v.rot = x; break;
      case 'style': v.pstyle = x; break;
      case 'backgroundpicture': v.bgpic = x; break;
      case 'color_fg': v.pfg = x; break;
      case 'color_bk': v.pbk = x; break;
      case 'fix_time_area': v.fixtime = x.toLowerCase() === 'on'; break;
      case 'min': case 'max': v[k] = x.trim(); break;
      case 'startangle': case 'maxangle': case 'accesslevel': v[k] = vNum(x); break;
      default: v[k] = x;
    }
  });
  return true;
}

function lerPaint(n) {
  const k = tg(n), a = gaL(n), arm = a.aspectratiomode || '';
  if (filhos(n).length && k !== 'img') return null;
  if (k === 'text' && num(a.xpos) && num(a.ypos)) {
    const e = novoEl('text', { text: n.textContent, x: +a.xpos, y: +a.ypos, color: a.color || '', font: a.font || '', fontpixelsize: vNum(a.fontpixelsize || ''), fontname: a.fontname || '', tml: (a.multiline || '').toLowerCase() === 'true', lw: vNum(a.width || ''), arm });
    e.xa = xaDe(a, ['xpos', 'ypos', 'color', 'font', 'fontpixelsize', 'fontname', 'multiline', 'width', 'aspectratiomode']); return e;
  }
  if (k === 'box' && ['xpos', 'ypos', 'width', 'height'].every(x => num(a[x]))) {
    const e = novoEl('box', { x: +a.xpos, y: +a.ypos, w: +a.width, h: +a.height, color: a.color || '', arm });
    e.xa = xaDe(a, ['xpos', 'ypos', 'width', 'height', 'color', 'aspectratiomode']); return e;
  }
  if (k === 'line' && ['xpos1', 'ypos1', 'xpos2', 'ypos2'].every(x => num(a[x]))) {
    const e = novoEl('line', { x1: +a.xpos1, y1: +a.ypos1, x2: +a.xpos2, y2: +a.ypos2, penwidth: vNum(a.penwidth || ''), color: a.color || '', style: a.style || '', arrow: (a.arrow || '').toUpperCase(), arrow_size: vNum(a.arrow_size || ''), arm });
    e.xa = xaDe(a, ['xpos1', 'ypos1', 'xpos2', 'ypos2', 'penwidth', 'color', 'style', 'arrow', 'arrow_size', 'aspectratiomode']); return e;
  }
  if (k === 'ellipse' && ['xpos', 'ypos', 'width', 'height'].every(x => num(a[x]))) {
    const e = novoEl('ellipse', { x: +a.xpos, y: +a.ypos, w: +a.width, h: +a.height, penwidth: vNum(a.penwidth || ''), color: a.color || '', fill: a.color_bk || '', style: a.style || '', arm });
    e.xa = xaDe(a, ['xpos', 'ypos', 'width', 'height', 'penwidth', 'color', 'color_bk', 'style', 'aspectratiomode']); return e;
  }
  if (k === 'arc' && ['theta', 'mu', 'ccx', 'ccy', 'radius'].every(x => num(a[x])) && a.xpos1 === undefined) {
    const e = novoEl('arc', { theta: +a.theta, mu: +a.mu, ccx: +a.ccx, ccy: +a.ccy, radius: +a.radius, atype: a.type || '', penwidth: vNum(a.penwidth || ''), color: a.color || '', fill: a.color_bk || '', style: a.style || '', arrow: (a.arrow || '').toUpperCase(), arrow_size: vNum(a.arrow_size || ''), arm });
    e.xa = xaDe(a, ['theta', 'mu', 'ccx', 'ccy', 'radius', 'type', 'penwidth', 'color', 'color_bk', 'style', 'arrow', 'arrow_size', 'aspectratiomode']); return e;
  }
  if (k === 'img' && num(a.xpos) && num(a.ypos) && !/\$/.test(a.name || '') && !filhos(n).some(c => tg(c) !== 'property')) {
    const e = novoEl('img', { file: a.name || '', x: +a.xpos, y: +a.ypos, w: num(a.width) ? +a.width : '', h: num(a.height) ? +a.height : '', transparent: a.transparent || '', zrot: vNum(a.zrot || ''), arm });
    e.xa = xaDe(a, ['xpos', 'ypos', 'name', 'width', 'height', 'transparent', 'zrot', 'aspectratiomode']);
    e.sub = filhos(n).map(ser); return e;
  }
  return null;
}
const rawEl = (sec, xml) => ({ id: novoId('e'), t: 'raw', v: { sec, xml }, xa: '', xp: [], sub: [] });

function lerForm(f) {
  const at = gaL(f), t = telaNova(at.name || 'form', '', '');
  t.cor = at.color || ''; t.autoscale = at.autoscale_content || '';
  t.formXa = xaDe(at, ['name', 'color', 'autoscale_content']);
  let tituloLido = false;
  filhos(f).forEach(c => {
    const k = tg(c);
    if (k === 'let') t.lets.push(ser(c));
    else if (k === 'init') filhos(c).forEach(ic => {
      const ik = tg(ic);
      if (ik === 'caption' && !tituloLido && !ic.attributes.length) { t.titulo = ic.textContent.trim(); tituloLido = true; }
      else if (ik === 'data_access' && !t.dataAccess && (gaL(ic).type || '').toLowerCase() === 'true') t.dataAccess = true;
      else if (ik === 'control') { const r = lerControle(ic); if (r) t.els.push(...r); else t.els.push(rawEl('init', ser(ic))); }
      else t.els.push(rawEl('init', ser(ic)));
    });
    else if (k === 'paint') filhos(c).forEach(pc => { const e = lerPaint(pc); t.els.push(e || rawEl('paint', ser(pc))); });
    else if (k === 'timer') t.timer = filhos(c).map(ser);
    else t.ev[k] = serFilhos(c);
  });
  detectarLeds(t);
  return t;
}
// reconhece LEDs gerados por este editor (controle 1×1 + if/switch/box no timer)
function detectarLeds(t) {
  t.els.forEach((e, i) => {
    if (e.t !== 'readonly' || +e.v.w !== 1 || +e.v.h !== 1) return;
    const n = e.v.name, ov = 'old_' + n, re = new RegExp(`^<if>\\s*<condition>\\s*${n}\\s*!=\\s*${ov}\\s*</condition>`);
    const ti = t.timer.findIndex(x => re.test(x.replace(/\n/g, '')));
    if (ti < 0) return;
    const bx = [...t.timer[ti].matchAll(/<box\b([^>]*)\/>/g)].map(m => { const o = {}; m[1].replace(/(\w+)="([^"]*)"/g, (_, k, v) => o[k.toLowerCase()] = v); return o; });
    if (bx.length !== 2 || !/<case value="1">\s*<box/.test(t.timer[ti])) return;
    const on = (bx[0].color || '').toUpperCase(), cor = Object.keys(LEDHEX).find(k => LEDHEX[k] === on) || 'vd';
    const led = novoEl('led', { name: n, x: +bx[0].xpos, y: +bx[0].ypos, size: +bx[0].width || 16, refvar: e.v.refvar, ledcor: cor, ledoff: bx[1].color || '#808080' });
    led.id = e.id; t.els[i] = led;
    t.timer.splice(ti, 1);
    t.lets = t.lets.filter(l => !new RegExp(`name\\s*=\\s*"${ov}"`).test(l));
    t.els = t.els.filter(x => !(x.t === 'raw' && x.v.sec === 'paint' && new RegExp(`^<op>\\s*${ov}\\s*=\\s*-1\\s*</op>$`).test(x.v.xml.trim())));
  });
}

function lerMenu(m) {
  const at = gaL(m), o = { name: at.name || 'menu', form: '', openXa: '', sk: {}, esp: {}, raw: [] };
  filhos(m).forEach(c => {
    const k = tg(c), a = gaL(c);
    if (k === 'open_form' && !o.form && !/\$/.test(a.name || '')) { o.form = a.name || ''; o.openXa = xaDe(a, ['name']); return; }
    const mk = /^softkey(?:_(back|ok|cancel|accept))?$/.exec(k);
    if (mk) {
      const s = { cap: '', nav: '', msg: '', raw: [], xa: xaDe(a, ['position']) };
      let capLida = false;
      filhos(c).forEach(x => {
        const xk = tg(x);
        if (xk === 'caption' && !capLida && !x.attributes.length) { s.cap = x.textContent.trim(); capLida = true; }
        else if (xk === 'navigation' && !s.nav) s.nav = x.textContent.trim();
        else if (xk === 'send_message' && !s.msg) s.msg = x.textContent.trim();
        else s.raw.push(ser(x));
      });
      if (mk[1]) { o.esp[mk[1]] = s; return; }
      const p = parseInt(a.position, 10);
      if (p >= 1 && p <= 16 && !o.sk[p]) { o.sk[p] = s; return; }
    }
    o.raw.push(ser(c));
  });
  return o;
}

function lerArquivo(txt, nome) {
  const corpo = txt.replace(/^﻿/, '');
  const m = /^\s*(?:<\?xml[^?]*\?>\s*)?(<!--[\s\S]*?-->)/.exec(corpo);
  const inc = [...corpo.matchAll(/<\?include\s+src\s*=\s*"([^"]+)"\s*\?>/gi)].map(x => x[1]);
  const doc = new DOMParser().parseFromString('<root>' + sanear(corpo) + '</root>', 'application/xml');
  const er = doc.getElementsByTagName('parsererror')[0];
  if (er) throw new Error(nome + ': XML inválido — ' + er.textContent.trim().split('\n').slice(0, 2).join(' '));
  const out = { nome: nome.toLowerCase(), copy: m ? m[1] : '', forms: [], menus: [], pre: [], dg: null, inc };
  const visitar = par => filhos(par).forEach(e => {
    const k = tg(e);
    if (k === 'dialoggui') { out.dg = gaL(e); visitar(e); }
    else if (k === 'form') out.forms.push(lerForm(e));
    else if (k === 'menu') out.menus.push(lerMenu(e));
    else out.pre.push(ser(e));
  });
  visitar(doc.documentElement);
  return out;
}

async function importarArquivos(lidos, substituir) {
  const av = [], arqs = [];
  lidos.forEach(([n, s]) => { try { arqs.push(lerArquivo(s, n)); } catch (e) { av.push(e.message); } });
  if (!arqs.length) { alert(av.join('\n')); return false; }
  const prin = arqs.find(a => a.dg && a.menus.length) || arqs.find(a => a.dg) || null;
  const novo = projetoNovo(); novo.telas = [];
  novo.alvo = P ? P.alvo : '808D';
  if (P) { novo.imgs = P.imgs || {}; ['imgFmt', 'imgPasta', 'pacote', 'slam', 'enc', 'snap', 'grade', 'salvarModo'].forEach(k => { if (P[k] !== undefined) novo[k] = P[k]; }); }   // imagens já carregadas continuam disponíveis
  if (prin) {
    novo.copy = prin.copy; novo.pre = prin.pre;
    const d = prin.dg || {};
    novo.dg = { diagnose: (d.diagnose || '').toLowerCase() === 'true', debug_msg: (d.debug_msg || '').toLowerCase() === 'on', textfile: d.textfile || '', textcontext: d.textcontext || '', xa: xaDe(d, ['diagnose', 'debug_msg', 'textfile', 'textcontext']) };
    const nomes = arqs.map(a => a.nome);
    prin.inc.forEach(src => {
      const b = src.split(/[\\/]/).pop().toLowerCase();
      if (!nomes.includes(b)) { novo.incExtra.push(`<?include src="${src}" ?>`); av.push(`Include "${src}" não foi selecionado — mantido como include.`); }
      else if (!novo._pasta) { novo._pasta = 1; novo.pasta = src.slice(0, src.length - b.length) || novo.pasta; }
    });
    delete novo._pasta;
    if (inc_sep(prin, arqs)) novo.modo = 'sep';
  }
  const forms = [];
  arqs.forEach(a => {
    const prop = a === prin;
    if (!prop) novo.files[a.nome] = { copy: a.copy, pre: a.pre };
    a.forms.forEach(f => { f.arq = prop ? '' : a.nome; forms.push(f); });
  });
  if (!forms.length && !arqs.some(a => a.menus.length)) { alert('Nenhum <form> ou <menu> encontrado.\n' + av.join('\n')); return false; }
  const porNome = {}; forms.forEach(f => { if (!porNome[f.nome.toLowerCase()]) porNome[f.nome.toLowerCase()] = f; });
  const menus = arqs.flatMap(a => a.menus);
  const usadas = new Set();
  menus.forEach(m => {
    let t = m.form && porNome[m.form.toLowerCase()];
    if (t && !usadas.has(t)) { usadas.add(t); }
    else {
      if (m.form && !t) av.push(`Form "${m.form}" (menu ${m.name}) não está nos arquivos abertos.`);
      const ref = m.form; t = telaNova(m.name, m.name, ''); t.soMenu = true; t.openRef = ref || '';
    }
    t.menu = m.name; t.openXa = m.openXa; t.menuRaw = m.raw; t._sk = m.sk; t._esp = m.esp;
    novo.telas.push(t);
  });
  forms.filter(f => !usadas.has(f)).forEach(f => { f.semMenu = true; novo.telas.push(f); });
  const mi = novo.telas.findIndex(t => (t.menu || '').toLowerCase() === 'main');
  if (mi > 0) novo.telas.unshift(...novo.telas.splice(mi, 1));
  if (novo.telas[0]) novo.telas[0].semMenu = false;
  if (mi < 0 && novo.telas[0] && !novo.telas[0].menu) av.push('Nenhum menu "main" encontrado: a primeira tela vira o menu main.');
  const porMenu = n => novo.telas.find(t => (t.menu || '').toLowerCase() === String(n).toLowerCase());
  novo.telas.forEach(t => {
    const conv = (s, rot) => {
      const d = s.nav ? porMenu(s.nav) : null;
      if (s.nav && !d) av.push(`${rot} (menu ${t.menu}) aponta para o menu "${s.nav}", que não existe nos arquivos.`);
      return { cap: s.cap, act: s.msg && !s.nav ? 'msg' : (s.nav ? 'nav' : (s.msg ? 'msg' : 'none')), dest: d ? d.id : s.nav, msg: s.msg, raw: s.raw, xa: s.xa };
    };
    Object.entries(t._sk || {}).forEach(([p, s]) => {
      const c = conv(s, `Softkey ${p} "${s.cap}"`);
      if (s.msg && s.nav) c.raw = [...c.raw, `<send_message>${escT(s.msg)}</send_message>`];
      t.sk[p] = c;
    });
    Object.entries(t._esp || {}).forEach(([k, s]) => { const c = conv(s, 'softkey_' + k); t.esp[k] = { act: c.act === 'msg' ? 'none' : c.act, dest: c.dest, raw: s.msg ? [...c.raw, `<send_message>${escT(s.msg)}</send_message>`] : c.raw, cap: s.cap, xa: s.xa }; });
    delete t._sk; delete t._esp;
  });
  if (!novo.telas.length) { alert('Nada para importar.'); return false; }
  let manter = substituir;
  if (manter === undefined) manter = !P || P.telas.every(t => !t.els.length) || await dlgEscolha('O projeto atual já tem telas. O que fazer com os arquivos abertos?', [[true, 'Substituir o projeto'], [false, 'Adicionar as telas']], 'Abrir Easy XML');
  if (manter === null) return false;
  if (manter) { P = novo; projHandle = null; projNome = ''; }
  else {
    const usadosN = new Set(P.telas.map(t => t.nome.toLowerCase())), usadosM = new Set(P.telas.map((t, i) => menuDe(t, i).toLowerCase()));
    novo.telas.forEach((t, i) => {
      if (usadosN.has(t.nome.toLowerCase())) { av.push(`Tela "${t.nome}" já existia: renomeada para ${t.nome}_imp`); t.nome += '_imp'; }
      const mn = menuDe(t, i).toLowerCase();
      if (usadosM.has(mn)) t.menu = menuDe(t, i) + '_imp';
      if (i === 0 && !t.menu) t.menu = 'main_imp';
    });
    P.telas.push(...novo.telas); P.pre.push(...novo.pre); P.imgs = P.imgs || {}; Object.assign(P.files, novo.files); P.incExtra.push(...novo.incExtra);
  }
  telaId = novo.telas[0].id; selId = null;
  tudo(); gravarHist(); salvarLocal();
  if (av.length) alert('Importado com avisos:\n\n- ' + [...new Set(av)].join('\n- '));
  else toast(`Importado: ${novo.telas.length} tela(s)/menu(s).`);
  return true;
}
function inc_sep(prin, arqs) { return prin.inc.length > 0 && arqs.length > 1; }

async function lerArquivosInput(inp) {
  const r = [];
  for (const f of [...inp.files]) {
    const b = new Uint8Array(await f.arrayBuffer());
    let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { s = new TextDecoder('latin1').decode(b); }
    r.push([f.name, s]);
  }
  inp.value = ''; return r;
}
$('fXml').onchange = async ev => { const l = await lerArquivosInput(ev.target); if (l.length) importarArquivos(l); };
$('fJson').onchange = async ev => {
  const l = await lerArquivosInput(ev.target); if (!l.length) return;
  if (abrirProjetoTexto(l[0][1])) { projNome = l[0][0]; projHandle = null; sujo = false; atualizarTitulo(); }
};
function abrirProjetoTexto(txt) {
  try {
    const d = JSON.parse(txt);
    if (!d || !Array.isArray(d.telas) || !d.telas.length || d.v !== 7) throw new Error(d && d.v ? 'projeto de outra versão do editor (v' + d.v + '). Abra os .xml exportados por ela.' : 'formato desconhecido');
    P = d; P.imgs = P.imgs || {}; ajustarUid(); telaId = P.telas[0].id; selId = null; tudo(); gravarHist(); salvarLocal(); toast('Projeto aberto.');
    return true;
  } catch (e) { dlgAlert('Não foi possível abrir: ' + e.message); return false; }
}
function ajustarUid() {
  let mx = 0; const scan = id => { const m = /(\d+)$/.exec(id || ''); if (m) mx = Math.max(mx, +m[1]); };
  P.telas.forEach(t => { scan(t.id); t.els.forEach(e => scan(e.id)); });
  uid = Math.max(uid, mx + 1);
}
