
// =====================================================================
//  ALINHAMENTO COM O "CREATE MYSCREENS" (Siemens, dentro do Access
//  MyMachine /P2P): contêineres, árvore menu/form, estrutura de pastas
//  do pacote, verificação de sintaxe e edição direta do XML
// =====================================================================
const CONT = ['groupbox', 'scrollarea'];
const GB_TITULO = 18;       // groupbox: coordenadas dos filhos contam abaixo da linha de título (manual 4.2.7.7)
function telaDe(e) { return P.telas.find(t => t.els.includes(e)) || tela(); }
function contDe(e) {
  const p = e.v && e.v.parent; if (!p) return null;
  const c = telaDe(e).els.find(x => CONT.includes(x.t) && x.v.name === p && x !== e);
  return c || null;
}
function origemCont(c) { const b = bbox(c); return [b.x, b.y + (c.t === 'groupbox' ? GB_TITULO : 0)]; }
function descendentes(c) {
  const t = telaDe(c), r = [];
  const vis = nm => t.els.forEach(x => { if (x.v.parent === nm && !r.includes(x)) { r.push(x); if (CONT.includes(x.t)) vis(x.v.name); } });
  vis(c.v.name); return r;
}
// troca de contêiner mantendo a posição na tela
function mudarPai(e, novo) {
  const b = bbox(e); e.v.parent = novo || '';
  const c = contDe(e);
  const [ox, oy] = c ? origemCont(c) : [0, 0];
  e.v.x = Math.round(b.x - ox); e.v.y = Math.round(b.y - oy);
}

// ---------- verificação de sintaxe (Ctrl+Shift+R, como no Create MyScreens) ----------
function xmlErro(txt) {
  if (!String(txt || '').trim()) return null;
  const d = new DOMParser().parseFromString('<r>' + sanear(String(txt)) + '</r>', 'application/xml');
  const er = d.getElementsByTagName('parsererror')[0];
  return er ? er.textContent.trim().split('\n').filter(Boolean).slice(0, 2).join(' ').replace(/\s+/g, ' ').slice(0, 160) : null;
}
function errosSintaxe() {
  const av = [], ck = (txt, onde, tn, id) => { const e = xmlErro(txt); if (e) av.push(['erro', tn, `XML inválido em ${onde}: ${e}`, id || null]); };
  P.pre.forEach(x => ck(x, 'Variáveis globais (Projeto)', ''));
  P.telas.forEach(t => {
    t.els.forEach(e => { if (e.t === 'raw') ck(e.v.xml, `bloco XML livre <${e.v.sec}>`, t.nome, e.id); });
    ck(t.lets.join('\n'), '<let> da tela', t.nome); ck(t.timer.join('\n'), '<timer>', t.nome); ck(t.menuRaw.join('\n'), 'script do menu', t.nome);
    Object.entries(t.ev).forEach(([k, x]) => ck(x, `<${k}>`, t.nome));
    Object.entries(t.sk).forEach(([p, s]) => ck((s.raw || []).join('\n'), `script da softkey ${p}`, t.nome));
    Object.entries(t.esp).forEach(([k, s]) => ck((s.raw || []).join('\n'), `script da softkey_${k}`, t.nome));
  });
  return av;
}
function verificarSintaxe() {
  validarMostrar(); abaBaixo('av');
  const av = validar(), ne = av.filter(a => a[0] === 'erro').length, na = av.filter(a => a[0] === 'aviso').length;
  toast(ne || na ? `Verificação: ${ne} erro(s), ${na} aviso(s).` : 'Verificação concluída: nenhum problema.', 3000);
}

// ---------- editar o XML direto ("View script" do Create MyScreens) ----------
let editandoXML = false;
function editarXML(on) {
  editandoXML = on;
  const ta = $('xmlPrev'); ta.readOnly = !on; ta.style.background = on ? '#fffef2' : '';
  $('btnXmlEd').style.display = on ? 'none' : ''; $('btnXmlOk').style.display = on ? '' : 'none'; $('btnXmlNo').style.display = on ? '' : 'none';
  if (on) { abaBaixo('xml'); ta.focus(); toast('Editando o XML. "Aplicar" recarrega o projeto a partir deste texto.', 3500); }
  else previaXML();
}
async function aplicarXML() {
  const txt = $('xmlPrev').value, er = xmlErro(txt.replace(/<\?xml[^?]*\?>/i, ''));
  if (er) { dlgAlert('O XML tem erro de sintaxe e não foi aplicado:\n\n' + er, 'Aplicar XML'); return; }
  const tid = telaId;
  editandoXML = false;
  const ok = await importarArquivos([['xmldial.xml', txt]], true);
  if (ok) { const t = P.telas.find(x => x.nome === (P.telas.find(y => y.id === tid) || {}).nome); editarXML(false); toast('XML aplicado ao projeto.'); }
  else editandoXML = true;
}

