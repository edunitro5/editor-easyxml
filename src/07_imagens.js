
// =====================================================================
//  IMAGENS DO PROJETO — os arquivos ficam guardados no projeto e vão
//  no pacote exportado, para copiar para o comando junto com o XML
// =====================================================================
const IMG_CAMPOS = { img: ['file'], pushbutton: ['picture'], progressbar: ['bgpic'] };
const baseImg = s => String(s || '').trim().split(/[\\/]/).pop().toLowerCase();
const nomeSeguro = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9._-]+/g, '_').replace(/_+/g, '_');
const caminhoImg = nome => (P.imgPasta ?? 'f:/appl/') + nome;
const imgDe = ref => { const b = baseImg(ref); return b && P.imgs ? P.imgs[b] : null; };

// onde cada imagem é usada: nome -> [{tela, el, campo}]
function imgsUsadas() {
  const u = {};
  P.telas.forEach(t => t.els.forEach(e => (IMG_CAMPOS[e.t] || []).forEach(k => {
    const v = e.v[k]; if (!v || /\$/.test(v)) return;
    const b = baseImg(v); (u[b] = u[b] || []).push({ t, e, k });
  })));
  return u;
}

function dataURLbytes(d) {
  const b64 = d.slice(d.indexOf(',') + 1), s = atob(b64), o = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  return o;
}
function bytesDataURL(b, mime) {
  let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return `data:${mime};base64,` + btoa(s);
}
// BMP 24 bits (sem compressão), o formato mais compatível com HMIs antigos
function bmp24(cv) {
  const w = cv.width, h = cv.height, px = cv.getContext('2d').getImageData(0, 0, w, h).data;
  const lin = Math.ceil(w * 3 / 4) * 4, tam = 54 + lin * h, b = new Uint8Array(tam), dv = new DataView(b.buffer);
  b[0] = 66; b[1] = 77; dv.setUint32(2, tam, true); dv.setUint32(10, 54, true);
  dv.setUint32(14, 40, true); dv.setInt32(18, w, true); dv.setInt32(22, h, true); dv.setUint16(26, 1, true); dv.setUint16(28, 24, true);
  dv.setUint32(34, lin * h, true); dv.setInt32(38, 2835, true); dv.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) {
    let o = 54 + (h - 1 - y) * lin;
    for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; b[o++] = px[i + 2]; b[o++] = px[i + 1]; b[o++] = px[i]; }
  }
  return b;
}
function carregarImgEl(src) {
  return new Promise((ok, falha) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => falha(new Error('formato não reconhecido')); im.src = src; });
}
// lê um arquivo e devolve {nome, d, w, h, kb}; fmt: orig | bmp | png
async function prepararImagem(file, fmt, manterNome) {
  const orig = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });
  let nome = nomeSeguro(file.name), ext = (/\.([a-z0-9]+)$/.exec(nome) || [])[1] || '';
  const base = nome.replace(/\.[a-z0-9]+$/, '') || 'imagem';
  let d = orig, w = 0, h = 0;
  try {
    const im = await carregarImgEl(orig); w = im.naturalWidth; h = im.naturalHeight;
    if (!manterNome && (fmt === 'bmp' || fmt === 'png') && ext !== fmt) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d'); if (fmt === 'bmp') { cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, w, h); } cx.drawImage(im, 0, 0);
      d = fmt === 'bmp' ? bytesDataURL(bmp24(cv), 'image/bmp') : cv.toDataURL('image/png');
      nome = base + '.' + fmt;
    }
  } catch (err) { /* não decodificou: guarda o arquivo como está */ }
  return { nome, d, w, h, kb: Math.round(dataURLbytes(d).length / 1024) };
}

