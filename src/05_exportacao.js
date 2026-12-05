
// =====================================================================
//  EXPORTAÇÃO (sintaxe do manual, capítulo 4)
// =====================================================================
function menuDe(t, i) {
  if (t.menu) return t.menu;
  if (i === 0) return 'main';
  return (t.nome || 'tela').toLowerCase().replace(/[^a-z0-9_]/g, '_') + '_menu';
}
function arqAuto(t) { return (t.nome || 'tela').toLowerCase().replace(/[^a-z0-9_]/g, '_') + '.xml'; }
function arqDe(t) { return (t.arq || arqAuto(t)).toLowerCase(); }
function paiDe(t) { return P.telas.find(x => x !== t && Object.values(x.sk).some(s => s.act === 'nav' && s.dest === t.id)) || null; }
function nomeNav(dest) { const i = P.telas.findIndex(x => x.id === dest); return i >= 0 ? menuDe(P.telas[i], i) : (dest || ''); }

function reindent(txt, n) {
  let d = 0;
  return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const ab = (l.match(/<[A-Za-z][^>]*>/g) || []).filter(x => !/\/>$/.test(x)).length, fe = (l.match(/<\/[A-Za-z][^>]*>/g) || []).length, net = ab - fe;
    const pd = Math.max(0, net < 0 ? d + net : d); d = Math.max(0, d + net);
    return '\t'.repeat(n + pd) + l;
  });
}
const A = (k, v) => (v === '' || v == null || v === false) ? '' : ` ${k}="${esc(v === true ? 'true' : v)}"`;