// ---------- estrutura de pastas do pacote ----------
const PASTAS_CMS = { xml: 'oem/sinumerik/hmi/appl/', ico: 'oem/sinumerik/hmi/ico/ico640/', cfg: 'oem/sinumerik/hmi/cfg/' };
const SLAMCONFIG = ['[CustomXML]', 'TextId=SL_AM_CUSTOM', 'SidescreenTextId=SL_SIDESCREEN_CUSTOM', 'TextFile=slam', 'TextContext=SlAmAreaMenu', 'SoftkeyPosition=12', 'Visible=true', ''].join('\r\n');
function trocarPastaImg(nova) {
  const velha = P.imgPasta ?? 'f:/appl/';
  P.imgPasta = nova;
  P.telas.forEach(t => t.els.forEach(e => (IMG_CAMPOS[e.t] || []).forEach(k => {
    const v = e.v[k]; if (v && P.imgs[baseImg(v)] && (v.toLowerCase() === (velha + baseImg(v)).toLowerCase() || !/[\\/]/.test(v))) e.v[k] = caminhoImg(baseImg(v));
  })));
}
async function mudarPacote(modo) {
  P.pacote = modo;
  if (modo === 'cms' && (P.imgPasta ?? 'f:/appl/') !== '' && await dlgConfirm('Na estrutura do Create MyScreens as imagens ficam em hmi/ico/ico640 e o XML usa só o nome do arquivo.\n\nTrocar o caminho das imagens no XML para "só o nome"?', 'Trocar', 'Manter', 'Estrutura de pastas')) trocarPastaImg('');
  if (modo === 'pasta' && (P.imgPasta ?? '') === '' && await dlgConfirm('Na pasta única as imagens ficam junto do xmldial.xml.\n\nUsar o caminho "f:/appl/" nas imagens (como nos exemplos do 808D)?', 'Usar f:/appl/', 'Manter', 'Estrutura de pastas')) trocarPastaImg('f:/appl/');
  mudou(); painelProj();
}
function montarPacote(arq, imgs) {
  const cms = P.pacote === 'cms', L = [];
  arq.forEach(f => L.push({ name: (cms ? PASTAS_CMS.xml : '') + f.name, bytes: paraBytes(f.text) }));
  imgs.forEach(f => L.push({ name: (cms ? PASTAS_CMS.ico : '') + f.name, bytes: f.bytes }));
  if (cms && P.slam) L.push({ name: PASTAS_CMS.cfg + 'slamconfig.ini', bytes: bytesLatin1(SLAMCONFIG) });
  L.push({ name: 'LEIA-ME.txt', bytes: bytesLatin1(leiaMe(arq.map(f => f.name))) });
  return L;
}
function leiaMe(xmls) {
  const im = Object.keys(P.imgs).sort(), cms = P.pacote === 'cms';
  const L = ['Pacote gerado pelo Editor Easy XML', ''];
  if (cms) L.push(
    'Estrutura de pastas igual à do Create MyScreens / Access MyMachine:',
    `  ${PASTAS_CMS.xml}   -> xmldial.xml${xmls.length > 1 ? ' e os includes' : ''}`,
    `  ${PASTAS_CMS.ico}  -> imagens (referenciadas só pelo nome)`,
    ...(P.slam ? [`  ${PASTAS_CMS.cfg}   -> slamconfig.ini (liga a área Easy XML, softkey 12)`,
      '     ATENÇÃO: se o comando já tiver um slamconfig.ini na pasta oem/.../cfg,',
      '     não substitua o arquivo: acrescente só o bloco [CustomXML].'] : []),
    '', 'Copie a pasta "oem" para o comando (ex.: com o Access MyMachine) mantendo as subpastas.',
    'No 828D / 840D sl / ONE a área Easy XML precisa da licença ativa.');
  else L.push('Copie TODOS os arquivos deste pacote para a mesma pasta do comando', `(a pasta usada nos caminhos do XML: ${P.imgPasta || P.pasta || 'f:\\appl\\'}).`);
  L.push('', 'Arquivos XML:', ...xmls.map(n => '  ' + n), '', 'Imagens:', ...(im.length ? im.map(n => `  ${n}  (${P.imgs[n].w}x${P.imgs[n].h})`) : ['  (nenhuma)']), '',
    'Os nomes ficam em minúsculas, como o manual Easy XML exige.',
    'O xmldial.xml também pode ser aberto no Create MyScreens: File > Import xmldial.xml as project.',
    'Depois da primeira cópia, reinicie o comando (HMI).', '');
  return L.join('\r\n');
}
function pacoteHTML() {
  return `<div class="full"><label>Ao salvar / exportar</label><select id="pSalvar">
      <option value="janela" ${P.salvarModo !== 'downloads' ? 'selected' : ''}>Perguntar onde salvar (janela do Windows)</option>
      <option value="downloads" ${P.salvarModo === 'downloads' ? 'selected' : ''}>Salvar direto na pasta Downloads</option></select>
      <div class="dica">A janela do Windows não deixa gravar na raiz de um drive (ex.: E:\\ do pendrive): use uma pasta dentro dele, ou a opção Downloads.</div></div>
    <div class="full"><label>Estrutura do pacote</label><select id="pPacote">
      <option value="pasta" ${P.pacote !== 'cms' ? 'selected' : ''}>Pasta única (como f:\\appl\\ dos exemplos 808D)</option>
      <option value="cms" ${P.pacote === 'cms' ? 'selected' : ''}>Igual ao Create MyScreens (oem/sinumerik/hmi/…)</option></select></div>
    ${P.pacote === 'cms' ? `<div class="full"><label class="chk"><input type="checkbox" id="pSlam" ${P.slam ? 'checked' : ''}> Incluir slamconfig.ini com o bloco [CustomXML] (828D / 840D sl / ONE)</label></div>` : ''}`;
}
function ligarPacote() {
  $('pSalvar').onchange = () => { P.salvarModo = $('pSalvar').value; salvarLocal(); };
  $('pPacote').onchange = () => mudarPacote($('pPacote').value);
  if ($('pSlam')) $('pSlam').onchange = () => { P.slam = $('pSlam').checked; salvarLocal(); };
}

