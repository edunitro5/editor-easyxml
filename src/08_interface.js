
// =====================================================================
//  INTERFACE DE PROGRAMA: menus, barra de ferramentas, caixa de
//  ferramentas, explorador, barra de status, diálogos próprios
// =====================================================================
const sv = (d, extra) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}>${d}</svg>`;
const ICO = {
  novo: sv('<path d="M4 1.5h5l3.5 3.5v9.5h-8.5z"/><path d="M9 1.5V5h3.5"/>'),
  abrir: sv('<path d="M1.5 4V13.5h11l2-6.5H4.5l-2 6.5"/><path d="M1.5 4V2.5h4l1.5 1.5h5v3"/>'),
  salvar: sv('<path d="M2 2h9.5l2.5 2.5V14H2z"/><path d="M5 2v4h5V2M4.5 14V9.5h7V14"/>'),
  exportar: sv('<path d="M8 2v8M4.5 6.5 8 10l3.5-3.5"/><path d="M2.5 11v3h11v-3"/>'),
  com: sv('<rect x="1.5" y="2.5" width="13" height="10" rx="1"/><path d="M4 6h5M4 9h5"/><circle cx="11.5" cy="6" r=".9" fill="currentColor"/><circle cx="11.5" cy="9" r=".9" fill="currentColor"/>'),
  desfazer: sv('<path d="M4 6.5h6a3.5 3.5 0 0 1 0 7H6"/><path d="M6.5 4 4 6.5 6.5 9"/>'),
  refazer: sv('<path d="M12 6.5H6a3.5 3.5 0 0 0 0 7h4"/><path d="M9.5 4 12 6.5 9.5 9"/>'),
  duplicar: sv('<rect x="5" y="5" width="9" height="9" rx="1"/><path d="M11 5V2.5a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1h2"/>'),
  excluir: sv('<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 10h6.6L12 4"/><path d="M6.5 6.5v5M9.5 6.5v5"/>'),
  frente: sv('<rect x="5" y="5" width="9" height="9" fill="currentColor" stroke="none" opacity=".85"/><rect x="2" y="2" width="9" height="9"/>'),
  tras: sv('<rect x="2" y="2" width="9" height="9" fill="currentColor" stroke="none" opacity=".85"/><rect x="5" y="5" width="9" height="9" fill="#fff"/>'),
  grade: sv('<path d="M1.5 5.5h13M1.5 10.5h13M5.5 1.5v13M10.5 1.5v13"/><rect x="1.5" y="1.5" width="13" height="13"/>'),
  tela: sv('<rect x="1.5" y="2.5" width="13" height="9" rx="1"/><path d="M5.5 14h5M8 11.5V14"/>'),
  menu: sv('<rect x="1.5" y="9.5" width="3.5" height="4"/><rect x="6.25" y="9.5" width="3.5" height="4"/><rect x="11" y="9.5" width="3.5" height="4"/><path d="M1.5 6.5h13"/>'),
  ajuda: sv('<circle cx="8" cy="8" r="6.5"/><path d="M6.2 6.2a1.9 1.9 0 1 1 2.6 1.8c-.6.3-.8.7-.8 1.3v.4"/><circle cx="8" cy="11.8" r=".5" fill="currentColor"/>'),
  imagens: sv('<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><circle cx="5.5" cy="6" r="1.3"/><path d="m1.5 12 4-4 3 3 2-2 4 4"/>'),
  edit: sv('<rect x="1.5" y="4" width="13" height="8" rx="1"/><path d="M5 6v4M4 6h2M4 10h2"/>'),
  readonly: sv('<rect x="1.5" y="4" width="13" height="8" rx="1" fill="#e9edf1"/><path d="M8 8h4.5"/>'),
  combobox: sv('<rect x="1.5" y="4" width="13" height="8" rx="1"/><path d="M10.5 4v8M11.6 7.2l1 1.2 1-1.2"/>'),
  itemlist: sv('<rect x="1.5" y="4" width="13" height="8" rx="1"/><path d="M12 6.3 13 7.3 12 8.3M4 6.3 3 7.3l1 1"/>'),
  listbox: sv('<rect x="1.5" y="1.5" width="13" height="13" rx="1"/><path d="M4 5h8M4 8h8M4 11h6"/>'),
  checkbox: sv('<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="m4.8 8.2 2.2 2.2 4.3-4.6"/>'),
  radiobutton: sv('<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2.5" fill="currentColor"/>'),
  pushbutton: sv('<rect x="1.5" y="4" width="13" height="8" rx="2"/><path d="M5 8h6"/>'),
  switch: sv('<rect x="1.5" y="4.5" width="13" height="7" rx="3.5"/><circle cx="11" cy="8" r="2" fill="currentColor"/>'),
  led: sv('<circle cx="8" cy="8" r="4.5" fill="currentColor" opacity=".9"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1"/>'),
  progressbar: sv('<rect x="1.5" y="5.5" width="13" height="5"/><rect x="1.5" y="5.5" width="8" height="5" fill="currentColor" stroke="none"/>'),
  graphicbox: sv('<path d="M2 2v12h12"/><path d="m3.5 11 3-4 2.5 2 4.5-6"/>'),
  imagebox: sv('<rect x="1.5" y="2.5" width="13" height="11" rx="1" stroke-dasharray="2 1.5"/><circle cx="5.5" cy="6" r="1.2"/><path d="m3 12 3.5-3.5 2.5 2.5 1.5-1.5 3 3"/>'),
  text: sv('<path d="M3 3.5h10M8 3.5V13M6 13h4"/>'),
  box: sv('<rect x="2" y="4" width="12" height="8" fill="currentColor" stroke="none" opacity=".75"/>'),
  line: sv('<path d="m2.5 13.5 11-11"/>'),
  ellipse: sv('<ellipse cx="8" cy="8" rx="6.5" ry="4.5"/>'),
  arc: sv('<path d="M2.5 12A6 6 0 0 1 13.5 12"/>'),
  img: sv('<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><circle cx="5.5" cy="6" r="1.3"/><path d="m1.5 12 4-4 3 3 2-2 4 4"/>'),
  raw: sv('<path d="M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4M9 3 7 13"/>'),
  groupbox: sv('<path d="M5 3H1.5v11h13V3H11"/><path d="M6 3h4" stroke-width="2"/><path d="M4 7h8M4 10h5"/>'),
  scrollarea: sv('<rect x="1.5" y="1.5" width="13" height="13" rx="1" stroke-dasharray="2 1.5"/><path d="M11.5 1.5v13"/><path d="M11.5 4h3v4h-3z" fill="currentColor"/>'),
  pasta: sv('<path d="M1.5 3.5h4.5l1.5 1.5h7v8.5h-13z"/>'),
  verificar: sv('<path d="m3 8.5 3 3 7-7"/><path d="M1.5 14.5h13" opacity=".5"/>'),
  seta: sv('<path d="m6 4 4 4-4 4"/>'),
  ok: sv('<path d="m3 8.5 3 3 7-7"/>')
};

// ---------------- diálogos próprios (no lugar de alert/confirm/prompt) ----------------
let dlgFila = Promise.resolve();
function dlgAbrir(titulo, corpo, botoes, foco) {
  return new Promise(res => {
    $('modal').innerHTML = `<div class="mt">${esc(titulo)}</div><div class="mb">${corpo}</div><div class="mf">${botoes.map((b, i) => `<button data-i="${i}" class="${b.cls || ''}">${esc(b.t)}</button>`).join('')}</div>`;
    $('mask').classList.add('on');
    const fim = v => { $('mask').classList.remove('on'); document.removeEventListener('keydown', tecla, true); res(v); };
    const tecla = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fim(botoes.find(b => b.esc) ? botoes.find(b => b.esc).v : null); }
      if (ev.key === 'Enter' && ev.target.tagName !== 'TEXTAREA') { ev.preventDefault(); ev.stopPropagation(); const d = botoes.find(b => b.def) || botoes[0]; fim(typeof d.v === 'function' ? d.v() : d.v); }
    };
    document.addEventListener('keydown', tecla, true);
    $('modal').querySelectorAll('.mf button').forEach(b => b.onclick = () => { const x = botoes[+b.dataset.i]; fim(typeof x.v === 'function' ? x.v() : x.v); });
    setTimeout(() => { const f = foco && $(foco) || $('modal').querySelector('.mf button.pri') || $('modal').querySelector('.mf button'); if (f) { f.focus(); if (f.select) f.select(); } }, 20);
  });
}
function dlgAlert(msg, titulo) {
  dlgFila = dlgFila.then(() => dlgAbrir(titulo || 'Editor Easy XML', `<div class="msg">${esc(msg)}</div>`, [{ t: 'OK', v: true, cls: 'pri', def: 1, esc: 1 }]));
  return dlgFila;
}
window.alert = m => { dlgAlert(String(m)); };
const dlgConfirm = (msg, sim, nao, titulo) => dlgAbrir(titulo || 'Confirmar', `<div class="msg">${esc(msg)}</div>`, [{ t: sim || 'OK', v: true, cls: 'pri', def: 1 }, { t: nao || 'Cancelar', v: false, esc: 1 }]);
const dlgEscolha = (msg, ops, titulo) => dlgAbrir(titulo || 'Escolher', `<div class="msg">${esc(msg)}</div>`, [...ops.map((o, i) => ({ t: o[1], v: o[0], cls: i ? '' : 'pri', def: !i })), { t: 'Cancelar', v: null, esc: 1 }]);
const dlgPrompt = (msg, def, titulo, extra) => dlgAbrir(titulo || 'Editor Easy XML', `<label style="margin-top:0">${esc(msg)}</label><input id="dlgIn" value="${esc(def ?? '')}">${extra || ''}`, [{ t: 'OK', v: () => $('dlgIn').value, cls: 'pri', def: 1 }, { t: 'Cancelar', v: null, esc: 1 }], 'dlgIn');
// diálogos de formulário (softkeys) continuam usando modal()/fecharModal()
function modal(html, titulo) {
  const h = String(html), m = /^\s*<h3>([\s\S]*?)<\/h3>/.exec(h);
  $('modal').innerHTML = `<div class="mt">${m ? m[1] : esc(titulo || 'Editor Easy XML')}</div><div class="mb">${m ? h.slice(m[0].length) : h}</div>`;
  $('mask').classList.add('on');
}

// ---------------- arquivos: janelas Salvar / Abrir do Windows quando disponíveis ----------------
let projHandle = null, projNome = '', sujo = false;
const TIPOS_ARQ = {
  xml: { description: 'Easy XML', accept: { 'application/xml': ['.xml'] } },
  zip: { description: 'Pacote ZIP', accept: { 'application/zip': ['.zip'] } },
  json: { description: 'Projeto do editor', accept: { 'application/json': ['.json'] } },
  com: { description: 'Tela .COM', accept: { 'application/octet-stream': ['.com'] } }
};
async function salvarComo(nome, blob, handle) {
  const ext = (/\.([a-z0-9]+)$/i.exec(nome) || [])[1] || '';
  if (handle || (window.showSaveFilePicker && P.salvarModo !== 'downloads')) {
    try {
      const h = handle || await window.showSaveFilePicker({ suggestedName: nome, types: TIPOS_ARQ[ext.toLowerCase()] ? [TIPOS_ARQ[ext.toLowerCase()]] : undefined });
      const w = await h.createWritable(); await w.write(blob); await w.close();
      return h;
    } catch (e) { if (e && e.name === 'AbortError') return null; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
function baixar(nome, blob) { return salvarComo(nome, blob); }
async function salvarProjeto(como) {
  const blob = new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' });
  const h = await salvarComo(projNome || 'projeto_easyxml.json', blob, como ? null : projHandle);
  if (!h) return;
  if (h !== true) { projHandle = h; projNome = h.name; }
  sujo = false; atualizarTitulo(); $('stSalvo').textContent = 'Projeto salvo ' + new Date().toLocaleTimeString().slice(0, 5);
  toast('Projeto salvo.');
}
async function abrirPicker(tipo, varios) {
  // A janela "Abrir" moderna do Edge/Chrome bloqueia a raiz dos drives (C:\, pendrive E:\),
  // a pasta do usuário e pastas do sistema. O seletor clássico não tem essa restrição: usa sempre ele.
  return null;
  if (!window.showOpenFilePicker) return null;
  try { return await window.showOpenFilePicker({ multiple: !!varios, types: [TIPOS_ARQ[tipo]] }); }
  catch (e) { return e && e.name === 'AbortError' ? [] : null; }
}
async function abrirXmlDlg() {
  const hs = await abrirPicker('xml', true);
  if (hs === null) { $('fXml').click(); return; }
  if (!hs.length) return;
  const l = [];
  for (const h of hs) { const f = await h.getFile(); l.push([f.name, await textoDe(f)]); }
  importarArquivos(l);
}
async function abrirProjetoDlg() {
  const hs = await abrirPicker('json');
  if (hs === null) { $('fJson').click(); return; }
  if (!hs.length) return;
  const f = await hs[0].getFile();
  if (abrirProjetoTexto(await f.text())) { projHandle = hs[0]; projNome = f.name; sujo = false; atualizarTitulo(); }
}
async function abrirComDlg() {
  const hs = await abrirPicker('com');
  if (hs === null) { $('fCom').click(); return; }
  if (!hs.length) return;
  const f = await hs[0].getFile(), b = new Uint8Array(await f.arrayBuffer()); let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  importarCOM(s, f.name); aba('com');
}
async function textoDe(f) {
  const b = new Uint8Array(await f.arrayBuffer());
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('latin1').decode(b); }
}
async function novoProjeto() {
  if (!await dlgConfirm('Começar um projeto novo?\n\nO projeto atual será substituído (salve antes com Arquivo → Salvar projeto, se precisar).', 'Novo projeto', 'Cancelar', 'Novo projeto')) return;
  P = projetoNovo(); telaId = P.telas[0].id; selId = null; projHandle = null; projNome = ''; sujo = false;
  tudo(); gravarHist(); atualizarTitulo();
}
function atualizarTitulo() { document.title = (sujo ? '● ' : '') + (projNome ? projNome.replace(/\.json$/i, '') + ' — ' : '') + 'Editor Easy XML'; }

// ---------------- menus ----------------
const pode = () => !!elSel();
function MENUS() {
  const t = tela();
  return {
    Arquivo: [
      ['Novo projeto', novoProjeto, '', 'novo'],
      ['Abrir / importar xmldial.xml…', abrirXmlDlg, 'Ctrl+O', 'abrir'],
      ['Abrir projeto (.json)…', abrirProjetoDlg, '', 'abrir'],
      ['Abrir tela .COM…', abrirComDlg, '', 'com'], '-',
      ['Salvar projeto', () => salvarProjeto(), 'Ctrl+S', 'salvar'],
      ['Salvar projeto como…', () => salvarProjeto(true), 'Ctrl+Shift+S'], '-',
      ['Exportar Easy XML…', exportarXML, 'Ctrl+E', 'exportar'],
      ['Exportar .COM da tela ativa…', exportarCOM, '', 'com'],
      ['Exportar só as imagens…', baixarSoImagens, '', 'imagens', !Object.keys(P.imgs || {}).length]
    ],
    Editar: [
      ['Desfazer', () => desfazer(-1), 'Ctrl+Z', 'desfazer', hist.pos <= 0],
      ['Refazer', () => desfazer(1), 'Ctrl+Y', 'refazer', hist.pos >= hist.pilha.length - 1], '-',
      ['Duplicar', duplicarEl, 'Ctrl+D', 'duplicar', !pode()],
      ['Excluir', excluirEl, 'Del', 'excluir', !pode()], '-',
      ['Trazer para a frente', () => ordem('topo'), '', 'frente', !pode()],
      ['Enviar para trás', () => ordem('fundo'), '', 'tras', !pode()], '-',
      ['Copiar XML gerado', copiarXML, ''],
      ['Editar o XML (script)…', () => editarXML(true), '', 'raw'], '-',
      ['Verificar sintaxe', verificarSintaxe, 'Ctrl+Shift+R', 'verificar']
    ],
    Inserir: (() => {
      const g = {}, L = [];
      Object.entries(TIPOS).forEach(([k, d]) => { if (k !== 'raw') (g[d.grp] = g[d.grp] || []).push(k); });
      Object.entries(g).forEach(([n, ks]) => { L.push('#' + n); ks.forEach(k => L.push([TIPOS[k].n, () => inserir(k), '', k, t.soMenu])); });
      L.push('#Script', ['Bloco XML livre…', inserirRaw, '', 'raw', t.soMenu]);
      return L;
    })(),
    Tela: [
      ['Nova tela', novaTela, '', 'tela'],
      ['Excluir tela atual', excluirTela, '', 'excluir', P.telas.length <= 1], '-',
      ['Mover aba para a esquerda', () => moverTela(-1), '', '', P.telas.indexOf(t) <= 0],
      ['Mover aba para a direita', () => moverTela(1), '', '', P.telas.indexOf(t) >= P.telas.length - 1], '-',
      ...Object.keys(ESP).map(k => [(t.esp[k] ? '✔ ' : '') + ESP[k] + '…', () => editarEsp(k), '', 'menu']), '-',
      ['Propriedades da tela e do menu', () => aba('tela'), '']
    ],
    Exibir: [
      [(P.grade !== false ? '✔ ' : '') + 'Grade', () => { P.grade = P.grade === false; desenharTela(); salvarLocal(); montarToolbar(); }, '', 'grade'],
      '#Encaixe ao mover',
      ...[1, 2, 5, 10].map(n => [((P.snap || 1) === n ? '● ' : '') + n + ' px', () => { P.snap = n; salvarLocal(); montarToolbar(); }, '']), '-',
      ['Painel de validação', () => { $('bottom').classList.remove('min'); abaBaixo('av'); }, ''],
      ['XML gerado', () => { $('bottom').classList.remove('min'); abaBaixo('xml'); }, ''],
      [($('bottom').classList.contains('min') ? '' : '✔ ') + 'Painel inferior', () => $('bottom').classList.toggle('min'), '']
    ],
    Ajuda: [
      ['Atalhos do teclado', ajudaAtalhos, 'F1', 'ajuda'],
      ['Sobre o Editor Easy XML', sobre, '']
    ]
  };
}
let menuAberto = null;
function montarMenubar() {
  $('menubar').innerHTML = Object.keys(MENUS()).map(n => `<div class="mi" data-m="${n}">${n}</div>`).join('') + `<span class="brand">${ICO.tela} Easy XML · SINUMERIK</span>`;
  $('menubar').querySelectorAll('.mi').forEach(mi => {
    mi.addEventListener('mousedown', ev => { ev.preventDefault(); menuAberto === mi.dataset.m ? fecharMenu() : abrirMenu(mi.dataset.m, mi); });
    mi.addEventListener('mouseenter', () => { if (menuAberto && menuAberto !== mi.dataset.m) abrirMenu(mi.dataset.m, mi); });
  });
}
function popMenu(itens, x, y) {
  const pop = $('menuPop');
  pop.innerHTML = itens.map((it, i) => {
    if (it === '-') return '<div class="sep"></div>';
    if (typeof it === 'string' && it[0] === '#') return `<div class="hd">${esc(it.slice(1))}</div>`;
    return `<div class="it${it[4] ? ' dis' : ''}" data-i="${i}"><span class="ic">${ICO[it[3]] || ''}</span>${esc(it[0])}<span class="k">${esc(it[2] || '')}</span></div>`;
  }).join('');
  pop.classList.add('on');
  const r = pop.getBoundingClientRect();
  pop.style.left = Math.min(x, innerWidth - r.width - 4) + 'px';
  pop.style.top = Math.min(y, innerHeight - r.height - 4) + 'px';
  pop.querySelectorAll('.it').forEach(d => d.addEventListener('mouseup', () => {
    const it = itens[+d.dataset.i]; if (it[4]) return;
    fecharMenu(); setTimeout(() => it[1](), 0);
  }));
}
function abrirMenu(nome, mi) {
  document.querySelectorAll('.menubar .mi').forEach(x => x.classList.toggle('open', x === mi));
  menuAberto = nome;
  const r = mi.getBoundingClientRect();
  popMenu(MENUS()[nome], r.left, r.bottom);
}
function fecharMenu() { menuAberto = null; $('menuPop').classList.remove('on'); document.querySelectorAll('.menubar .mi').forEach(x => x.classList.remove('open')); }
document.addEventListener('mousedown', ev => { if (!ev.target.closest('#menuPop') && !ev.target.closest('.menubar')) fecharMenu(); });
window.addEventListener('blur', fecharMenu);

// menu de contexto (botão direito)
document.addEventListener('contextmenu', ev => {
  if (/INPUT|TEXTAREA/.test(ev.target.tagName)) return;
  ev.preventDefault();
  const d = ev.target.closest('.el'), nd = ev.target.closest('.tree .nd');
  if (d) {
    selecionar(d.dataset.id);
    popMenu([['Propriedades', () => aba('el'), '', 'edit'], '-', ['Duplicar', duplicarEl, 'Ctrl+D', 'duplicar'], ['Excluir', excluirEl, 'Del', 'excluir'], '-',
      ['Trazer para a frente', () => ordem('topo'), '', 'frente'], ['Enviar para trás', () => ordem('fundo'), '', 'tras']], ev.clientX, ev.clientY);
  } else if (nd && nd.dataset.t) {
    if (nd.dataset.t !== telaId) abrirTela(nd.dataset.t);
    if (nd.dataset.e) { selecionar(nd.dataset.e); popMenu([['Duplicar', duplicarEl, 'Ctrl+D', 'duplicar'], ['Excluir', excluirEl, 'Del', 'excluir']], ev.clientX, ev.clientY); }
    else popMenu([['Propriedades da tela', () => aba('tela'), '', 'tela'], ['Nova tela', novaTela, '', 'novo'], '-', ['Excluir tela', excluirTela, '', 'excluir', P.telas.length <= 1]], ev.clientX, ev.clientY);
  } else if (ev.target.closest('#screen')) {
    popMenu(MENUS().Inserir, ev.clientX, ev.clientY);
  }
});

// ---------------- barra de ferramentas ----------------
function montarToolbar() {
  const B = (ic, tit, fn, dis, lbl) => `<button class="tb${lbl ? ' lbl' : ''}" title="${esc(tit)}" onclick="${fn}" ${dis ? 'disabled' : ''}>${ICO[ic]}${lbl ? `<span>${esc(lbl)}</span>` : ''}</button>`;
  const s = !elSel();
  $('toolbar').innerHTML =
    B('novo', 'Novo projeto', 'novoProjeto()') + B('abrir', 'Abrir arquivos Easy XML (Ctrl+O)', 'abrirXmlDlg()') + B('salvar', 'Salvar projeto (Ctrl+S)', 'salvarProjeto()') +
    '<span class="tsep"></span>' + B('exportar', 'Exportar Easy XML (Ctrl+E)', 'exportarXML()', false, 'Exportar') +
    '<span class="tsep"></span>' + B('desfazer', 'Desfazer (Ctrl+Z)', 'desfazer(-1)', hist.pos <= 0) + B('refazer', 'Refazer (Ctrl+Y)', 'desfazer(1)', hist.pos >= hist.pilha.length - 1) +
    '<span class="tsep"></span>' + B('duplicar', 'Duplicar (Ctrl+D)', 'duplicarEl()', s) + B('excluir', 'Excluir (Del)', 'excluirEl()', s) + B('frente', 'Trazer para a frente', "ordem('topo')", s) + B('tras', 'Enviar para trás', "ordem('fundo')", s) +
    '<span class="tsep"></span>' + B('tela', 'Nova tela', 'novaTela()', false, 'Nova tela') +
    `<span class="tsep"></span><span class="grp">${B('grade', 'Mostrar grade', "P.grade=P.grade===false;desenharTela();salvarLocal();montarToolbar()")}Encaixe
      <select id="snapSel" onchange="P.snap=+this.value; salvarLocal()">${[1, 2, 5, 10].map(n => `<option value="${n}" ${(P.snap || 1) === n ? 'selected' : ''}>${n} px</option>`).join('')}</select></span>
     <span class="grp" style="margin-left:auto">Comando
      <select id="alvo" onchange="P.alvo=this.value; mudou(); atualizarStatus()"><option value="808D">SINUMERIK 808D</option><option value="828D">SINUMERIK 828D</option><option value="ONE">SINUMERIK ONE</option></select></span>`;
  $('alvo').value = P.alvo;
  const g = $('toolbar').querySelector('[title="Mostrar grade"]'); if (g && P.grade !== false) { g.style.background = '#fff'; g.style.borderColor = 'var(--bd)'; }
}

// ---------------- caixa de ferramentas ----------------
function montarPaleta() {
  const g = {};
  Object.entries(TIPOS).forEach(([k, d]) => { if (k !== 'raw') (g[d.grp] = g[d.grp] || []).push(k); });
  let h = Object.entries(g).map(([n, ks]) => `<div class="cat">${n}</div>` + ks.map(k => `<div class="tool" onclick="inserir('${k}')" title="Inserir ${esc(TIPOS[k].n)} (${esc(TIPOS[k].cms || '')} no Create MyScreens)${TIPOS[k].m ? ' — descrito no manual 828D/ONE' : ''}"><span class="ic">${ICO[k]}</span>${esc(TIPOS[k].n)}<small>${esc(TIPOS[k].cms || '')}</small></div>`).join('')).join('');
  h += `<div class="cat">Script</div><div class="tool" onclick="inserirRaw()" title="Bloco XML livre em init ou paint"><span class="ic">${ICO.raw}</span>XML livre</div>`;
  $('palette').innerHTML = h;
}

// ---------------- barra de status ----------------
function atualizarStatus() {
  const e = elSel();
  if (e) { const b = bbox(e); $('stSel').textContent = `${e.v.name || TIPOS[e.t].n} (${TIPOS[e.t].n}) · X ${Math.round(b.x)} Y ${Math.round(b.y)} · ${Math.round(b.w)}×${Math.round(b.h)}`; }
  else $('stSel').textContent = 'Nada selecionado';
  $('stTelas').textContent = `${P.telas.length} tela(s) · ${tela().els.length} elemento(s)`;
  $('stAlvo').textContent = 'SINUMERIK ' + P.alvo;
}
$('screen').addEventListener('mousemove', ev => {
  const r = $('screen').getBoundingClientRect();
  $('stPos').textContent = `X: ${Math.round(ev.clientX - r.left - 2)}  Y: ${Math.round(ev.clientY - r.top - 2)}`;
});
$('screen').addEventListener('mouseleave', () => { $('stPos').textContent = 'X: — Y: —'; });

function abaBaixo(n) {
  document.querySelectorAll('.btabs .bt').forEach(b => b.classList.toggle('on', b.dataset.b === n));
  document.querySelectorAll('.bottom .bbody').forEach(b => b.classList.toggle('on', b.dataset.b === n));
  $('xmlBtns').style.display = n === 'xml' ? 'flex' : 'none';
  $('bottom').classList.remove('min');
}

function ajudaAtalhos() {
  dlgAbrir('Atalhos do teclado', `<table style="border-collapse:collapse;width:100%">${[
    ['Ctrl+O', 'Abrir arquivos Easy XML'], ['Ctrl+S', 'Salvar projeto'], ['Ctrl+Shift+S', 'Salvar projeto como'], ['Ctrl+E', 'Exportar Easy XML'],
    ['Ctrl+Z / Ctrl+Y', 'Desfazer / refazer'], ['Ctrl+D', 'Duplicar elemento'], ['Del', 'Excluir elemento'], ['Setas', 'Mover 1 px (Shift = 10 px)'],
    ['Ctrl+Shift+R', 'Verificar sintaxe (como no Create MyScreens)'], ['Esc', 'Tirar a seleção / fechar janela'], ['Botão direito', 'Menu do elemento, da tela ou de inserir']
  ].map(([k, d]) => `<tr><td style="padding:3px 12px 3px 0;white-space:nowrap"><code>${k}</code></td><td>${d}</td></tr>`).join('')}</table>`, [{ t: 'Fechar', v: 1, cls: 'pri', def: 1, esc: 1 }]);
}
function sobre() {
  dlgAbrir('Sobre', `<div style="display:flex;gap:12px;align-items:center"><img src="${$('favicon').href}" width="80" height="80"><div><b style="font-size:14px">Editor Easy XML v7</b><br>Telas Easy XML para SINUMERIK 808D / 828D / ONE e telas .COM do HMI Advanced.<br><span class="dica">Baseado no Programming Manual Easy XML 04/2026 (828D e ONE) e nos exemplos Siemens.</span><br><span style="font-size:11px">Desenvolvido por <b>EH Tech Automation Works</b></span></div></div>`, [{ t: 'OK', v: 1, cls: 'pri', def: 1, esc: 1 }]);
}

// atalhos de programa
document.addEventListener('keydown', ev => {
  if ($('mask').classList.contains('on')) return;
  const c = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (c && k === 's') { ev.preventDefault(); salvarProjeto(ev.shiftKey); return; }
  if (c && k === 'o') { ev.preventDefault(); abrirXmlDlg(); return; }
  if (c && k === 'e') { ev.preventDefault(); exportarXML(); return; }
  if (c && ev.shiftKey && k === 'r') { ev.preventDefault(); verificarSintaxe(); return; }
  if (ev.key === 'F1') { ev.preventDefault(); ajudaAtalhos(); return; }
  if (ev.key === 'Escape') { fecharMenu(); if (!/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) && selId) selecionar(null); }
});
window.addEventListener('beforeunload', ev => { salvarLocal(); });