function controlXML(e, av, tn) {
  const v = e.v, t = e.t, L = [];
  const ft = t === 'edit' && v._noft ? '' : t;
  const vis = !['switch', 'imagebox'].includes(t);
  let at = A('name', v.name) + A('xpos', v.x) + A('ypos', v.y) + A('width', +v.w || '') + A('height', +v.h || '') + A('fieldtype', ft) +
    A('refvar', v.refvar) + (v.hotlink ? ' hotlink="true"' : '') + A('type', v.vtype) + (['edit', 'readonly'].includes(t) ? A('format', v.format) + A('display_format', v.display_format) : '') +
    (vis ? A('font', v.font) + A('fontpixelsize', v.fontpixelsize) + A('fontname', v.fontname) + A('color_fg', v.color_fg) + A('color_bk', t === 'graphicbox' ? '' : v.color_bk) : '') +
    A('item_data', v.item_data) + A('function', v.function) + A('time', v.time) + (t === 'switch' ? A('alignment', v.swal) : '') + (t === 'graphicbox' ? A('COLOR_BK', v.color_bk) : '') + (e.xa || '');
  const ch = [];
  const pr = s => ch.push(`<property ${s} />`);
  if (['checkbox', 'radiobutton', 'pushbutton'].includes(t)) ch.push(`<caption>${escT(v.caption)}</caption>`);
  if (t === 'pushbutton' && v.captionp) ch.push(`<caption pressed="true">${escT(v.captionp)}</caption>`);
  if (t === 'pushbutton' && v.checkable) pr('checkable="true"');
  if (t === 'pushbutton' && v.picture) pr(`picture="${esc(v.picture)}"`);
  if (t === 'switch') { const a = v.swal === 'vr' ? ['upper_position', 'lower_position'] : ['left_position', 'right_position']; pr(`${a[0]}="${esc(v.p1)}"`); pr(`${a[1]}="${esc(v.p2)}"`); }
  if (['edit', 'progressbar', 'graphicbox'].includes(t)) { if (v.min !== undefined && v.min !== '') pr(`min="${esc(v.min)}"`); if (v.max !== undefined && v.max !== '') pr(`max="${esc(v.max)}"`); }
  if (t === 'edit') { if (v.default !== '' && v.default != null) pr(`default="${esc(v.default)}"`); if (v.factor) pr(`factor="${esc(v.factor)}"`); if (v.password) pr('password="true"'); }
  if (['edit', 'readonly'].includes(t)) { if (v.multiline) pr('multiline="true"'); if (v.alignment) pr(`alignment="${esc(v.alignment)}"`); if (v.cursortext) pr(`cursortext="${esc(v.cursortext)}"`); }
  if (t === 'progressbar') {
    if (v.barstyle) pr(`barstyle="${esc(v.barstyle)}"`);
    if (v.frame) pr(`frame="${v.frame}"`);
    if (v.vert && !/arc|instrument/.test(v.barstyle || '')) pr('alignment="vr"');
    if (corOk(v.pfg)) pr(`color_fg="${v.pfg}"`);
    if (corOk(v.pbk)) pr(`color_bk="${v.pbk}"`);
    if (/arc|instrument/.test(v.barstyle || '')) {
      if (num(v.startangle)) pr(`startangle="${v.startangle}"`);
      if (num(v.maxangle)) pr(`maxangle="${v.maxangle}"`);
      if (num(v.penwidthb)) pr(`penwidth="${v.penwidthb}"`);
      if (v.rot) pr(`type="${v.rot}"`);
      if (v.pstyle && v.barstyle === 'user_arc') pr(`style="${v.pstyle}"`);
    }
    if (v.scale && v.barstyle !== 'user_arc') pr(`scale="on"${v.scalevals ? ' showvalue="on"' : ''}${num(v.steps) ? ` steps="${v.steps}"` : ''}${num(v.scalefont) ? ` fontpixelsize="${v.scalefont}"` : ''}`);
    if (v.showvalue) {
      const a = `showvalue="on"${corOk(v.showcolor) ? ` color="${v.showcolor}"` : ''}${num(v.showfont) ? ` fontpixelsize="${v.showfont}"` : ''}`;
      ch.push(v.showfmt ? `<property ${a}>_T"${escT(v.showfmt)}"</property>` : `<property ${a} />`);
    }
    if (v.bgpic) pr(`backgroundpicture="${esc(v.bgpic)}"`);
    if (v.barstyle) faixasDe(v).forEach((r, i) => pr(`${v.rmode === 'color_change' ? 'color_change' : 'color_range'}="${i + 1}" color="${esc(r.cor)}" min="${esc(r.min)}" max="${esc(r.max)}"`));
    if (!v.barstyle && (v.ranges || '').trim()) av.push(['aviso', tn, `"${v.name}": faixas de cor exigem barstyle (user_bar, user_arc ou user_instrument)`, e.id]);
  }
  if (t === 'graphicbox') {
    ch.push(`<property channel="0"${corOk(v.ch0color) ? ` color="${v.ch0color}"` : ''}${num(v.ch0pen) ? ` penwidth="${v.ch0pen}"` : ''} />`);
    if (v.ordinate) pr(`ORDINATE="${esc(v.ordinate)}"`);
    if (v.abscissa) pr(`ABSCISSA="${esc(v.abscissa)}"`);
    if (v.fixtime) pr('FIX_TIME_AREA="on"');
  }
  if (v.tooltip) pr(`tooltip="${esc(v.tooltip)}"`);
  if (num(v.accesslevel)) pr(`accesslevel="${v.accesslevel}"`);
  if (v.disable) pr('disable="true"');
  if (t === 'groupbox') ch.unshift(`<caption>${escT(v.caption)}</caption>`);
  if (CONT.includes(t)) telaDe(e).els.filter(x => x !== e && x.v.parent === v.name && contDe(x) === e && CONTROLES.includes(x.t)).forEach(x => ch.push(controlXML(x, av, tn).join('\n')));
  if (['combobox', 'itemlist', 'listbox', 'readonly'].includes(t)) itensDe(v).forEach(i => ch.push(`<item${i.v !== '' ? ` value="${esc(i.v)}"` : ''}>${escT(i.t)}</item>`));
  ch.push(...(e.xp || []), ...(e.sub || []));
  if (!ch.length) return [`<control${at} />`];
  L.push(`<control${at} >`); ch.forEach(c => L.push(...reindent(c, 1))); L.push('</control>');
  return L;
}

