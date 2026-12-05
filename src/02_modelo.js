<script>
'use strict';
// =====================================================================
//  Editor Easy XML v7 — baseado nos manuais "SINUMERIK 828D / ONE Easy XML
//  Programming Manual 04/2026" e nos exemplos Siemens (xmldial.xml etc.)
// =====================================================================
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const escT = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = v => v !== '' && v != null && /^-?\d+(\.\d+)?$/.test(String(v).trim());
const nomeOk = s => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s || '');
let uid = 1;
const novoId = p => (p || 'e') + (uid++);

// ---------------- estado ----------------
let P = null;           // projeto
let telaId = null;      // tela ativa
let selId = null;       // elemento selecionado

function projetoNovo() {
  return {
    v: 7, alvo: '808D', pasta: 'f:\\appl\\', modo: 'unico', enc: 'latin1',
    dg: { diagnose: false, debug_msg: false, textfile: '', textcontext: '', xa: '' },
    copy: '', pre: [], incExtra: [], files: {}, imgs: {}, imgFmt: 'bmp', imgPasta: 'f:/appl/',
    telas: [telaNova('main_form', 'Tela principal', 'main')]
  };
}
function telaNova(nome, titulo, menu) {
  return {
    id: novoId('t'), nome, titulo: titulo || nome, menu: menu || '', semMenu: false, soMenu: false, openRef: '', openXa: '',
    arq: '', cor: '', autoscale: '', formXa: '', dataAccess: false, lets: [], els: [],
    ev: {}, timer: [], sk: {}, esp: {}, menuRaw: [], com: null
  };
}

// ---------------- tipos de elemento ----------------
// sec: 'init' (control) ou 'paint' (desenho)
const TIPOS = {
  edit:        { n: 'Campo editável', cms: 'Edit', sec: 'init', grp: 'Campos' },
  readonly:    { n: 'Campo leitura', cms: 'Read only', sec: 'init', grp: 'Campos' },
  combobox:    { n: 'Combobox', cms: 'ComboBox', sec: 'init', grp: 'Campos' },
  itemlist:    { n: 'Itemlist', cms: 'Item list', sec: 'init', grp: 'Campos', m: 1 },
  listbox:     { n: 'Listbox', cms: 'List box', sec: 'init', grp: 'Campos', m: 1 },
  checkbox:    { n: 'Checkbox', cms: 'CheckBox', sec: 'init', grp: 'Botões' },
  radiobutton: { n: 'Radiobutton', cms: 'Radio button', sec: 'init', grp: 'Botões', m: 1 },
  pushbutton:  { n: 'Pushbutton', cms: 'Push button', sec: 'init', grp: 'Botões', m: 1 },
  switch:      { n: 'Chave', cms: 'Switch', sec: 'init', grp: 'Botões', m: 1 },
  led:         { n: 'LED (bit)', cms: 'composto', sec: 'init', grp: 'Indicadores' },
  progressbar: { n: 'Barra / medidor', cms: 'Progress bar', sec: 'init', grp: 'Indicadores' },
  graphicbox:  { n: 'Gráfico tendência', cms: 'Graphic box', sec: 'init', grp: 'Indicadores', m: 1 },
  imagebox:    { n: 'Imagebox', cms: 'Image box', sec: 'init', grp: 'Indicadores', m: 1 },
  groupbox:    { n: 'Grupo', cms: 'Group box', sec: 'init', grp: 'Contêineres', m: 1 },
  scrollarea:  { n: 'Área de rolagem', cms: 'Scroll area', sec: 'init', grp: 'Contêineres', m: 1 },
  text:        { n: 'Texto', cms: 'Text', sec: 'paint', grp: 'Desenho' },
  box:         { n: 'Retângulo', cms: 'Box', sec: 'paint', grp: 'Desenho' },
  line:        { n: 'Linha', cms: 'Line', sec: 'paint', grp: 'Desenho', m: 1 },
  ellipse:     { n: 'Elipse', cms: 'Ellipse', sec: 'paint', grp: 'Desenho', m: 1 },
  arc:         { n: 'Arco', cms: 'Arc', sec: 'paint', grp: 'Desenho', m: 1 },
  img:         { n: 'Imagem', cms: 'Image', sec: 'paint', grp: 'Desenho' },
  raw:         { n: 'Script XML', sec: '?', grp: 'Script' }
};
// m: 1 = descrito no manual 828D/ONE (SW 5.25), não aparece nos exemplos 808D
const CONTROLES = ['edit', 'readonly', 'combobox', 'itemlist', 'listbox', 'checkbox', 'radiobutton', 'pushbutton', 'switch', 'progressbar', 'graphicbox', 'imagebox', 'groupbox', 'scrollarea'];