// botão 📁 nos campos de imagem do painel Elemento
let alvoImg = null;
function escolherImg(k) { alvoImg = { id: selId, k }; $('fImgEl').click(); }
$('fImgEl').onchange = async ev => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f || !alvoImg) return;
  const e = tela().els.find(x => x.id === alvoImg.id); if (!e) return;
  const im = await prepararImagem(f, P.imgFmt || 'orig');
  P.imgs[im.nome] = { d: im.d, w: im.w, h: im.h, kb: im.kb };
  e.v[alvoImg.k] = caminhoImg(im.nome);
  if (e.t === 'img' && im.w && im.h) {
    const f2 = Math.min(1, 600 / im.w, 440 / im.h);
    e.v.w = Math.round(im.w * f2); e.v.h = Math.round(im.h * f2);
  }
  mudou(true); painelProj();
  toast(`Imagem "${im.nome}" guardada no projeto (${im.w}×${im.h}, ${im.kb} KB).`, 3000);
};
// adicionar várias de uma vez (Projeto): mantém o nome se o XML já usa esse nome
$('fImg').onchange = async ev => {
  const fs = [...ev.target.files]; ev.target.value = ''; if (!fs.length) return;
  const usadas = imgsUsadas(); let n = 0;
  for (const f of fs) {
    const im = await prepararImagem(f, P.imgFmt || 'orig', !!usadas[nomeSeguro(f.name)]);
    P.imgs[im.nome] = { d: im.d, w: im.w, h: im.h, kb: im.kb }; n++;
  }
  mudou(); painelProj(); toast(`${n} imagem(ns) adicionada(s) ao projeto.`);
};
async function removerImg(nome) {
  const u = imgsUsadas()[nome];
  if (u && !await dlgConfirm(`"${nome}" é usada em ${u.length} elemento(s). Remover o arquivo do projeto mesmo assim?`, 'Remover', 'Cancelar', 'Remover imagem')) return;
  delete P.imgs[nome]; mudou(); painelProj(); if (selId) painelEl();
}
function baixarImg(nome) { const im = P.imgs[nome]; if (im) baixar(nome, new Blob([dataURLbytes(im.d)])); }

function imagensHTML() {
  const u = imgsUsadas(), nomes = Object.keys(P.imgs).sort();
  const faltam = Object.keys(u).filter(n => !P.imgs[n]);
  const lista = nomes.map(n => {
    const im = P.imgs[n], q = (u[n] || []).length;
    return `<li style="cursor:default"><img src="${im.d}" style="width:34px;height:26px;object-fit:contain;background:#fff;border:1px solid var(--bd);flex:none">
      <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis"><b>${esc(n)}</b><br><span style="color:var(--mut)">${im.w}×${im.h} · ${im.kb} KB · ${q ? 'usada ' + q + '×' : 'não usada nas telas'}</span></span>
      <button class="sm" title="Baixar" onclick="baixarImg('${esc(n)}')">⬇</button><button class="sm" title="Remover do projeto" onclick="removerImg('${esc(n)}')">✕</button></li>`;
  }).join('');
  return `<h3>Imagens do projeto</h3>
    <div class="dica">O arquivo de cada figura fica guardado no projeto e vai junto no pacote exportado, para copiar para o comando na mesma pasta do xmldial.xml.</div>
    <div class="g2">
      <div><label>Ao adicionar, converter para</label><select id="pImgFmt"><option value="orig">manter o formato</option><option value="bmp">BMP 24 bits</option><option value="png">PNG</option></select></div>
      <div><label>Caminho usado no XML</label><input id="pImgPasta" value="${esc(P.imgPasta ?? 'f:/appl/')}" placeholder="vazio = só o nome"></div>
    </div>
    <ul class="outline" style="margin-top:6px">${lista || '<li class="dica">Nenhuma imagem no projeto. Use 📁 no elemento Imagem ou o botão abaixo.</li>'}</ul>
    ${faltam.length ? `<div class="aviso">Usadas nas telas mas sem arquivo no projeto: ${faltam.map(esc).join(', ')}. Adicione-as (mesmo nome) para irem no pacote.</div>` : ''}
    <div class="btns"><button onclick="$('fImg').click()">+ Adicionar imagens…</button><button onclick="baixarSoImagens()" ${nomes.length ? '' : 'disabled'}>⬇ Só as imagens (.zip)</button></div>`;
}
function ligarImagensProj() {
  $('pImgFmt').value = P.imgFmt || 'orig';
  $('pImgFmt').onchange = () => { P.imgFmt = $('pImgFmt').value; salvarLocal(); };
  $('pImgPasta').onchange = () => { trocarPastaImg($('pImgPasta').value.trim()); mudou(); painelProj(); };
}
function arquivosImagens() { return Object.keys(P.imgs).sort().map(n => ({ name: n, bytes: dataURLbytes(P.imgs[n].d) })); }
function baixarSoImagens() {
  const a = arquivosImagens(); if (!a.length) return;
  baixar('imagens_easyxml.zip', zipStore(a));
}
