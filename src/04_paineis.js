
// =====================================================================
//  PAINÉIS
// =====================================================================
function aba(n) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + n));
}

// ---------- inserir / duplicar / excluir ----------
function posLivre(w, h) {
  const t = tela(); let y = 40;
  const ocup = t.els.filter(e => e.t !== 'raw').map(bbox);
  for (; y < 440; y += 26) if (!ocup.some(b => b.x < 30 + w && b.x + b.w > 30 && b.y < y + h && b.y + b.h > y)) break;
  return [30, Math.min(y, 440)];
}
async function inserir(t) {
  const tl = tela();
  if (tl.soMenu) { toast('Esta aba é "só menu" (sem tela). Desmarque em Tela / Menu para inserir elementos.', 3000); return; }
  const e = novoEl(t), d = tamPadrao(e), [x, y] = posLivre(+e.v.w || d.w, +e.v.h || d.h);
  if (t === 'line') Object.assign(e.v, { x1: x, y1: y + 6, x2: x + 120, y2: y + 6 });
  else if (t === 'arc') Object.assign(e.v, { ccx: x + 40, ccy: y + 40 });
  else Object.assign(e.v, { x, y });
  if (t === 'progressbar' || t === 'led' || CONTROLES.includes(t)) {
    // rótulo opcional à esquerda (texto em <paint>), como nos exemplos Siemens
    const r = await dlgPrompt('Rótulo à esquerda do elemento (vazio = sem rótulo):', TIPOS[t].n, 'Inserir ' + TIPOS[t].n);
    if (r === null) return;
    if (r.trim()) {
      const lt = novoEl('text', { text: r.trim(), x, y: y + (t === 'led' ? 0 : 1) });
      tl.els.push(lt);
      mover(e, Math.max(110, Math.round(r.trim().length * 7 + 16)), 0);
    }
  }
  tl.els.push(e);
  selId = e.id; aba('el'); mudou(true);
}
async function inserirRaw() {
  const tl = tela(); if (tl.soMenu) { toast('Aba "só menu" não tem tela.'); return; }
  const sec = await dlgEscolha('Onde colocar o bloco XML livre?\n\n<init>: comandos e controles (op, let, while…)\n<paint>: desenhos (text, box, img…)', [['init', 'Dentro de <init>'], ['paint', 'Dentro de <paint>']], 'Bloco XML livre');
  if (!sec) return;
  const e = { id: novoId('e'), t: 'raw', v: { sec, xml: sec === 'init' ? '<op> x = 0 </op>' : '<text xpos="10" ypos="40">$$$minha_var</text>' }, xa: '', xp: [], sub: [] };
  tl.els.push(e); selId = e.id; aba('el'); mudou(true);
}
function duplicarEl() {
  const e = elSel(); if (!e) return;
  const c = JSON.parse(JSON.stringify(e)); c.id = novoId('e');
  if (c.v.name) c.v.name = nomeLivre(c.t);
  if (c.com) c.com = null;
  mover(c, 10, 10);
  const t = tela(); t.els.splice(t.els.indexOf(e) + 1, 0, c); selId = c.id; mudou(true);
}
function excluirEl() {
  const t = tela(), i = t.els.findIndex(e => e.id === selId); if (i < 0) return;
  const c = t.els[i];
  if (CONT.includes(c.t)) t.els.filter(x => x.v.parent === c.v.name && contDe(x) === c).forEach(x => mudarPai(x, c.v.parent || ''));
  t.els.splice(i, 1); selId = null; mudou(true);
}
function ordem(d) {
  const t = tela(), i = t.els.findIndex(e => e.id === selId); if (i < 0) return;
  const j = d === 'topo' ? t.els.length - 1 : d === 'fundo' ? 0 : Math.max(0, Math.min(t.els.length - 1, i + d));
  const [e] = t.els.splice(i, 1); t.els.splice(j, 0, e); mudou(true);
}
function selecionar(id) { selId = id; desenharTela(); painelEl(); desenharArvore(); atualizarStatus(); montarToolbar(); if (id) aba('el'); }