// ---------------- campos (painel de propriedades) ----------------
// k: t texto | n número | c caixa | s lista | col cor | ta texto longo
const FD = {
  name: { l: 'Nome (name)', k: 't' },
  x: { l: 'X (xpos)', k: 'n' }, y: { l: 'Y (ypos)', k: 'n' }, w: { l: 'Largura (width)', k: 'n' }, h: { l: 'Altura (height)', k: 'n' },
  x1: { l: 'X1', k: 'n' }, y1: { l: 'Y1', k: 'n' }, x2: { l: 'X2', k: 'n' }, y2: { l: 'Y2', k: 'n' },
  ccx: { l: 'Centro X (ccx)', k: 'n' }, ccy: { l: 'Centro Y (ccy)', k: 'n' }, radius: { l: 'Raio', k: 'n' },
  theta: { l: 'Ângulo inicial (theta °)', k: 'n' }, mu: { l: 'Abertura (mu °)', k: 'n' },
  parent: { l: 'Dentro de (parent)', k: 's', o: [''] },
  refvar: { l: 'Variável (refvar)', k: 't', full: 1, ph: 'nck/Channel/Parameter/R[1]' },
  hotlink: { l: 'hotlink (atualiza sozinho)', k: 'c' },
  time: { l: 'time', k: 't', dl: ['superfast', 'super fast'], ph: '(padrão)' },
  format: { l: 'Formato (format)', k: 't', dl: ['%9.3f', '%d', '%1d', '%6.1f', '%x', '%o', '%n', '%b', '%s'], ph: '%9.3f' },
  display_format: { l: 'display_format', k: 's', o: ['', 'FLOAT', 'INT', 'DOUBLE', 'STRING'] },
  vtype: { l: 'Tipo de dado (type)', k: 's', o: ['', 'string', 'int', 'uint', 'double', 'float'] },
  font: { l: 'Fonte antiga (font)', k: 's', o: ['', '0', '1', '2', '3', '4', '5'] },
  fontpixelsize: { l: 'fontpixelsize', k: 'n' },
  fontname: { l: 'fontname', k: 't', dl: ['Siemens Sans Global', 'Siemens AD Sans', 'Siemens AD Mono', 'arial'] },
  color_fg: { l: 'Cor texto (color_fg)', k: 'col' }, color_bk: { l: 'Cor fundo (color_bk)', k: 'col' },
  item_data: { l: 'item_data', k: 'n' },
  function: { l: 'Função handler (function)', k: 't' },
  min: { l: 'Mín (property)', k: 'n' }, max: { l: 'Máx (property)', k: 'n' },
  default: { l: 'Padrão (default)', k: 't' }, factor: { l: 'Fator (factor)', k: 't' },
  password: { l: 'password', k: 'c' }, multiline: { l: 'multiline', k: 'c' }, disable: { l: 'disable', k: 'c' },
  alignment: { l: 'Alinhamento texto', k: 's', o: ['', 'left', 'right', 'center'] },
  tooltip: { l: 'tooltip', k: 't' }, accesslevel: { l: 'accesslevel', k: 'n' }, cursortext: { l: 'cursortext', k: 't' },
  items: { l: 'Itens (um por linha: valor=texto, ou só texto)', k: 'ta', full: 1 },
  caption: { l: 'Texto (caption)', k: 't' }, captionp: { l: 'Texto pressionado', k: 't' },
  checkable: { l: 'checkable (trava)', k: 'c' }, picture: { l: 'Ícone (picture)', k: 't', img: 1, full: 1 },
  swal: { l: 'Orientação', k: 's', o: ['hr', 'vr'] }, p1: { l: 'Valor esquerda/cima', k: 't' }, p2: { l: 'Valor direita/baixo', k: 't' },
  barstyle: { l: 'Estilo (barstyle)', k: 's', o: ['', 'user_bar', 'user_arc', 'user_instrument'], on: ['padrão', 'user_bar (linear)', 'user_arc (circular)', 'user_instrument (ponteiro)'] },
  vert: { l: 'Vertical (alignment vr)', k: 'c' },
  frame: { l: 'Moldura (frame)', k: 's', o: ['', 'true', 'false'] },
  pfg: { l: 'Cor da barra', k: 'col' }, pbk: { l: 'Cor de fundo', k: 'col' },
  scale: { l: 'Escala (scale)', k: 'c' }, steps: { l: 'Divisões (steps)', k: 'n' }, scalevals: { l: 'Números na escala', k: 'c' }, scalefont: { l: 'Fonte escala (px)', k: 'n' },
  showvalue: { l: 'Mostrar valor (showvalue)', k: 'c' }, showfmt: { l: 'Formato do valor', k: 't', ph: '%d mm' }, showcolor: { l: 'Cor do valor', k: 'col' }, showfont: { l: 'Fonte valor (px)', k: 'n' },
  startangle: { l: 'startangle °', k: 'n' }, maxangle: { l: 'maxangle °', k: 'n' }, penwidthb: { l: 'penwidth', k: 'n' },
  rot: { l: 'Sentido (type)', k: 's', o: ['', 'cw', 'ccw'] }, pstyle: { l: 'Ponta (style)', k: 's', o: ['', 'SolidLine', 'RoundedLine'] },
  bgpic: { l: 'Imagem de fundo (backgroundpicture)', k: 't', full: 1, img: 1 },
  rmode: { l: 'Tipo de faixa', k: 's', o: ['color_range', 'color_change'], on: ['color_range (pinta a faixa)', 'color_change (barra inteira)'] },
  ranges: { l: 'Faixas de cor (uma por linha: mín máx #cor)', k: 'ta', full: 1, ph: '0 200 #00ff00\n801 1000 #ff0000' },
  ordinate: { l: 'Eixo Y (ordinate)', k: 't' }, abscissa: { l: 'Eixo X (abscissa)', k: 't' },
  ch0color: { l: 'Cor da curva', k: 'col' }, ch0pen: { l: 'Espessura curva', k: 'n' }, fixtime: { l: 'fix_time_area', k: 'c' },
  ledcor: { l: 'Cor do LED aceso', k: 's', o: ['vd', 'am', 'az', 'vm'], on: ['Verde', 'Amarelo', 'Azul', 'Vermelho'] },
  ledoff: { l: 'Cor apagado', k: 'col' }, size: { l: 'Tamanho (px)', k: 'n' },
  text: { l: 'Texto', k: 'ta', full: 1 }, color: { l: 'Cor (color)', k: 'col' }, tml: { l: 'multiline', k: 'c' },
  lw: { l: 'Largura legada (width)', k: 'n' },
  arm: { l: 'AspectRatioMode', k: 's', o: ['', 'Ignore', 'Keep', 'KeepByExpanding', 'ExpandingForRotation'] },
  penwidth: { l: 'Espessura (penwidth)', k: 'n' }, fill: { l: 'Preenchimento (color_bk)', k: 'col' },
  style: { l: 'Traço (style)', k: 's', o: ['', 'SolidLine', 'DashLine', 'DotLine', 'DashDotLine', 'DashDotDotLine'] },
  arrow: { l: 'Seta (arrow)', k: 's', o: ['', 'P1', 'P2', 'P1P2', 'P1_FILLED', 'P2_FILLED', 'P1P2_FILLED'] },
  arrow_size: { l: 'Tamanho seta', k: 'n' }, atype: { l: 'Sentido (type)', k: 's', o: ['', 'ccw', 'cw'] },
  file: { l: 'Arquivo da imagem (name)', k: 't', full: 1, img: 1, ph: 'f:/appl/imagem.bmp' }, transparent: { l: 'Cor transparente', k: 'col' }, zrot: { l: 'Rotação Z (zrot °)', k: 'n' },
  sim: { l: 'Valor simulado (só prévia) %', k: 'r' }
};
const C_BASE = ['name', 'x', 'y', 'w', 'h', 'parent', 'refvar', 'hotlink', 'time'];
const C_VIS = ['font', 'fontpixelsize', 'fontname', 'color_fg', 'color_bk'];
const C_MAIS = ['vtype', 'item_data', 'function', 'tooltip', 'accesslevel', 'disable'];
const CAMPOS = {
  edit: [...C_BASE, 'format', 'display_format', 'min', 'max', 'default', 'factor', 'password', 'multiline', 'alignment', 'cursortext', ...C_VIS, ...C_MAIS, 'sim'],
  readonly: [...C_BASE, 'format', 'display_format', 'multiline', 'alignment', 'items', 'cursortext', ...C_VIS, ...C_MAIS, 'sim'],
  combobox: [...C_BASE, 'items', ...C_VIS, ...C_MAIS],
  itemlist: [...C_BASE, 'items', ...C_VIS, ...C_MAIS],
  listbox: [...C_BASE, 'items', ...C_VIS, ...C_MAIS],
  checkbox: [...C_BASE, 'caption', ...C_VIS, ...C_MAIS, 'sim'],
  radiobutton: [...C_BASE, 'caption', ...C_VIS, ...C_MAIS, 'sim'],
  pushbutton: [...C_BASE, 'caption', 'captionp', 'checkable', 'picture', ...C_VIS, ...C_MAIS, 'sim'],
  switch: [...C_BASE, 'swal', 'p1', 'p2', ...C_MAIS, 'sim'],
  led: ['name', 'x', 'y', 'size', 'refvar', 'ledcor', 'ledoff', 'sim'],
  progressbar: [...C_BASE, 'min', 'max', 'barstyle', 'vert', 'frame', 'pfg', 'pbk', 'scale', 'steps', 'scalevals', 'scalefont', 'showvalue', 'showfmt', 'showcolor', 'showfont', 'startangle', 'maxangle', 'penwidthb', 'rot', 'pstyle', 'bgpic', 'rmode', 'ranges', 'vtype', 'item_data', 'tooltip', 'sim'],
  graphicbox: [...C_BASE, 'min', 'max', 'ordinate', 'abscissa', 'ch0color', 'ch0pen', 'fixtime', 'color_bk'],
  imagebox: ['name', 'x', 'y', 'w', 'h', 'parent', 'refvar', 'hotlink'],
  groupbox: ['name', 'x', 'y', 'w', 'h', 'parent', 'caption', ...C_VIS, 'tooltip', 'disable'],
  scrollarea: ['name', 'x', 'y', 'w', 'h', 'parent', 'tooltip', 'accesslevel', 'disable'],
  text: ['text', 'x', 'y', 'color', 'fontpixelsize', 'font', 'fontname', 'tml', 'lw', 'arm'],
  box: ['x', 'y', 'w', 'h', 'color', 'arm'],
  line: ['x1', 'y1', 'x2', 'y2', 'penwidth', 'color', 'style', 'arrow', 'arrow_size', 'arm'],
  ellipse: ['x', 'y', 'w', 'h', 'penwidth', 'color', 'fill', 'style', 'arm'],
  arc: ['ccx', 'ccy', 'radius', 'theta', 'mu', 'atype', 'penwidth', 'color', 'fill', 'style', 'arrow', 'arrow_size', 'arm'],
  img: ['file', 'x', 'y', 'w', 'h', 'transparent', 'zrot', 'arm']
};
// campos que só aparecem quando fazem sentido
const MOSTRAR = {
  steps: v => v.scale, scalevals: v => v.scale, scalefont: v => v.scale,
  showfmt: v => v.showvalue, showcolor: v => v.showvalue, showfont: v => v.showvalue,
  startangle: v => /arc|instrument/.test(v.barstyle || ''), maxangle: v => /arc|instrument/.test(v.barstyle || ''),
  penwidthb: v => /arc|instrument/.test(v.barstyle || ''), rot: v => /arc|instrument/.test(v.barstyle || ''), pstyle: v => v.barstyle === 'user_arc',
  vert: v => !/arc|instrument/.test(v.barstyle || ''), rmode: v => !!v.barstyle, ranges: v => !!v.barstyle, frame: v => !!v.barstyle, bgpic: v => !!v.barstyle,
  scale: v => v.barstyle === 'user_bar' || v.barstyle === 'user_instrument',
  arrow_size: v => !!v.arrow
};