function paintXML(e) {
  const v = e.v, x = e.xa || '', arm = A('AspectRatioMode', v.arm);
  switch (e.t) {
    case 'text': return [`<text xpos="${v.x}" ypos="${v.y}"${A('color', v.color)}${A('font', v.font)}${A('fontpixelsize', v.fontpixelsize)}${A('fontname', v.fontname)}${v.tml ? ' multiline="true"' : ''}${num(v.lw) ? ` width="${v.lw}"` : ''}${arm}${x}>${escT(v.text)}</text>`];
    case 'box': return [`<box xpos="${v.x}" ypos="${v.y}" width="${+v.w || 60}" height="${+v.h || 20}" color="${esc(v.color || '#808080')}"${arm}${x} />`];
    case 'line': return [`<line xpos1="${v.x1}" ypos1="${v.y1}" xpos2="${v.x2}" ypos2="${v.y2}"${A('penwidth', v.penwidth)}${A('color', v.color)}${A('style', v.style)}${A('arrow', v.arrow)}${v.arrow ? A('arrow_size', v.arrow_size) : ''}${arm}${x} />`];
    case 'ellipse': return [`<ellipse xpos="${v.x}" ypos="${v.y}" width="${+v.w || 80}" height="${+v.h || 50}"${A('penwidth', v.penwidth)}${A('color', v.color)}${A('color_bk', v.fill)}${A('style', v.style)}${arm}${x} />`];
    case 'arc': return [`<arc theta="${v.theta}" mu="${v.mu}" ccx="${v.ccx}" ccy="${v.ccy}" radius="${v.radius}"${A('type', v.atype)}${A('penwidth', v.penwidth)}${A('color', v.color)}${A('color_bk', v.fill)}${A('style', v.style)}${A('arrow', v.arrow)}${v.arrow ? A('arrow_size', v.arrow_size) : ''}${arm}${x} />`];
    case 'img': {
      const ab = `<img xpos="${v.x}" ypos="${v.y}" name="${esc(v.file)}"${+v.w ? ` width="${v.w}"` : ''}${+v.h ? ` height="${v.h}"` : ''}${A('transparent', v.transparent)}${num(v.zrot) && +v.zrot ? ` zrot="${v.zrot}"` : ''}${arm}${x}`;
      return (e.sub || []).length ? [ab + ' >', ...e.sub.flatMap(s => reindent(s, 1)), '</img>'] : [ab + ' />'];
    }
  }
  return [];
}

function formXML(t, av) {
  const tn = t.nome, ini = [], pnt = [], tmr = [], lets = [...t.lets], nomes = new Set();
  let dataA = t.dataAccess;
  t.els.forEach(e => {
    if (e.t === 'raw') { (e.v.sec === 'paint' ? pnt : ini).push(...reindent(e.v.xml, 0)); return; }
    if (TIPOS[e.t].sec === 'paint') { pnt.push(...paintXML(e)); return; }
    const v = e.v;
    if (v.parent && !contDe(e)) av.push(['aviso', tn, `"${v.name}": contêiner "${v.parent}" não existe — fica direto na tela`, e.id]);
    if (contDe(e)) { (function chk(x) { if (!nomeOk(x.v.name)) av.push(['erro', tn, `Nome de controle inválido: "${x.v.name}"`, x.id]); else if (nomes.has(x.v.name.toLowerCase())) av.push(['erro', tn, `Nome de controle repetido: "${x.v.name}"`, x.id]); nomes.add(String(x.v.name).toLowerCase()); if (/^\$[MS]/i.test(x.v.refvar || '')) dataA = true; })(e); return; }   // sai dentro do contêiner
    if (!nomeOk(v.name)) av.push(['erro', tn, `Nome de controle inválido: "${v.name}" (sem espaços, começar com letra)`, e.id]);
    else if (nomes.has(v.name.toLowerCase())) av.push(['erro', tn, `Nome de controle repetido: "${v.name}"`, e.id]);
    nomes.add(String(v.name).toLowerCase());
    if (/^\$[MS]/i.test(v.refvar || '')) dataA = true;
    if (e.t === 'led' && e.com && e.com.on === false) { av.push(['info', tn, `LED "${v.name}" está desligado (;DEF do .com) — não vai para o Easy XML`, e.id]); return; }
    if (e.t === 'led') {
      const n = v.name, ov = 'old_' + n, sz = +v.size || 16, on = LEDHEX[v.ledcor] || LEDHEX.vd, off = corOk(v.ledoff) ? v.ledoff : '#808080';
      lets.push(`<let name="${ov}">-1</let>`);
      ini.push(`<control name="${n}" xpos="${v.x}" ypos="${v.y}" width="1" height="1" fieldtype="readonly"${A('refvar', v.refvar)} hotlink="true" format="%1d" />`);
      pnt.push(`<op> ${ov} = -1 </op>`);
      tmr.push('<if>', `\t<condition>${n} != ${ov}</condition>`, '\t<then>', '\t\t<switch>', `\t\t\t<condition>${n}</condition>`,
        `\t\t\t<case value="1"><box xpos="${v.x}" ypos="${v.y}" width="${sz}" height="${sz}" color="${on}" /></case>`,
        `\t\t\t<default><box xpos="${v.x}" ypos="${v.y}" width="${sz}" height="${sz}" color="${off}" /></default>`,
        '\t\t</switch>', `\t\t<op> ${ov} = ${n} </op>`, '\t</then>', '</if>');
      return;
    }
    ini.push(...controlXML(e, av, tn));
  });
  const o = [`<form name="${esc(t.nome)}"${A('color', t.cor)}${A('autoscale_content', t.autoscale)}${t.formXa || ''}>`];
  lets.forEach(l => o.push(...reindent(l, 1)));
  o.push('\t<init>', `\t\t<caption>${escT(t.titulo)}</caption>`);
  if (dataA) o.push('\t\t<DATA_ACCESS type="true" />');
  ini.forEach(l => o.push('\t\t' + l));
  o.push('\t</init>', '', '\t<paint>');
  pnt.forEach(l => o.push('\t\t' + l));
  o.push('\t</paint>');
  const tm = [...tmr.map(l => '\t\t' + l), ...t.timer.flatMap(x => reindent(x, 2))];
  if (tm.length) o.push('', '\t<timer>', ...tm, '\t</timer>');
  Object.entries(t.ev).forEach(([k, x]) => { if (String(x).trim()) o.push('', `\t<${k}>`, ...reindent(x, 2), `\t</${k}>`); });
  o.push('</form>');
  return o;
}