// ---------- árvore no estilo do Create MyScreens: pastas "menu" e "form" ----------
let arvAberta = { menu: true, form: true };
function desenharArvore() {
  const a = $('arvore'); if (!a) return;
  const nome = projNome ? projNome.replace(/\.json$/i, '') : 'Projeto';
  let h = `<div class="nd"><span class="tw">▾</span><span class="ic">${ICO.abrir}</span><b>${esc(nome)}</b></div>`;
  h += `<div class="nd" data-pasta="menu" style="padding-left:14px"><span class="tw">${arvAberta.menu ? '▾' : '▸'}</span><span class="ic">${ICO.pasta}</span>menu</div>`;
  if (arvAberta.menu) P.telas.forEach((t, i) => {
    if (t.semMenu && i > 0) return;
    const nsk = Object.keys(t.sk).length + Object.keys(t.esp).length, alvo = t.soMenu ? t.openRef : t.nome;
    h += `<div class="nd${t.id === telaId && !selId && arvSel === 'menu' ? ' sel' : ''}" data-t="${t.id}" data-m="1" style="padding-left:28px"><span class="tw"></span><span class="ic">${ICO.menu}</span>${esc(menuDe(t, i))} <small>${alvo ? '→ ' + esc(alvo) : ''}${nsk ? ' · ' + nsk + ' sk' : ''}</small></div>`;
  });
  h += `<div class="nd" data-pasta="form" style="padding-left:14px"><span class="tw">${arvAberta.form ? '▾' : '▸'}</span><span class="ic">${ICO.pasta}</span>form</div>`;
  if (arvAberta.form) P.telas.forEach(t => {
    if (t.soMenu) return;
    const on = t.id === telaId;
    h += `<div class="nd${on && !selId && arvSel !== 'menu' ? ' sel' : ''}" data-t="${t.id}" style="padding-left:28px"><span class="tw">${on ? '▾' : '▸'}</span><span class="ic">${ICO.tela}</span>${esc(t.nome)} <small>${t.els.length}</small></div>`;
    if (!on) return;
    const nivel = e => { let n = 0, c = contDe(e); while (c && n < 6) { n++; c = contDe(c); } return n; };
    // filhos logo abaixo do seu contêiner
    const ordem = [], add = e => { ordem.push(e); if (CONT.includes(e.t)) t.els.filter(x => x.v.parent === e.v.name && contDe(x) === e).forEach(add); };
    t.els.filter(e => !contDe(e)).forEach(add);
    ordem.forEach(e => {
      const nm = e.t === 'raw' ? 'XML ' + e.v.sec : e.t === 'text' ? '"' + String(e.v.text || '').split('\n')[0].slice(0, 24) + '"' : (e.v.name || TIPOS[e.t].n);
      h += `<div class="nd${e.id === selId ? ' sel' : ''}" data-t="${t.id}" data-e="${e.id}" style="padding-left:${44 + 14 * nivel(e)}px" title="${esc(TIPOS[e.t].cms || TIPOS[e.t].n)}${e.v.refvar ? ' · ' + esc(e.v.refvar) : ''}"><span class="ic">${ICO[e.t] || ''}</span>${esc(nm)}${e.v.refvar ? ` <small>${esc(e.v.refvar)}</small>` : ''}</div>`;
    });
  });
  a.innerHTML = h;
  a.querySelectorAll('.nd[data-pasta]').forEach(n => n.addEventListener('click', () => { arvAberta[n.dataset.pasta] = !arvAberta[n.dataset.pasta]; desenharArvore(); }));
  a.querySelectorAll('.nd[data-t]').forEach(n => n.addEventListener('click', () => {
    arvSel = n.dataset.m ? 'menu' : 'form';
    if (n.dataset.t !== telaId) abrirTela(n.dataset.t);
    if (n.dataset.e) selecionar(n.dataset.e); else { selecionar(null); aba('tela'); }
  }));
  const s = a.querySelector('.nd.sel'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
}
let arvSel = 'form';
// botão "…" ao lado da variável (como o "Select Variable" do Create MyScreens)
function abrirAssistente() {
  const b = $('assBox'); if (!b) return;
  b.open = true; P._assAberto = true;
  b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  setTimeout(() => $('assTipo') && $('assTipo').focus(), 50);
}