const DEFV = {
  edit: { w: 90 }, readonly: { w: 90, hotlink: true },
  combobox: { w: 110, items: '0=Opção A\n1=Opção B' }, itemlist: { w: 110, items: '0=Desligado\n1=Ligado' },
  listbox: { w: 200, h: 100, items: 'Linha 1\nLinha 2\nLinha 3' },
  checkbox: { w: 120, caption: 'Opção' }, radiobutton: { w: 120, caption: 'Opção' },
  pushbutton: { w: 110, h: 40, caption: 'Botão', hotlink: true },
  switch: { w: 40, h: 24, swal: 'hr', p1: '0', p2: '1', hotlink: true },
  led: { size: 16, ledcor: 'vd', ledoff: '#808080' },
  progressbar: { w: 200, h: 18, min: 0, max: 100, hotlink: true, rmode: 'color_range', pfg: '', pbk: '' },
  graphicbox: { w: 260, h: 160, min: 0, max: 60000, ordinate: 'Valor', abscissa: 'Tempo *100 ms', ch0color: '#00a000', ch0pen: 2, color_bk: '#ffffff', hotlink: true },
  imagebox: { w: 100, h: 100 }, groupbox: { w: 220, h: 140, caption: 'Grupo' }, scrollarea: { w: 260, h: 160 },
  text: { text: 'Texto' }, box: { w: 120, h: 4, color: '#808080' },
  line: { penwidth: 2, color: '#000000' }, ellipse: { w: 80, h: 50, penwidth: 1, color: '#000000' },
  arc: { radius: 40, theta: 0, mu: 180, penwidth: 2, color: '#000000', atype: '' },
  img: { file: '', w: 100, h: 80 }
};