function navDe(s, t, i, av, rot) {
  if (s.act === 'none') return null;
  if (s.act === 'back') {
    const p = paiDe(t);
    if (!p) { av.push(['aviso', t.nome, `${rot}: "voltar" sem tela anterior — vai para main`, null]); return 'main'; }
    return menuDe(p, P.telas.indexOf(p));
  }
  if (s.act === 'msg') return null;
  if (!s.dest) { av.push(['erro', t.nome, `${rot}: sem destino`, null]); return null; }
  if (!P.telas.some(x => x.id === s.dest)) av.push(['aviso', t.nome, `${rot}: destino "${s.dest}" não é uma tela deste projeto`, null]);
  return nomeNav(s.dest);
}
function menuXML(t, i, av) {
  if (t.semMenu && i > 0) return [];
  const o = [`<menu name="${esc(menuDe(t, i))}">`];
  const of = t.soMenu ? t.openRef : t.nome;
  if (of) o.push(`\t<OPEN_FORM name="${esc(of)}"${t.openXa || ''} />`);
  t.menuRaw.forEach(x => o.push(...reindent(x, 1)));
  for (let p = 1; p <= 16; p++) {
    const s = t.sk[p]; if (!s || !s.cap) continue;
    const nav = navDe(s, t, i, av, `Softkey ${p} "${s.cap}"`);
    o.push(`\t<softkey POSITION="${p}"${s.xa || ''}>`, `\t\t<caption>${escT(s.cap)}</caption>`);
    (s.raw || []).forEach(x => o.push(...reindent(x, 2)));
    if (s.act === 'msg') o.push(`\t\t<send_message>${escT(s.msg || '0, 0')}</send_message>`);
    if (nav) o.push(`\t\t<navigation>${esc(nav)}</navigation>`);
    o.push('\t</softkey>');
  }
  Object.keys(ESP).forEach(k => {
    const s = t.esp[k]; if (!s) return;
    const nav = navDe(s, t, i, av, 'softkey_' + k);
    o.push(`\t<softkey_${k}${s.xa || ''}>`);
    if (s.cap) o.push(`\t\t<caption>${escT(s.cap)}</caption>`);
    (s.raw || []).forEach(x => o.push(...reindent(x, 2)));
    if (nav) o.push(`\t\t<navigation>${esc(nav)}</navigation>`);
    o.push(`\t</softkey_${k}>`);
  });
  o.push('</menu>');
  return o;
}