// ---------- painel Elemento ----------
function campoHTML(k, v, e) {
  const f = FD[k]; if (!f) return '';
  const val = v[k] ?? '', id = 'f_' + k;
  let inp;
  if (f.k === 'c') return `<label class="chk ${f.full ? 'full' : ''}"><input type="checkbox" id="${id}" data-k="${k}" ${val ? 'checked' : ''}> ${esc(f.l)}</label>`;
  if (k === 'parent') {
    const proibidos = CONT.includes(e.t) ? [e, ...descendentes(e)] : [e];
    const ops = tela().els.filter(x => CONT.includes(x.t) && !proibidos.includes(x) && x.v.name);
    return `<div data-box="parent"><label for="${id}">${esc(f.l)}</label><select id="${id}" data-k="parent"><option value="">(tela)</option>${ops.map(x => `<option ${x.v.name === val ? 'selected' : ''}>${esc(x.v.name)}</option>`).join('')}</select></div>`;
  }
  if (f.k === 's') inp = `<select id="${id}" data-k="${k}">${f.o.map((o, i) => `<option value="${esc(o)}" ${String(val) === o ? 'selected' : ''}>${esc((f.on && f.on[i]) || o || '(padrão)')}</option>`).join('')}</select>`;
  else if (f.k === 'ta') inp = `<textarea id="${id}" data-k="${k}" rows="${k === 'text' ? 2 : 3}" placeholder="${esc(f.ph || '')}">${esc(val)}</textarea>`;
  else if (f.k === 'col') inp = `<div class="row"><input type="text" id="${id}" data-k="${k}" value="${esc(val)}" placeholder="#RRGGBB"><input type="color" class="fix" data-pick="${k}" value="${corOk(val) ? val : '#808080'}"></div>`;
  else if (f.k === 'r') inp = `<input type="range" id="${id}" data-k="${k}" min="0" max="100" value="${+val || 0}" style="padding:0">`;
  else {
    const dl = f.dl ? `<datalist id="dl_${k}">${f.dl.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : '';
    inp = `<input type="text" id="${id}" data-k="${k}" ${f.dl ? `list="dl_${k}"` : ''} value="${esc(val)}" placeholder="${esc(f.ph || '')}" ${f.k === 'n' ? 'inputmode="numeric"' : ''}>${dl}`;
    if (k === 'refvar') inp = `<div class="row">${inp}<button class="fix" title="Escolher variável" onclick="abrirAssistente()">…</button></div>`;
    if (f.img) {
      const im = imgDe(val);
      inp = `<div class="row">${inp}<button class="fix pri" onclick="escolherImg('${k}')">📁 Escolher</button></div>` +
        (im ? `<div class="dica" style="color:var(--ok)">✔ Arquivo guardado no projeto (${im.w}×${im.h}, ${im.kb} KB) — vai no pacote exportado.</div>`
          : val ? `<div class="aviso">⚠ Arquivo "${esc(baseImg(val))}" não está no projeto — não irá no pacote. Use 📁 Escolher.</div>` : `<div class="dica">Escolha o arquivo: ele fica guardado no projeto e é exportado junto.</div>`);
    }
  }
  return `<div class="${f.full || f.k === 'ta' || f.k === 'r' ? 'full' : ''}" data-box="${k}"><label for="${id}">${esc(f.l)}</label>${inp}</div>`;
}

function painelEl() {
  const pane = $('pane-el'), e = elSel(), t = tela();
  if (!e) {
    const lista = t.els.map(x => {
      const tp = x.t === 'raw' ? 'xml ' + x.v.sec : x.t;
      const nm = x.t === 'raw' ? x.v.xml.split('\n')[0].slice(0, 46) : (x.t === 'text' ? '"' + String(x.v.text).slice(0, 30) + '"' : (x.v.name || '') + (x.v.refvar ? ' · ' + x.v.refvar : ''));
      return `<li onclick="selecionar('${x.id}')"><span class="tp">${esc(tp)}</span>${esc(nm)}</li>`;
    }).join('');
    pane.innerHTML = `<h3>Elementos da tela "${esc(t.soMenu ? t.menu : t.nome)}"</h3>
      ${t.soMenu ? '<div class="dica">Esta aba é só um menu de softkeys (sem tela). Configure as softkeys clicando nelas.</div>' :
        `<div class="dica">Use a barra acima do simulador para inserir. Clique num elemento (ou na lista) para editar.</div>
      <ul class="outline" style="margin-top:6px">${lista || '<li class="dica">(tela vazia)</li>'}</ul>`}`;
    return;
  }
  if (e.t === 'raw') {
    pane.innerHTML = `<h3>Script XML livre — &lt;${e.v.sec}&gt;</h3>
      <div class="dica">Copiado como está para dentro de <code>&lt;${e.v.sec}&gt;</code>, na posição desta lista. Use para <code>op</code>, <code>while</code>, <code>if</code>, <code>let</code>, <code>print</code>, controles com <code>$variável</code>…</div>
      <label>Seção</label><select id="rawSec"><option value="init" ${e.v.sec === 'init' ? 'selected' : ''}>init</option><option value="paint" ${e.v.sec === 'paint' ? 'selected' : ''}>paint</option></select>
      <label>XML</label><textarea id="rawXml" rows="16" spellcheck="false">${esc(e.v.xml)}</textarea>
      <div class="btns"><button onclick="ordem(-1)">▲ Subir</button><button onclick="ordem(1)">▼ Descer</button><button class="bad" onclick="excluirEl()">Excluir</button><button onclick="selecionar(null)">Fechar</button></div>`;
    $('rawSec').onchange = ev => { e.v.sec = ev.target.value; mudou(); };
    $('rawXml').oninput = ev => { e.v.xml = ev.target.value; mudou(); };
    return;
  }
  const v = e.v, ks = CAMPOS[e.t] || [];
  const visiveis = ks.filter(k => !MOSTRAR[k] || MOSTRAR[k](v));
  const avanc = new Set([...C_VIS, ...C_MAIS, 'display_format', 'cursortext', 'default', 'factor', 'password', 'multiline', 'arm', 'lw', 'fontname', 'font', 'time', 'item_data']);
  const basicos = visiveis.filter(k => !avanc.has(k)), mais = visiveis.filter(k => avanc.has(k));
  const temRef = ks.includes('refvar');
  const extra = (e.xa ? `<div class="dica">Atributos preservados: <code>${esc(e.xa)}</code></div>` : '') + ((e.xp.length || e.sub.length) ? `<div class="dica">${e.xp.length + e.sub.length} sub-tag(s) preservada(s) do arquivo original.</div>` : '');
  const comLed = e.t === 'led' && e.com ? `<label class="chk"><input type="checkbox" id="ledOnCom" ${e.com.on === false ? '' : 'checked'}> Ativo (desmarcado = ;DEF comentado no .com e fora do Easy XML)</label>` : '';
  const nota = TIPOS[e.t].m ? `<div class="aviso">Descrito no manual 828D/ONE (SW 5.25)${P.alvo === '808D' ? ' — confirme se o seu 808D aceita.' : '.'}</div>` : '';
  const dicaTipo = {
    led: 'Gera um controle oculto 1×1 ligado ao bit + um &lt;box&gt; colorido redesenhado no &lt;timer&gt; (técnica do exemplo curr_displ.xml).',
    progressbar: 'Estilos do manual: padrão (0–100), user_bar (linear com faixas/escala), user_arc (circular), user_instrument (ponteiro).',
    combobox: 'O controle guarda o índice do item, ou o "valor" quando informado (valor=texto).',
    readonly: 'Itens opcionais: mostra texto em vez do número (como no exemplo md_test.xml).'
  }[e.t];
  pane.innerHTML = `<h3>${esc(TIPOS[e.t].n)} <span class="pill" style="background:#5d6672">${e.t}</span></h3>${nota}${dicaTipo ? `<div class="dica">${dicaTipo}</div>` : ''}
    <div class="g2" id="campos">${basicos.map(k => campoHTML(k, v, e)).join('')}</div>
    ${temRef ? assistenteHTML() : ''}
    ${mais.length ? `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Mais propriedades</summary><div class="g2" id="campos2">${mais.map(k => campoHTML(k, v, e)).join('')}</div></details>` : ''}
    ${comLed}${extra}
    <div class="btns"><button onclick="duplicarEl()">Duplicar</button><button onclick="ordem('topo')">Frente</button><button onclick="ordem('fundo')">Trás</button><button class="bad" onclick="excluirEl()">Excluir</button></div>
    <div class="btns"><button onclick="selecionar(null)">← Lista de elementos</button></div>`;
  pane.querySelectorAll('[data-k]').forEach(inp => {
    const k = inp.dataset.k, f = FD[k];
    const ev = (f.k === 'c' || f.k === 's') ? 'change' : 'input';
    inp.addEventListener(ev, () => {
      let val = f.k === 'c' ? inp.checked : inp.value;
      if ((f.k === 'n' || f.k === 'r') && num(val)) val = +val;
      if (k === 'name' && val && !nomeOk(val)) inp.style.borderColor = 'var(--bad)'; else inp.style.borderColor = '';
      if (k === 'parent') { mudarPai(e, val); mudou(true); return; }
      if (k === 'name' && CONT.includes(e.t)) tela().els.forEach(x => { if (x !== e && x.v.parent === v.name) x.v.parent = val; });
      v[k] = val;
      if (f.k === 'col') { const pk = pane.querySelector(`[data-pick="${k}"]`); if (pk && corOk(val)) pk.value = val; }
      if (k === 'barstyle' && /arc|instrument/.test(val) && (+v.h || 0) < 60) { v.w = 120; v.h = 120; }
      if (k === 'barstyle' && !/arc|instrument/.test(val) && +v.w === 120 && +v.h === 120) { v.w = 200; v.h = 18; }
      mudou(f.k === 's' || f.k === 'c');
    });
  });
  pane.querySelectorAll('[data-pick]').forEach(pk => pk.addEventListener('input', () => { const k = pk.dataset.pick; v[k] = pk.value; $('f_' + k).value = pk.value; mudou(); }));
  if (temRef) ligarAssistente();
  if ($('ledOnCom')) $('ledOnCom').onchange = () => { e.com.on = $('ledOnCom').checked; mudou(); };
}
function atualizarCamposGeo(e) {
  ['x', 'y', 'w', 'h', 'x1', 'y1', 'x2', 'y2', 'ccx', 'ccy'].forEach(k => { const i = $('f_' + k); if (i && document.activeElement !== i) i.value = e.v[k] ?? ''; });
}

// ---------- assistente de endereços (capítulo 3.10 do manual) ----------
const NC_PRE = [
  ['Posição atual do eixo (actProgPos)', 'nck/Channel/GeometricAxis/actProgPos[{i}]', '%9.3f'],
  ['Distância a percorrer (progDistToGo)', 'nck/Channel/GeometricAxis/progDistToGo[{i}]', '%9.3f'],
  ['Nome do eixo geométrico', 'nck/Channel/GeometricAxis/name[{i}]', ''],
  ['Status do eixo de máquina', 'nck/Channel/MachineAxis/status[{i}]', '%1d'],
  ['Avanço do eixo (actFeedRate)', 'nck/Channel/MachineAxis/actFeedRate[{i}]', '%9.3f'],
  ['Nº ferramenta T (actTNumber)', 'nck/Channel/State/actTNumber', '%d'],
  ['Nº corte D (actDNumber)', 'nck/Channel/State/actDNumber', '%d'],
  ['Avanço de trajetória (actFeedRateIpo)', 'nck/Channel/State/actFeedRateIpo', '%9.3f'],
  ['Estado do canal (chanStatus)', 'nck/Channel/State/chanStatus', '%d'],
  ['Rotação real do fuso (actSpeed)', 'nck/Channel/Spindle/actSpeed', '%6.1f'],
  ['Rotação programada (cmdSpeed)', 'nck/Channel/Spindle/cmdSpeed', '%6.1f']
];
const ASS = {
  r: 'Parâmetro R', nc: 'Variável NC do canal', md: 'Dado de máquina ($M…)', sd: 'Dado de ajuste ($S…)', gud: 'GUD (gud/…)',
  dbx: 'PLC — bit de DB (DBx.DBXy.z)', db: 'PLC — DBB / DBW / DBD', m: 'PLC — memória M / MB / MW / MD', i: 'PLC — entrada I / IB / IW / ID', q: 'PLC — saída Q / QB / QW / QD',
  sym: 'PLC simbólico (ONE / PLC1500)', drv: 'Parâmetro de acionamento (drive/…)', loc: 'Variável local (let)'
};
function assistenteHTML() {
  return `<details class="card" id="assBox" ${P._assAberto ? 'open' : ''}><summary style="cursor:pointer;font-weight:600">🔧 Montar endereço (refvar)</summary>
    <label>Tipo de variável</label><select id="assTipo">${Object.entries(ASS).map(([k, n]) => `<option value="${k}" ${P._ass === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <div class="g2" id="assCampos"></div>
    <div class="row" style="margin-top:6px"><input id="assOut" readonly style="font-family:Consolas,monospace;font-weight:700"><button class="pri fix" onclick="usarEndereco()">Usar</button></div>
    <div class="dica" id="assDica"></div></details>`;
}
function ligarAssistente() {
  const box = $('assBox'); box.addEventListener('toggle', () => { P._assAberto = box.open; });
  $('assTipo').onchange = () => { P._ass = $('assTipo').value; camposAss(); };
  camposAss();
}
function camposAss() {
  const k = $('assTipo').value, c = $('assCampos');
  const I = (id, l, val, ph) => `<div><label>${l}</label><input id="${id}" value="${esc(val)}" placeholder="${esc(ph || '')}"></div>`;
  const S = (id, l, o) => `<div><label>${l}</label><select id="${id}">${o.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}">${esc(x[1])}</option>` : `<option>${esc(x)}</option>`).join('')}</select></div>`;
  const fmtPlc = S('aFmt', 'Formato (:sufixo)', [['', '(nenhum)'], 'string', 'real', 'int', 'dint', 'uint', 'udint', 'word', 'dword', 'byte', 'bool', 'lreal']);
  const canal = I('aU', 'Canal (vazio = 1)', '', 'ex.: 2');
  const h = {
    r: I('aI', 'Nº do R', '1') + canal,
    nc: `<div class="full">${S('aSel', 'Variável', NC_PRE.map((x, i) => [i, x[0]]))}</div>` + I('aI', 'Índice [i] (eixo 1, 2, 3…)', '1') + canal,
    md: S('aP', 'Área', [['$MN_', '$MN_ geral'], ['$MC_', '$MC_ canal'], ['$MA_', '$MA_ eixo']]) + I('aN', 'Nome', 'AXCONF_MACHAX_NAME_TAB') + I('aI', 'Índice (opcional)', '0') + I('aAx', 'Eixo AX (só $MA_)', '1') + canal,
    sd: S('aP', 'Área', [['$SN_', '$SN_ geral'], ['$SC_', '$SC_ canal'], ['$SA_', '$SA_ eixo']]) + I('aN', 'Nome', '', 'NOME_DO_SD') + I('aI', 'Índice (opcional)', '') + I('aAx', 'Eixo AX (só $SA_)', '1') + canal,
    gud: S('aA', 'Área', [['nck', 'global (nck)'], ['channel', 'canal (channel)']]) + S('aG', 'Bloco', [['mgud', 'mgud (fabricante)'], ['ugud', 'ugud (usuário)'], ['sgud', 'sgud (Siemens)']]) + I('aN', 'Nome da GUD', '', 'MINHA_GUD') + I('aI', 'Índice (opcional)', ''),
    dbx: I('aD', 'Nº do DB', '9000') + I('aB', 'Byte', '0') + I('aBit', 'Bit (0–7)', '0'),
    db: I('aD', 'Nº do DB', '9000') + S('aT', 'Tamanho', [['DBB', 'DBB byte'], ['DBW', 'DBW word'], ['DBD', 'DBD dword / real']]) + I('aB', 'Endereço', '0') + fmtPlc,
    m: S('aT', 'Tamanho', [['', 'bit (x.y)'], ['B', 'MB byte'], ['W', 'MW word'], ['D', 'MD dword']]) + I('aE', 'Endereço', '10.0', 'ex.: 10.0 ou 100') + fmtPlc,
    i: S('aT', 'Tamanho', [['', 'bit (x.y)'], ['B', 'IB byte'], ['W', 'IW word'], ['D', 'ID dword']]) + I('aE', 'Endereço', '0.0') ,
    q: S('aT', 'Tamanho', [['', 'bit (x.y)'], ['B', 'QB byte'], ['W', 'QW word'], ['D', 'QD dword']]) + I('aE', 'Endereço', '0.0'),
    sym: I('aBl', 'Bloco (entre aspas)', 'M15_03') + I('aN', 'Variável', 'Static_1') + fmtPlc,
    drv: S('aC', 'Componente', [['cu', 'cu — Control Unit'], ['dc', 'dc — Motor Module'], ['culnk', 'culnk — HUB'], ['tm', 'tm — Terminal Module'], ['lm', 'lm — Line Module']]) + I('aN', 'Parâmetro', 'r0002') + I('aI', 'Índice (opcional)', '') + I('aDo', 'DO / CU (opcional)', '', 'do1 ou CU1'),
    loc: I('aN', 'Nome da variável', 'minha_var') + S('aT', 'Tipo ao criar', [['', 'int (padrão)'], 'double', 'string']) + `<label class="chk full"><input type="checkbox" id="aCria" checked> criar &lt;let&gt; global se não existir</label>`
  }[k];
  c.innerHTML = h;
  const dica = {
    r: 'Manual: nck/Channel/Parameter/R[n]. Canal específico: R[u2, n].',
    nc: 'Caminhos do List Manual "NC Variables". Os da lista aparecem nos exemplos Siemens.',
    md: 'Manual 3.10.7: $MA_NOME[índice, AX1]. Ativa DATA_ACCESS automaticamente.',
    sd: 'Manual 3.10.7: mesma regra dos dados de máquina.',
    gud: 'Manual 3.10.9: gud/nck/mgud/NOME[0] ou gud/channel/mgud/NOME[0].',
    db: 'Real do PLC: use DBD e, no campo, display_format = FLOAT (ou sufixo :real).',
    sym: 'Só SINUMERIK ONE com acesso otimizado. As aspas viram &quot; no XML.',
    loc: 'Variável do próprio script. A global é criada em Projeto → Variáveis globais.',
    i: 'Também aceito: E (entrada) em vez de I.', q: 'Também aceito: A (saída) em vez de Q.'
  }[k] || '';
  $('assDica').textContent = dica;
  c.querySelectorAll('input,select').forEach(x => x.addEventListener(x.tagName === 'SELECT' || x.type === 'checkbox' ? 'change' : 'input', gerarEnd));
  gerarEnd();
}
function gerarEnd() {
  const k = $('assTipo').value, g = id => ($(id) ? ($(id).type === 'checkbox' ? $(id).checked : $(id).value.trim()) : '');
  const u = g('aU'), idx = (i, extra) => { const p = [i, extra].filter(x => x !== '' && x != null); return p.length ? '[' + p.join(', ') + ']' : ''; };
  const fmt = g('aFmt') ? ':' + g('aFmt') : '';
  let r = '';
  switch (k) {
    case 'r': r = `nck/Channel/Parameter/R[${u ? 'u' + u + ', ' : ''}${g('aI') || 0}]`; break;
    case 'nc': { const p = NC_PRE[+g('aSel')] || NC_PRE[0]; r = p[1].replace('[{i}]', `[${u ? 'u' + u + ', ' : ''}${g('aI') || 1}]`); if (!/\[/.test(p[1]) && u) r += `[u${u}]`; $('assOut').dataset.fmt = p[2]; break; }
    case 'md': case 'sd': {
      const pre = g('aP'), ax = /A_$/.test(pre) && g('aAx') ? 'AX' + g('aAx') : '', ch = /C_$/.test(pre) && u ? 'u' + u : '';
      r = pre + (g('aN') || 'NOME') + idx(g('aI'), ax || ch); break;
    }
    case 'gud': r = `gud/${g('aA')}/${g('aG')}/${g('aN') || 'NOME'}${g('aI') !== '' ? '[' + g('aI') + ']' : ''}`; break;
    case 'dbx': r = `plc/DB${g('aD')}.DBX${g('aB')}.${g('aBit')}`; break;
    case 'db': r = `plc/DB${g('aD')}.${g('aT')}${g('aB')}${fmt}`; break;
    case 'm': case 'i': case 'q': r = `plc/${k.toUpperCase()}${g('aT')}${g('aE')}${k === 'm' ? fmt : ''}`; break;
    case 'sym': r = `plc/"${g('aBl')}".${g('aN')}${fmt}`; break;
    case 'drv': r = `drive/${g('aC')}/${g('aN')}${idx(g('aI'), g('aDo'))}`; break;
    case 'loc': r = g('aN'); break;
  }
  $('assOut').value = r;
}
function usarEndereco() {
  const e = elSel(); if (!e) return;
  const k = $('assTipo').value, r = $('assOut').value.trim(); if (!r) return;
  e.v.refvar = r;
  if (k === 'nc' && $('assOut').dataset.fmt && CAMPOS[e.t].includes('format') && !e.v.format) e.v.format = $('assOut').dataset.fmt;
  if (k === 'db' && $('aT').value === 'DBD' && CAMPOS[e.t].includes('display_format') && !e.v.display_format && !$('aFmt').value) toast('Se for REAL do PLC, ajuste display_format = FLOAT em "Mais propriedades".', 3500);
  if (k === 'loc' && $('aCria').checked && nomeOk(r)) {
    const existe = P.pre.some(x => new RegExp(`<let\\s+name\\s*=\\s*"${r}"`, 'i').test(x)) || tela().lets.some(x => new RegExp(`name\\s*=\\s*"${r}"`, 'i').test(x));
    if (!existe) { const tp = $('aT').value; P.pre.push(`<let name="${r}"${tp ? ` type="${tp}"` : ''}>${tp === 'string' ? '' : '0'}</let>`); painelProj(); toast(`Variável global "${r}" criada em Projeto.`); }
  }
  if (k === 'loc' && e.v.hotlink === false) e.v.hotlink = true;
  mudou(true);
}

// ---------- softkeys ----------
function opcoesDestino(sel) {
  return `<option value="">(escolha)</option>` + P.telas.map((t, i) => `<option value="${t.id}" ${sel === t.id ? 'selected' : ''}>${esc(menuDe(t, i))} → ${esc(t.soMenu ? '(só menu)' : t.nome)}</option>`).join('') +
    (sel && !P.telas.some(t => t.id === sel) ? `<option value="${esc(sel)}" selected>${esc(sel)} (menu externo)</option>` : '');
}
function fecharModal() { $('mask').classList.remove('on'); }
$('mask').addEventListener('mousedown', ev => { if (ev.target === $('mask')) fecharModal(); });

function editarSoftkey(p) {
  const t = tela(), s = t.sk[p] || { cap: '', act: 'nav', dest: '', msg: '', raw: [], xa: '' };
  const anterior = paiDe(t);
  modal(`<h3>Softkey ${p} — ${p <= 8 ? 'horizontal H' + p : 'vertical V' + (p - 8)}</h3>
    <label>Texto (use %n para quebrar linha)</label><input id="skCap" value="${esc(s.cap)}" placeholder="R%nParâmetro">
    <label>Ação</label><select id="skAct">
      <option value="nav" ${s.act === 'nav' ? 'selected' : ''}>Abrir menu/tela (navigation)</option>
      <option value="back" ${s.act === 'back' ? 'selected' : ''}>Voltar ao menu anterior${anterior ? ' (' + esc(menuDe(anterior, P.telas.indexOf(anterior))) + ')' : ''}</option>
      <option value="msg" ${s.act === 'msg' ? 'selected' : ''}>Enviar mensagem à tela (send_message)</option>
      <option value="none" ${s.act === 'none' ? 'selected' : ''}>Só o script abaixo</option></select>
    <div id="skDestBox"><label>Destino</label><select id="skDest">${opcoesDestino(s.dest)}</select></div>
    <div id="skMsgBox"><label>Parâmetros (p1, p2) — lidos em &lt;message&gt; como $message_par1/2</label><input id="skMsg" value="${esc(s.msg || '1, 0')}"></div>
    <label>Script extra dentro da softkey (op, if, data, function…)</label><textarea id="skRaw" rows="4">${esc((s.raw || []).join('\n'))}</textarea>
    <label>Atributos extras da softkey (type, picture, refvar…)</label><input id="skXa" value="${esc((s.xa || '').trim())}" placeholder='type="user_controlled"'>
    <div class="btns"><button class="pri" id="skOk">Salvar</button>${t.sk[p] ? '<button class="bad" id="skDel">Remover</button>' : ''}<button onclick="fecharModal()">Cancelar</button></div>`);
  const vis = () => { $('skDestBox').style.display = $('skAct').value === 'nav' ? '' : 'none'; $('skMsgBox').style.display = $('skAct').value === 'msg' ? '' : 'none'; };
  $('skAct').onchange = vis; vis();
  $('skOk').onclick = () => {
    const cap = $('skCap').value.trim();
    if (!cap) { delete t.sk[p]; }
    else t.sk[p] = { cap, act: $('skAct').value, dest: $('skDest').value, msg: $('skMsg').value.trim(), raw: $('skRaw').value.trim() ? [$('skRaw').value.trim()] : [], xa: $('skXa').value.trim() ? ' ' + $('skXa').value.trim() : '' };
    fecharModal(); mudou(); painelTela();
  };
  if ($('skDel')) $('skDel').onclick = () => { delete t.sk[p]; fecharModal(); mudou(); painelTela(); };
  setTimeout(() => $('skCap').focus(), 30);
}
const ESP = { back: 'softkey_back (<< Voltar)', ok: 'softkey_ok (OK)', cancel: 'softkey_cancel (Cancelar)', accept: 'softkey_accept (Aceitar)' };
function editarEsp(k) {
  const t = tela(), s = t.esp[k] || { act: 'back', dest: '', raw: [], cap: '' };
  modal(`<h3>${ESP[k]}</h3><div class="dica">Softkey padrão do SINUMERIK Operate (manual 4.2.51–4.2.54).</div>
    <label class="chk"><input type="checkbox" id="espOn" ${t.esp[k] ? 'checked' : ''}> usar nesta tela/menu</label>
    <label>Navegação</label><select id="espAct"><option value="back" ${s.act === 'back' ? 'selected' : ''}>menu anterior (automático)</option><option value="nav" ${s.act === 'nav' ? 'selected' : ''}>escolher destino</option><option value="none" ${s.act === 'none' ? 'selected' : ''}>sem navigation</option></select>
    <div id="espDestBox"><label>Destino</label><select id="espDest">${opcoesDestino(s.dest)}</select></div>
    <label>Script extra (update_controls, function…)</label><textarea id="espRaw" rows="3">${esc((s.raw || []).join('\n'))}</textarea>
    <div class="btns"><button class="pri" id="espOk">Salvar</button><button onclick="fecharModal()">Cancelar</button></div>`);
  const vis = () => $('espDestBox').style.display = $('espAct').value === 'nav' ? '' : 'none';
  $('espAct').onchange = vis; vis();
  $('espOk').onclick = () => {
    if (!$('espOn').checked) delete t.esp[k];
    else t.esp[k] = { act: $('espAct').value, dest: $('espDest').value, raw: $('espRaw').value.trim() ? [$('espRaw').value.trim()] : [], cap: s.cap || '', xa: s.xa || '' };
    fecharModal(); mudou(); painelTela();
  };
}

// ---------- telas ----------
function abrirTela(id) { telaId = id; selId = null; tudo(); }
async function novaTela() {
  const n = P.telas.length;
  const t = telaNova('tela_' + n, 'Tela ' + n, '');
  const atual = tela(), livre = [1, 2, 3, 4, 5, 6, 7].find(p => !atual.sk[p]);
  if (livre && await dlgConfirm(`Criar a softkey H${livre} na tela "${atual.nome}" para abrir a nova tela?`, 'Criar softkey', 'Não', 'Nova tela')) atual.sk[livre] = { cap: 'Tela%n' + n, act: 'nav', dest: t.id, msg: '', raw: [], xa: '' };
  t.esp.back = { act: 'back', dest: '', raw: [], cap: '' };
  P.telas.push(t); abrirTela(t.id); mudou();
}
async function excluirTela() {
  if (P.telas.length <= 1) { dlgAlert('O projeto precisa de pelo menos uma tela (o menu main).'); return; }
  const t = tela();
  if (!await dlgConfirm(`Excluir a tela "${t.nome}" e todos os seus elementos?`, 'Excluir', 'Cancelar', 'Excluir tela')) return;
  P.telas.forEach(x => Object.keys(x.sk).forEach(p => { if (x.sk[p].dest === t.id) delete x.sk[p]; }));
  P.telas = P.telas.filter(x => x !== t); abrirTela(P.telas[0].id); mudou();
}
async function moverTela(d) {
  const i = P.telas.indexOf(tela()), j = i + d; if (j < 0 || j >= P.telas.length) return;
  if ((i === 0 || j === 0) && !await dlgConfirm('A primeira aba é o menu "main" (entrada do Easy XML). Trocar a ordem mesmo assim?', 'Trocar', 'Cancelar', 'Mover aba')) return;
  [P.telas[i], P.telas[j]] = [P.telas[j], P.telas[i]]; mudou(); painelTela();
}

function painelTela() {
  const t = tela(), i = P.telas.indexOf(t), pane = $('pane-tela');
  const evs = ['message', 'focus_in', 'edit_changed', 'index_changed', 'key_event', 'mouse_event', 'close', 'resize', 'language_changed', 'channel_changed', 'create_cycle_event', 'gesture_event'];
  const sks = Object.keys(t.sk).sort((a, b) => a - b).map(p => {
    const s = t.sk[p], d = s.act === 'nav' ? '→ ' + (P.telas.find(x => x.id === s.dest) ? menuDe(P.telas.find(x => x.id === s.dest), P.telas.findIndex(x => x.id === s.dest)) : s.dest || '?') : s.act === 'back' ? '← anterior' : s.act === 'msg' ? 'send_message ' + s.msg : 'script';
    return `<li onclick="editarSoftkey(${p})"><span class="tp">${p <= 8 ? 'H' + p : 'V' + (p - 8)} (${p})</span>${esc(s.cap.replace(/%n/g, ' '))} <span style="color:var(--mut)">${esc(d)}</span></li>`;
  }).join('');
  pane.innerHTML = `<h3>Tela / form</h3>
    <div class="g2">
      <div><label>Nome do form (name)</label><input id="tNome" value="${esc(t.nome)}"></div>
      <div><label>Título (caption)</label><input id="tTit" value="${esc(t.titulo)}"></div>
      <div><label>Cor de fundo (color)</label><div class="row"><input id="tCor" value="${esc(t.cor)}" placeholder="padrão"><input type="color" class="fix" id="tCorP" value="${corOk(t.cor) ? t.cor : '#ffffff'}"></div></div>
      <div><label>autoscale_content</label><select id="tAuto"><option value="">(padrão = on)</option><option value="off" ${t.autoscale === 'off' ? 'selected' : ''}>off</option><option value="on" ${t.autoscale === 'on' ? 'selected' : ''}>on</option></select></div>
      <div class="full"><label class="chk"><input type="checkbox" id="tDA" ${t.dataAccess ? 'checked' : ''}> DATA_ACCESS type="true" (grava direto na variável; ligado sozinho com $MD/$SD)</label></div>
      <div class="full"><label>Arquivo no modo separado</label><input id="tArq" value="${esc(t.arq)}" placeholder="automático: ${esc(arqAuto(t))}"></div>
    </div>
    <h3>Menu de softkeys</h3>
    <div class="g2">
      <div><label>Nome do menu</label><input id="tMenu" value="${esc(t.menu)}" placeholder="${esc(menuDe(t, i))}" ${i === 0 ? 'title="Primeira aba: o menu de entrada deve se chamar main"' : ''}></div>
      <div><label>Ordem</label><div class="row"><button onclick="moverTela(-1)">◀</button><button onclick="moverTela(1)">▶</button></div></div>
      <div class="full"><label class="chk"><input type="checkbox" id="tSo" ${t.soMenu ? 'checked' : ''}> Só menu (sem tela própria)</label></div>
      <div class="full" id="tRefBox" style="${t.soMenu ? '' : 'display:none'}"><label>Abrir form existente (OPEN_FORM) — opcional</label><select id="tRef"><option value="">(nenhum)</option>${P.telas.filter(x => !x.soMenu).map(x => `<option ${t.openRef === x.nome ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div>
      <div class="full"><label class="chk"><input type="checkbox" id="tSem" ${t.semMenu ? 'checked' : ''} ${i === 0 ? 'disabled' : ''}> Não gerar menu para esta tela (form aberto por outro menu)</label></div>
    </div>
    <ul class="outline" style="margin-top:6px">${sks || '<li class="dica">Nenhuma softkey. Clique numa tecla do simulador.</li>'}</ul>
    <div class="btns">${Object.keys(ESP).map(k => `<button class="sm" onclick="editarEsp('${k}')">${t.esp[k] ? '✔ ' : ''}${k}</button>`).join('')}</div>
    <h3>Script da tela</h3>
    <label>&lt;let&gt; da tela (dentro do form)</label><textarea id="tLets" rows="2" spellcheck="false">${esc(t.lets.join('\n'))}</textarea>
    <label>&lt;timer&gt; (≈ a cada 100 ms; o código dos LEDs é gerado à parte)</label><textarea id="tTimer" rows="4" spellcheck="false">${esc(t.timer.join('\n'))}</textarea>
    ${Object.keys(t.ev).map(k => `<label>&lt;${k}&gt;</label><textarea data-ev="${k}" rows="3" spellcheck="false">${esc(t.ev[k])}</textarea>`).join('')}
    <div class="row" style="margin-top:6px"><select id="tEvAdd"><option value="">+ adicionar evento…</option>${evs.filter(k => !(k in t.ev)).map(k => `<option>${k}</option>`).join('')}</select></div>
    <label>Script extra do menu (state, op, let… antes das softkeys)</label><textarea id="tMRaw" rows="2" spellcheck="false">${esc(t.menuRaw.join('\n'))}</textarea>
    ${t.formXa || t.openXa ? `<div class="dica">Atributos preservados: <code>${esc(t.formXa + t.openXa)}</code></div>` : ''}
    <div class="btns"><button onclick="novaTela()">+ Nova tela</button><button class="bad" onclick="excluirTela()">Excluir esta tela</button></div>`;
  const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
  on('tNome', 'change', () => { const n = $('tNome').value.trim() || 'tela'; P.telas.forEach(x => { if (x.openRef === t.nome) x.openRef = n; }); t.nome = n; mudou(); painelTela(); });
  on('tTit', 'input', () => { t.titulo = $('tTit').value; mudou(); });
  on('tCor', 'input', () => { t.cor = $('tCor').value.trim(); if (corOk(t.cor)) $('tCorP').value = t.cor; mudou(); });
  on('tCorP', 'input', () => { t.cor = $('tCorP').value; $('tCor').value = t.cor; mudou(); });
  on('tAuto', 'change', () => { t.autoscale = $('tAuto').value; mudou(); });
  on('tDA', 'change', () => { t.dataAccess = $('tDA').checked; mudou(); });
  on('tArq', 'change', () => { t.arq = $('tArq').value.trim().toLowerCase(); $('tArq').value = t.arq; mudou(); });
  on('tMenu', 'change', () => { t.menu = $('tMenu').value.trim(); mudou(); painelTela(); });
  on('tSo', 'change', () => { t.soMenu = $('tSo').checked; mudou(); painelTela(); painelEl(); });
  on('tRef', 'change', () => { t.openRef = $('tRef').value; mudou(); });
  on('tSem', 'change', () => { t.semMenu = $('tSem').checked; mudou(); });
  on('tLets', 'input', () => { t.lets = $('tLets').value.split('\n').filter(l => l.trim()); mudou(); });
  on('tTimer', 'input', () => { t.timer = $('tTimer').value.trim() ? [$('tTimer').value.trim()] : []; mudou(); });
  on('tMRaw', 'input', () => { t.menuRaw = $('tMRaw').value.trim() ? [$('tMRaw').value.trim()] : []; mudou(); });
  on('tEvAdd', 'change', () => { const k = $('tEvAdd').value; if (k) { t.ev[k] = ''; painelTela(); mudou(); } });
  pane.querySelectorAll('[data-ev]').forEach(ta => ta.addEventListener('input', () => { t.ev[ta.dataset.ev] = ta.value; mudou(); }));
}

// ---------- projeto ----------
function painelProj() {
  const pane = $('pane-proj');
  pane.innerHTML = `<h3>Abrir</h3>
    <div class="btns"><button class="pri" onclick="abrirXmlDlg()">Abrir arquivos Easy XML…</button><button onclick="abrirProjetoDlg()">Abrir projeto…</button></div>
    <div class="dica">Selecione o xmldial.xml junto com os arquivos incluídos (&lt;?include?&gt;). Também abre uma tela solta.</div>
    <h3>Exportar</h3>
    <div class="g2">
      <div><label>Formato</label><select id="pModo"><option value="unico" ${P.modo === 'unico' ? 'selected' : ''}>xmldial.xml único</option><option value="sep" ${P.modo === 'sep' ? 'selected' : ''}>ZIP: xmldial + includes</option></select></div>
      <div><label>Codificação</label><select id="pEnc"><option value="latin1" ${P.enc === 'latin1' ? 'selected' : ''}>Latin-1 (sem &lt;?xml?&gt;)</option><option value="utf8" ${P.enc === 'utf8' ? 'selected' : ''}>UTF-8 (com &lt;?xml?&gt;)</option></select></div>
      <div class="full"><label>Pasta dos includes no comando</label><input id="pPasta" value="${esc(P.pasta)}"></div>
      ${pacoteHTML()}
    </div>
    <div class="dica">Create MyScreens / manual: XML em <code>oem/sinumerik/hmi/appl</code>, imagens em <code>oem/sinumerik/hmi/ico/ico640</code>, nomes só em minúsculas. O xmldial.xml exportado abre no Create MyScreens (File → Import xmldial.xml as project).</div>
    <div class="btns"><button class="pri" onclick="exportarXML()">Exportar Easy XML…</button><button onclick="salvarProjeto()">Salvar projeto</button></div>
    <h3>DialogGui</h3>
    <label class="chk"><input type="checkbox" id="pDiag" ${P.dg.diagnose ? 'checked' : ''}> diagnose="true" (diagnóstico XML no comando — manual 3.7)</label>
    <label class="chk"><input type="checkbox" id="pDbg" ${P.dg.debug_msg ? 'checked' : ''}> debug_msg="on" (grava &lt;debug&gt; em dvm.log)</label>
    <div class="g2"><div><label>textfile</label><input id="pTf" value="${esc(P.dg.textfile)}"></div><div><label>textcontext</label><input id="pTc" value="${esc(P.dg.textcontext)}"></div></div>
    <h3>Variáveis globais e funções</h3>
    <div class="dica">&lt;let&gt;, &lt;typedef&gt;, &lt;function_body&gt;… logo após &lt;DialogGui&gt;.</div>
    <textarea id="pPre" rows="7" spellcheck="false">${esc(P.pre.join('\n'))}</textarea>
    ${P.incExtra.length ? `<label>Includes mantidos (arquivos não abertos)</label><textarea id="pInc" rows="2">${esc(P.incExtra.join('\n'))}</textarea>` : ''}
    ${imagensHTML()}
    <h3>Projeto</h3>
    <div class="btns"><button class="bad" onclick="novoProjeto()">Novo projeto…</button></div>`;
  ligarImagensProj(); ligarPacote();
  $('pModo').onchange = () => { P.modo = $('pModo').value; salvarLocal(); };
  $('pEnc').onchange = () => { P.enc = $('pEnc').value; salvarLocal(); };
  $('pPasta').onchange = () => { P.pasta = $('pPasta').value.trim(); mudou(); };
  $('pDiag').onchange = () => { P.dg.diagnose = $('pDiag').checked; mudou(); };
  $('pDbg').onchange = () => { P.dg.debug_msg = $('pDbg').checked; mudou(); };
  $('pTf').onchange = () => { P.dg.textfile = $('pTf').value.trim(); mudou(); };
  $('pTc').onchange = () => { P.dg.textcontext = $('pTc').value.trim(); mudou(); };
  $('pPre').oninput = () => { P.pre = $('pPre').value.trim() ? [$('pPre').value.trim()] : []; mudou(); };
  if ($('pInc')) $('pInc').oninput = () => { P.incExtra = $('pInc').value.split('\n').filter(l => l.trim()); mudou(); };
}
