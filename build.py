"""Junta os arquivos de src/ num único app/editor_easyxml.html (o editor roda num arquivo só, sem servidor)."""
from pathlib import Path
raiz = Path(__file__).parent
partes = sorted((raiz / 'src').glob('[0-9][0-9]_*'))
html = ''.join(p.read_text(encoding='utf-8') for p in partes)
(raiz / 'app' / 'editor_easyxml.html').write_text(html, encoding='utf-8')
print(f'app/editor_easyxml.html gerado a partir de {len(partes)} partes ({len(html):,} bytes)')