function gerarArquivos(av) {
  av = av || [];
  const sep = P.modo === 'sep';
  let pasta = P.pasta || 'f:\\appl\\'; if (!/[\\/]$/.test(pasta)) pasta += pasta.includes('/') ? '/' : '\\';
  const grupos = [];
  P.telas.forEach(t => {
    if (t.soMenu) return;
    const a = arqDe(t); let g = grupos.find(x => x.arq === a);
    if (!g) grupos.push(g = { arq: a, ts: [] }); g.ts.push(t);
  });
  const corpo = g => {
    const L = [], f = P.files[g.arq] || {};
    if (sep && f.copy) L.push(f.copy, '');
    if (f.pre && f.pre.length) { f.pre.forEach(x => L.push(...reindent(x, 0))); L.push(''); }
    g.ts.forEach(t => L.push(...formXML(t, av), ''));
    return L;
  };
  const dg = A('diagnose', P.dg.diagnose) + (P.dg.debug_msg ? ' debug_msg="on"' : '') + A('textfile', P.dg.textfile) + A('textcontext', P.dg.textcontext) + (P.dg.xa || '');
  const X = [];
  if (P.copy) X.push(P.copy, '');
  X.push(`<DialogGui${dg}>`, '');
  if (P.pre.length) { P.pre.forEach(x => X.push(...reindent(x, 0))); X.push(''); }
  P.incExtra.forEach(x => X.push(x));
  if (sep) grupos.forEach(g => X.push(`<?include src="${pasta}${g.arq}" ?>`));
  if (sep || P.incExtra.length) X.push('');
  P.telas.forEach((t, i) => { const m = menuXML(t, i, av); if (m.length) X.push(...m, ''); });
  if (!sep) grupos.forEach(g => X.push(...corpo(g)));
  X.push('</DialogGui>', '');
  const arq = [{ name: 'xmldial.xml', text: X.join('\n') }];
  if (sep) grupos.forEach(g => arq.push({ name: g.arq, text: corpo(g).join('\n') + '\n' }));
  if (P.enc === 'utf8') arq.forEach(f => f.text = '<?xml version="1.0" encoding="utf-8"?>\n' + f.text);
  return arq;
}

const bytesLatin1 = s => {
  const o = [];
  for (const ch of s) { let c = ch.codePointAt(0); if (c > 255) { c = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').codePointAt(0); if (c > 255) c = 63; } o.push(c); }
  return new Uint8Array(o);
};
const paraBytes = s => P.enc === 'utf8' ? new TextEncoder().encode(s) : bytesLatin1(s);

async function exportarXML() {
  const av = validar(), erros = av.filter(a => a[0] === 'erro');
  if (erros.length && !await dlgConfirm(`Há ${erros.length} erro(s) na validação:\n\n- ${erros.slice(0, 8).map(a => a[2]).join('\n- ')}\n\nExportar mesmo assim?`, 'Exportar', 'Cancelar', 'Exportar Easy XML')) return;
  const faltam = Object.keys(imgsUsadas()).filter(n => !P.imgs[n]);
  if (faltam.length && !await dlgConfirm(`Estas imagens são usadas nas telas mas o arquivo não está no projeto, então NÃO vão no pacote:\n\n- ${faltam.join('\n- ')}\n\nExportar mesmo assim?`, 'Exportar', 'Cancelar', 'Imagens faltando')) return;
  const arq = gerarArquivos([]), imgs = arquivosImagens();
  if (P.modo === 'sep' || imgs.length || P.pacote === 'cms') {
    baixar('projeto_easyxml.zip', zipStore(montarPacote(arq, imgs)));
    toast(`Pacote .zip gerado: ${arq.length} XML + ${imgs.length} imagem(ns).`, 3000);
  } else { baixar('xmldial.xml', new Blob([paraBytes(arq[0].text)], { type: 'application/xml' })); toast('Arquivo gerado.'); }
}
function previaXML() {
  if (editandoXML) return;
  try {
    const m = P.modo; P.modo = 'unico';
    const a = gerarArquivos([]); P.modo = m;
    $('xmlPrev').value = a[0].text;
  } catch (err) { $('xmlPrev').value = 'Erro ao gerar: ' + err.message; }
}
function copiarXML() { const t = $('xmlPrev'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } toast('XML copiado'); }

// ---- ZIP sem compressão ----
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const loc = [], cen = []; let off = 0;
  files.forEach(f => {
    const nm = bytesLatin1(f.name), crc = crc32(f.bytes), n = f.bytes.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true);
    loc.push(new Uint8Array(h.buffer), nm, f.bytes);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + n;
  });
  const csz = cen.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...loc, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
}