function novoEl(t, v) {
  const e = { id: novoId('e'), t, v: Object.assign({ sim: 50 }, JSON.parse(JSON.stringify(DEFV[t] || {})), v || {}), xa: '', xp: [], sub: [] };
  if (CONTROLES.includes(t) || t === 'led') if (!e.v.name) e.v.name = nomeLivre(t);
  return e;
}
function nomeLivre(t) {
  const pre = { edit: 'edit', readonly: 'ro', combobox: 'cb', itemlist: 'il', listbox: 'lb', checkbox: 'chk', radiobutton: 'rb', pushbutton: 'btn', groupbox: 'grp', scrollarea: 'scr', switch: 'sw', led: 'led', progressbar: 'bar', graphicbox: 'gr', imagebox: 'imgbox' }[t] || 'c';
  const usados = new Set(); (P ? P.telas : []).forEach(tl => tl.els.forEach(e => e.v && e.v.name && usados.add(e.v.name)));
  let i = 1; while (usados.has(pre + i)) i++;
  return pre + i;
}

// ---------------- geometria ----------------
function bbox(e) {
  const b = bboxLocal(e), c = e.v && e.v.parent ? contDe(e) : null;
  if (c) { const [ox, oy] = origemCont(c); b.x += ox; b.y += oy; }
  return b;
}
function bboxLocal(e) {
  const v = e.v;
  switch (e.t) {
    case 'line': { const x = Math.min(v.x1, v.x2), y = Math.min(v.y1, v.y2); return { x, y, w: Math.max(2, Math.abs(v.x2 - v.x1)), h: Math.max(2, Math.abs(v.y2 - v.y1)) }; }
    case 'arc': { const r = +v.radius || 10; return { x: v.ccx - r, y: v.ccy - r, w: 2 * r, h: 2 * r }; }
    case 'led': return { x: v.x, y: v.y, w: +v.size || 16, h: +v.size || 16 };
    case 'text': { const px = fontPx(v), linhas = String(v.text || ' ').split('\n'); return { x: v.x, y: v.y, w: Math.max(8, Math.max(...linhas.map(l => l.length)) * px * 0.56 + 4), h: linhas.length * px * 1.15 + 2 }; }
    default: {
      const d = tamPadrao(e);
      return { x: v.x, y: v.y, w: +v.w || d.w, h: +v.h || d.h };
    }
  }
}
function tamPadrao(e) {
  const v = e.v, t = e.t;
  if (t === 'progressbar') {
    if (/arc|instrument/.test(v.barstyle || '')) return { w: 120, h: 120 };
    return v.vert ? { w: 20, h: 100 } : { w: 200, h: 18 };
  }
  if (t === 'listbox') return { w: 200, h: 100 };
  if (t === 'groupbox') return { w: 220, h: 140 };
  if (t === 'scrollarea') return { w: 260, h: 160 };
  if (t === 'pushbutton') return { w: 110, h: 40 };
  if (t === 'graphicbox') return { w: 260, h: 160 };
  if (t === 'imagebox' || t === 'img') return { w: 100, h: 80 };
  if (t === 'switch') return { w: 40, h: 24 };
  if (t === 'ellipse') return { w: 80, h: 50 };
  const px = fontPx(v);
  return { w: 90, h: Math.max(18, Math.round(px * 1.5)) };
}
function fontPx(v) { if (num(v.fontpixelsize)) return +v.fontpixelsize; if (num(v.font)) return [10, 12, 14, 16, 18, 20][+v.font] || 12; return 12; }
function mover(e, dx, dy) {
  const v = e.v;
  if (e.t === 'line') { v.x1 += dx; v.x2 += dx; v.y1 += dy; v.y2 += dy; }
  else if (e.t === 'arc') { v.ccx += dx; v.ccy += dy; }
  else { v.x += dx; v.y += dy; }
}
function posDe(e) { const b = bbox(e); return [Math.round(b.x), Math.round(b.y)]; }
function redimensionavel(e) { return !['text', 'line', 'arc', 'led', 'raw'].includes(e.t); }

// cor da categoria do endereço (borda à esquerda do controle)
function catDe(ref) {
  ref = String(ref || '');
  if (!ref) return null;
  if (/^nck\/channel\/parameter\/r\[/i.test(ref)) return ['R', '#2b6cb0', 'Parâmetro R'];
  if (/^nck\//i.test(ref)) return ['NCK', '#2c7a7b', 'Variável NC'];
  if (/^\$M/i.test(ref)) return ['MD', '#b7791f', 'Dado de máquina'];
  if (/^\$S/i.test(ref)) return ['SD', '#c05621', 'Dado de ajuste'];
  if (/^gud\//i.test(ref)) return ['GUD', '#6b46c1', 'GUD'];
  if (/^plc\//i.test(ref)) return ['PLC', '#2f855a', 'PLC'];
  if (/^drive\//i.test(ref)) return ['DRV', '#975a16', 'Acionamento'];
  return ['VAR', '#4a5568', 'Variável local'];
}
const tela = () => P.telas.find(t => t.id === telaId) || P.telas[0];
const elSel = () => tela().els.find(e => e.id === selId) || null;
