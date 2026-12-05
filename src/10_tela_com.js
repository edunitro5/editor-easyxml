
// =====================================================================
//  TELA .COM (HMI Advanced / 840D clássico) — modelo ma_jog.com
// =====================================================================
const p2 = n => String(n).padStart(2, '0'), p3 = n => String(Math.round(n)).padStart(3, '0');
const noQ = s => String(s ?? '').replace(/["\r\n]/g, '');
const plcAddr = r => { const m = /^plc\/(.+)$/i.exec(r || ''); return m ? m[1].toUpperCase() : null; };
function somaBit(a, n) {
  const m = /^([A-Za-z]+(?:\d+\.DBX)?)(\d+)\.([0-7])$/i.exec((a || '').trim()); if (!m) return null;
  const t = +m[2] * 8 + +m[3] + n; return m[1].toUpperCase() + Math.floor(t / 8) + '.' + (t % 8);
}
function ledPng(k) {
  try {
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 18; const g = cv.getContext('2d'); if (!g) return null;
    const cor = { ap: '#8a9099', am: '#FFC000', vd: '#00B000', az: '#2060E0' }[k] || '#888';
    g.beginPath(); g.arc(12, 9, 7, 0, Math.PI * 2); g.fillStyle = cor; g.fill(); g.lineWidth = 1; g.strokeStyle = '#333'; g.stroke();
    g.beginPath(); g.arc(10, 7, 2.2, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
    return dataURLbytes(cv.toDataURL('image/png'));
  } catch (e) { return null; }
}
function leiaMeCom(arq) {
  const jog = /^ma_(jog|auto|mda)\.com$/i.test(arq);
  return ['Tela .com para SINUMERIK Operate (Run MyScreens)', '',
    'Copie a pasta "oem" para o comando mantendo as subpastas:',
    `  oem/sinumerik/hmi/proj/${arq}`, '  oem/sinumerik/hmi/ico/ico640/  (imagens PNG dos LEDs e do fundo)', '',
    jog ? `"${arq}" é um arquivo de softkeys de partida da área Máquina, já previsto no easyscreen.ini padrão.`
        : 'Registre o arquivo no easyscreen.ini (copie de siemens/.../cfg para oem/sinumerik/hmi/cfg e edite), por exemplo:',
    ...(jog ? [] : [`  StartFile28 = area := AreaDiagnosis, dialog:= SlDgDialog, menu := DgGlobalHu, startfile := ${arq}`,
      '  (escolha a área e uma softkey livre conforme o modelo do easyscreen.ini)']), '',
    'O arquivo está em UTF-8, como o manual Run MyScreens exige. Reinicie a HMI depois de copiar.', ''].join('\r\n');
}
function comDe(t) {
  if (!t.com) t.com = { nome: t.nome.toUpperCase(), arq: t.nome.toLowerCase() + '.com', titulo: (t.titulo || '').toUpperCase(), bmp: t.nome.toLowerCase() + '.bmp', soft: 'COMANDOS%nMANUAIS', tela: 'MW400', linha: 'MW402', end: 'M404.0', n: 9 };
  return t.com;
}
function painelCom() {
  const t = tela(), c = comDe(t), pane = $('pane-com');
  const op = c.destino === 'operate';
  pane.innerHTML = `<h3>Tela .COM</h3>
    <div class="dica">Telas .com no formato do ma_jog.com: linhas com descrição + LEDs REC / INT / AVD ligados a bits do PLC. Exporta a <b>tela ativa</b>.</div>
    <label>Destino do .com</label><select id="comDest"><option value="hmiadv" ${op ? '' : 'selected'}>HMI Advanced (840D clássico) — Latin-1, imagens .bmp</option><option value="operate" ${op ? 'selected' : ''}>SINUMERIK Operate — Run MyScreens (840D sl / 828D / ONE)</option></select>
    <div class="dica">${op ? 'Run MyScreens: arquivo em UTF-8, imagens PNG em oem/sinumerik/hmi/ico/ico640, .com em oem/sinumerik/hmi/proj. Sai um .zip com essa estrutura e os LEDs em PNG.' : 'HMI Advanced: arquivo único em Latin-1 com CR/LF, LEDs led_ap/am/vd/az.bmp já existentes na máquina.'}</div>
    <div class="btns"><button class="pri" onclick="abrirComDlg()">Abrir .com existente…</button></div>
    <div class="g2">
      <div><label>Nome do menu (//M)</label><input data-c="nome" value="${esc(c.nome)}"></div>
      <div><label>Arquivo</label><input data-c="arq" value="${esc(c.arq)}"></div>
      <div class="full"><label>Título da tela</label><input data-c="titulo" value="${esc(c.titulo)}"></div>
      <div><label>Imagem de fundo</label><input data-c="bmp" value="${esc(c.bmp)}"></div>
      <div><label>Softkey de entrada (HS8)</label><input data-c="soft" value="${esc(c.soft)}"></div>
      <div><label>Var. TELA (PLC)</label><input data-c="tela" value="${esc(c.tela)}"></div>
      <div><label>Var. LINHA (PLC)</label><input data-c="linha" value="${esc(c.linha)}"></div>
      <div><label>Próximo endereço de LED</label><input data-c="end" value="${esc(c.end)}"></div>
      <div><label>Nº de linhas (modelo)</label><input data-c="n" value="${esc(c.n)}"></div>
    </div>
    <div class="btns"><button onclick="gerarTelaModelo()">Gerar tela modelo</button><button onclick="addLinhaLeds()">+ Linha de LEDs</button></div>
    <div class="btns"><button class="pri" onclick="exportarCOM()">Exportar .com (tela ativa)…</button></div>
    <div class="dica">Cada linha = texto (VARnn) + LEDs REC (amarelo), INT (verde), AVD (azul) em bits sequenciais. Até 15 linhas (Y ≤ 440). LEDs desligados no original (;DEF) ficam desligados.</div>`;
  $('comDest').onchange = () => { c.destino = $('comDest').value; if (c.destino === 'operate' && /\.bmp$/i.test(c.bmp)) c.bmp = c.bmp.replace(/\.bmp$/i, '.png'); if (c.destino !== 'operate' && /\.png$/i.test(c.bmp)) c.bmp = c.bmp.replace(/\.png$/i, '.bmp'); salvarLocal(); painelCom(); };
  pane.querySelectorAll('[data-c]').forEach(i => i.addEventListener('input', () => { c[i.dataset.c] = i.value; salvarLocal(); }));
}
function addLinhaLeds(desc) {
  const t = tela(), c = comDe(t);
  if (t.soMenu) { toast('Aba só menu.'); return false; }
  const ys = t.els.filter(e => e.com && e.com.grp).map(e => e.v.y);
  const y = ys.length ? Math.max(...ys) + 25 : 90;
  if (y > 440) { alert('Sem espaço: a tela .COM comporta até 15 linhas (Y ≤ 440).'); return false; }
  let end = (c.end || '').trim(); const grp = novoId('g');
  t.els.push(Object.assign(novoEl('text', { text: typeof desc === 'string' ? desc : 'NOVA LINHA', x: 60, y }), { com: { linha: true, grp } }));
  [['REC', 'am', 430], ['INT', 'vd', 470], ['AVD', 'az', 510]].forEach(([papel, cor, x]) => {
    const e = novoEl('led', { x, y, size: 16, refvar: end ? 'plc/' + end : '', ledcor: cor });
    e.com = { grp, papel, on: true }; t.els.push(e);
    end = (end && somaBit(end, 1)) || '';
  });
  c.end = end; painelCom(); mudou(); return true;
}
async function gerarTelaModelo() {
  const t = tela(), c = comDe(t), n = Math.max(1, Math.min(15, +c.n || 1));
  if (t.els.length && !await dlgConfirm('Adicionar o modelo aos elementos que já existem nesta tela?', 'Adicionar', 'Cancelar', 'Tela modelo')) return;
  [['SEL', 10], ['DESCRICAO', 60], ['REC', 425], ['INT', 465], ['AVD', 505]].forEach(([l, x]) => t.els.push(Object.assign(novoEl('text', { text: l, x, y: 65 }), { com: { tit: true } })));
  for (let i = 1; i <= n; i++) if (!addLinhaLeds('LINHA ' + i)) break;
  selId = null; mudou(true);
}
function exportarCOM() {
  const ledsUsados = new Set(), op = comDe(tela()).destino === 'operate', ext = op ? 'png' : 'bmp';
  const t = tela(), c = comDe(t), v = k => noQ(c[k]).trim(), nome = v('nome') || t.nome.toUpperCase(), eol = '\r\n';
  const el = t.els.filter(e => e.t !== 'raw').slice().sort((a, b) => posDe(a)[1] - posDe(b)[1] || posDe(a)[0] - posDe(b)[0]);
  const T6 = '\t'.repeat(6), T5 = '\t'.repeat(5), avisos = [], L = [];
  const rows = el.filter(e => e.t === 'text' && e.com && e.com.linha);
  const nnDe = {}; rows.forEach((e, i) => nnDe[e.com.grp] = p2(i + 1));
  const defLed = (e, nm) => {
    const ad = plcAddr(e.v.refvar);
    if (!ad) { avisos.push(`LED "${e.v.name}" sem endereço PLC (plc/...) — ignorado`); return; }
    if (!['am', 'vd', 'az'].includes(e.v.ledcor)) avisos.push(`LED ${nm}: cor ${e.v.ledcor} não tem bitmap no modelo .com — usado led_vd`);
    const cor = ['am', 'vd', 'az'].includes(e.v.ledcor) ? e.v.ledcor : 'vd', on = !(e.com && e.com.on === false);
    if (on) ledsUsados.add(cor);
    L.push(`${on ? '' : ';'}DEF ${nm}=(B/*0="\\\\led_ap.${ext}",1="\\\\led_${cor}.${ext}"///WR1,ac6,fs1//"${ad}"//${T5}${p3(e.v.x)},${p3(e.v.y)},024,018/01,10)`);
  };
  let nT = 0, nF = 0;
  el.forEach(e => {
    if (e.t === 'text' && e.com && e.com.linha) {
      const nn = nnDe[e.com.grp];
      L.push(';', `DEF VAR${nn}=(C///,"${noQ(e.v.text)}",,""/WR3,ac3,,fs1///${T6}${p3(e.v.x)},${p3(e.v.y)},400,014/\t010,${p3(e.v.y)},040,014/01,10)`);
      el.filter(l => l.t === 'led' && l.com && l.com.grp === e.com.grp).forEach(l => defLed(l, (l.com.papel || 'LED') + nn));
    } else if (e.t === 'text') {
      L.push(`DEF TIT${++nT}=(C///,"${noQ(e.v.text)}",,""/WR0,ac3,,fs1///${T6}${p3(e.v.x)},${p3(e.v.y)},100,014/\t000,${p3(e.v.y)},000,000/01,10)`);
    } else if (e.t === 'led') {
      if (e.com && e.com.grp && nnDe[e.com.grp]) return;
      defLed(e, 'LED' + p2(++nF));
    } else avisos.push(`"${e.v.name || TIPOS[e.t].n}" (${e.t}) não exportado: no .COM só há modelo para Texto e LED`);
  });
  const sk = [], pr = [];
  for (let p = 1; p <= 16; p++) {
    const k = p <= 8 ? 'HS' + p : 'VS' + (p - 8), s = t.sk[p];
    if (s && s.cap) {
      sk.push(` ${k}=("${noQ(s.cap)}",ac7,se1)`);
      const d = P.telas.find(x => x.id === s.dest), dn = d ? (d.com ? d.com.nome : d.nome.toUpperCase()) : noQ(s.dest).toUpperCase();
      pr.push(`PRESS(${k})`, s.act === 'back' ? ' EXIT' : ` LM("${dn}","${(d && d.com ? d.com.arq : dn.toLowerCase() + '.com')}")`, 'END_PRESS', ';');
    } else sk.push(` ${k}=("")`);
  }
  const out = [`; Tela........: ${nome}`, `; Gerado pelo Editor Easy XML v7 (${op ? 'SINUMERIK Operate / Run MyScreens' : 'HMI Advanced'})`, ';', '//S(Start)', ';', `HS8=("${v('soft')}",ac7,se1)`, ';', 'PRESS(HS8)', ` LM("${nome}")`, 'END_PRESS', ';', '//END', ';',
    `//M(${nome}/"${v('titulo')}"/"${v('bmp')}")`, ';', ';', ';***** ÁREA DE DEFINIÇÃO DE VARIÁVEIS *****', ';', ';'];
  if (rows.length) out.push(`DEF TELA=(I////WR0//"${v('tela')}"///)`, `DEF LINHA=(I////WR0//"${v('linha')}"///)`, ';');
  out.push(...L, ';', ';***** ÁREA DE DEFINIÇÃO DE SOFTKEYS *****', ';', ...sk, ';', ';', ';***** ÁREA DE EXECUÇÃO DAS SOFTKEYS *****', ';', ';', ...pr);
  if (rows.length) {
    out.push(';', ';=======================', '; ÁREA FOCUS', ';=======================', ';', 'FOCUS', '\tTELA.VAL=1', '');
    rows.forEach((_, i) => { const n = p2(i + 1); out.push(`\tIF FOC=="VAR${n}"`, `\t\tLINHA.VAL=${i + 1}`, `\t\tVAR${n}.VAL=">"`, '\tELSE', `\t\tVAR${n}.VAL=""`, '\tENDIF'); if (i < rows.length - 1) out.push(''); });
    out.push('END_FOCUS', ';', ';=======================', '; ZERA NÚMERO DA TELA', ';=======================', ';', 'UNLOAD', '\tTELA.VAL=0', '\tLINHA.VAL=0', 'END_UNLOAD');
  }
  out.push(';', '//END', '');
  const arqNome = (v('arq') || nome.toLowerCase() + '.com').toLowerCase();
  if (!op) baixar(arqNome, new Blob([bytesLatin1(out.join(eol))], { type: 'application/octet-stream' }));
  else {
    const Z = [{ name: 'oem/sinumerik/hmi/proj/' + arqNome, bytes: new TextEncoder().encode(out.join(eol)) }];
    if (ledsUsados.size) ['ap', ...ledsUsados].forEach(k => { const b = ledPng(k); if (b) Z.push({ name: 'oem/sinumerik/hmi/ico/ico640/led_' + k + '.png', bytes: b }); });
    const fundo = P.imgs[baseImg(v('bmp'))]; if (fundo) Z.push({ name: 'oem/sinumerik/hmi/ico/ico640/' + baseImg(v('bmp')), bytes: dataURLbytes(fundo.d) });
    else if (v('bmp')) avisos.push(`Imagem de fundo "${v('bmp')}" não está em Projeto → Imagens do projeto: copie-a você para oem/sinumerik/hmi/ico/ico640`);
    Z.push({ name: 'LEIA-ME.txt', bytes: bytesLatin1(leiaMeCom(arqNome)) });
    baixar(arqNome.replace(/\.com$/, '') + '_runmyscreens.zip', zipStore(Z));
  }
  if (avisos.length) alert('Arquivo .com gerado, com avisos:\n\n- ' + avisos.join('\n- '));
}
function importarCOM(txt, arq) {
  const L = txt.split(/\r?\n/), mi = L.findIndex(l => /^\/\/M\(/.test(l));
  const mm = mi >= 0 && /^\/\/M\(([^\/]*)\/"([^"]*)"\/"([^"]*)"\)/.exec(L[mi]);
  if (!mm) { alert('Não encontrei a linha //M(nome/"título"/"bmp") neste arquivo .com.'); return; }
  const ent = L.slice(0, mi).map(l => /^\s*HS\d+=\("([^"]+)"/.exec(l)).find(Boolean);
  const t = telaNova(mm[1].toLowerCase(), mm[2], '');
  t.com = { nome: mm[1], arq, titulo: mm[2], bmp: mm[3], soft: ent ? ent[1] : '', tela: 'MW400', linha: 'MW402', end: '', n: 9 };
  const grp = {}, defs = [], avisos = [];
  L.slice(mi).forEach(l => { const m = /^\s*(;?)\s*DEF\s+(\w+)\s*=\s*\((.*)\)\s*$/i.exec(l); if (m) defs.push([m[2].toUpperCase(), m[3], !m[1]]); });
  const pos = b => { const m = /(\d{3}),(\d{3}),\d{3},\d{3}/.exec(b); return m ? [+m[1], +m[2]] : [30, 45]; };
  defs.forEach(([n]) => { const m = /^VAR(\d+)$/.exec(n); if (m) grp[m[1]] = novoId('g'); });
  defs.forEach(([n, b, ativo]) => {
    const [x, y] = pos(b), tx = /^C\/\/\/,"([^"]*)"/.exec(b), ad = /fs1\/\/"([^"]*)"/.exec(b);
    if (tx && ativo) { const vn = /^VAR(\d+)$/.exec(n); const e = novoEl('text', { text: tx[1], x, y }); e.com = vn ? { linha: true, grp: grp[vn[1]] } : { tit: true }; t.els.push(e); }
    else if (/^B/.test(b)) {
      const cor = /1="[^"]*led_([a-z]+)\.bmp"/i.exec(b), pm = /^(REC|INT|AVD)(\d+)$/.exec(n);
      const e = novoEl('led', { x, y, size: 16, refvar: ad ? 'plc/' + ad[1].toLowerCase() : '', ledcor: cor && LEDHEX[cor[1].toLowerCase()] ? cor[1].toLowerCase() : 'vd' });
      e.com = { grp: pm ? grp[pm[2]] : undefined, papel: pm ? pm[1] : undefined, on: ativo }; t.els.push(e);
    } else if ((n === 'TELA' || n === 'LINHA') && ativo) { const pv = /\/\/"([^"]+)"/.exec(b); if (pv) t.com[n.toLowerCase()] = pv[1]; }
    else if (ativo && !tx) avisos.push(n + ' (tipo ' + b[0] + ') não suportado — ignorado');
  });
  let cur = null;
  L.slice(mi).forEach(l => {
    let m;
    if ((m = /^\s*(HS|VS)(\d)=\("([^"]*)"/.exec(l)) && m[3]) t.sk[m[1] === 'HS' ? +m[2] : +m[2] + 8] = { cap: m[3], act: 'nav', dest: '', msg: '', raw: [], xa: '' };
    if ((m = /^\s*PRESS\((HS|VS)(\d)\)/.exec(l))) cur = m[1] === 'HS' ? +m[2] : +m[2] + 8;
    else if (/^\s*END_PRESS/.test(l)) cur = null;
    else if (cur && t.sk[cur]) { if ((m = /^\s*LM\("([^"]*)"/.exec(l))) t.sk[cur].dest = m[1].toLowerCase(); else if (/^\s*EXIT\b/i.test(l)) t.sk[cur].act = 'back'; }
  });
  // nomes únicos para os LEDs (rec01, int01, avd01… como no .com)
  const nGrp = {}; Object.entries(grp).forEach(([nn, g]) => nGrp[g] = nn);
  let nl = 0;
  t.els.filter(e => e.t === 'led').forEach(e => { e.v.name = e.com && e.com.papel && nGrp[e.com.grp] ? e.com.papel.toLowerCase() + nGrp[e.com.grp] : 'led' + p2(++nl); });
  const ls = t.els.filter(e => e.t === 'led' && plcAddr(e.v.refvar));
  t.com.end = ls.length ? (somaBit(plcAddr(ls[ls.length - 1].v.refvar), 1) || '') : 'M404.0';
  t.semMenu = false; if (P.telas.some(x => x.nome === t.nome)) t.nome += '_com';
  t.menu = t.nome + '_menu';
  P.telas.push(t); telaId = t.id; selId = null; tudo(); gravarHist();
  const desl = t.els.filter(e => e.com && e.com.on === false).length;
  if (desl) avisos.push(`${desl} LED(s) desligados (;DEF) no original: aparecem na tela e continuam comentados no .com exportado`);
  if (avisos.length) alert('Importado com avisos:\n\n- ' + avisos.join('\n- ')); else toast('Tela .COM importada.');
}
$('fCom').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; const b = new Uint8Array(await f.arrayBuffer()); ev.target.value = ''; let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); importarCOM(s, f.name); aba('com'); };

// =====================================================================
//  INÍCIO
// =====================================================================
(function iniciar() {
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem('easyxml_v7') || 'null'); } catch (e) { salvo = null; }
  P = salvo && salvo.v === 7 && Array.isArray(salvo.telas) && salvo.telas.length ? salvo : projetoNovo();
  P.imgs = P.imgs || {}; if (P.imgFmt === undefined) P.imgFmt = 'bmp'; if (P.imgPasta === undefined) P.imgPasta = 'f:/appl/';
  ajustarUid();
  telaId = P.telas[0].id;
  montarMenubar(); montarPaleta();
  tudo(); gravarHist(); montarToolbar(); atualizarTitulo();
  if (salvo === P) toast('Último projeto restaurado. Arquivo → Novo projeto para começar do zero.', 3500);
})();
</script>
</body>
</html>