// =====================================================================
//  VALIDAÇÃO AO VIVO
// =====================================================================
function validar() {
  const av = [];
  gerarArquivos(av);   // coleta avisos da geração
  const forms = {}, menus = {};
  P.telas.forEach((t, i) => {
    if (!t.soMenu) { const n = t.nome.toLowerCase(); if (forms[n]) av.push(['erro', t.nome, `Nome de form repetido: "${t.nome}"`, null]); forms[n] = 1; if (/\s/.test(t.nome)) av.push(['erro', t.nome, 'Nome do form não pode ter espaços', null]); }
    if (!(t.semMenu && i > 0)) { const m = menuDe(t, i).toLowerCase(); if (menus[m]) av.push(['erro', t.nome, `Nome de menu repetido: "${menuDe(t, i)}"`, null]); menus[m] = 1; if (/\s/.test(m)) av.push(['erro', t.nome, 'Nome do menu não pode ter espaços', null]); }
    if (t.arq && /[A-Z]/.test(t.arq)) av.push(['aviso', t.nome, 'Nome de arquivo deve ser minúsculo (manual 3.2)', null]);
    t.els.forEach(e => {
      if (e.t === 'raw') return;
      const v = e.v, b = bbox(e);
      if (b.x < 0 || b.y < 0 || b.x + b.w > 640 || b.y + b.h > 480) av.push(['aviso', t.nome, `${TIPOS[e.t].n} "${v.name || v.text || ''}" sai da área 640×480`, e.id]);
      if (e.v.parent && !CONTROLES.includes(e.t)) av.push(['aviso', t.nome, `${TIPOS[e.t].n}: só controles podem ficar dentro de um contêiner`, e.id]);
      if (['edit', 'readonly', 'progressbar', 'led', 'graphicbox'].includes(e.t) && !v.refvar) av.push(['aviso', t.nome, `${TIPOS[e.t].n} "${v.name}" sem variável (refvar)`, e.id]);
      if (TIPOS[e.t].m && P.alvo === '808D') av.push(['info', t.nome, `${TIPOS[e.t].n} "${v.name || ''}": do manual 828D/ONE — confirme no 808D`, e.id]);
      if (e.t === 'progressbar' && v.barstyle && P.alvo === '808D') av.push(['info', t.nome, `"${v.name}": barstyle ${v.barstyle} é do manual 828D/ONE — confirme no 808D`, e.id]);
      if (/"/.test(v.refvar || '') && P.alvo !== 'ONE') av.push(['aviso', t.nome, `"${v.name}": endereço PLC simbólico só existe no SINUMERIK ONE`, e.id]);
      if (e.t === 'img' && /[A-Z]/.test(v.file || '')) av.push(['aviso', t.nome, `Imagem "${v.file}": o manual pede caminho em minúsculas`, e.id]);
      if (['edit', 'readonly'].includes(e.t) && /^plc\/.*DBD/i.test(v.refvar || '') && !v.display_format && !/:\w+$/.test(v.refvar)) av.push(['info', t.nome, `"${v.name}": se o DBD for REAL, use display_format = FLOAT`, e.id]);
    });
  });
  av.push(...errosSintaxe());
  Object.entries(imgsUsadas()).forEach(([n, us]) => { if (!P.imgs[n]) av.push(['aviso', us[0].t.nome, `Imagem "${n}" sem arquivo no projeto — não irá no pacote (use 📁 Escolher)`, us[0].e.id]); });
  if (!P.telas.length || menuDe(P.telas[0], 0).toLowerCase() !== 'main') av.push(['erro', '', 'O primeiro menu precisa se chamar "main" (entrada do Easy XML)', null]);
  const vist = new Set();
  return av.filter(a => { const k = a.join('|'); if (vist.has(k)) return false; vist.add(k); return true; });
}
function validarMostrar() {
  const av = validar(), o = { erro: 0, aviso: 1, info: 2 };
  av.sort((a, b) => o[a[0]] - o[b[0]]);
  const ne = av.filter(a => a[0] === 'erro').length, na = av.filter(a => a[0] === 'aviso').length;
  $('avCnt').textContent = ne + na; $('avCnt').style.background = ne ? 'var(--bad)' : na ? 'var(--warn)' : 'var(--ok)';
  $('avisos').innerHTML = av.length ? av.map(a => `<div class="av ${a[0]}" data-t="${esc(a[1])}" data-e="${a[3] || ''}">${a[0] === 'erro' ? '✖' : a[0] === 'aviso' ? '⚠' : 'ℹ'} ${a[1] ? '<b>' + esc(a[1]) + '</b>: ' : ''}${esc(a[2])}</div>`).join('') : '<div class="av info">✔ Nenhum problema encontrado.</div>';
  $('avisos').querySelectorAll('.av[data-e]').forEach(d => d.onclick = () => {
    const t = P.telas.find(x => x.nome === d.dataset.t); if (!t) return;
    if (t.id !== telaId) { telaId = t.id; }
    selId = d.dataset.e || null; tudo(); if (selId) aba('el');
  });
}
