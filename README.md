<p align="center"><img src="docs/logo.png" alt="EH Tech Automation Works" width="260"></p>

# Editor Easy XML

Editor gráfico de telas **Easy XML** para comandos **SINUMERIK 808D / 828D / ONE** e de telas **.COM** (HMI Advanced do 840D clássico e Run MyScreens do SINUMERIK Operate).

Roda como um programa de Windows (janela própria do Edge, sem barra de endereço), sem instalação e sem internet.

## Instalação

1. Baixe o repositório (**Code → Download ZIP**) e copie a pasta `app` para um lugar fixo, por exemplo `C:\EditorEasyXML`.
2. Dê dois cliques em **`Criar atalho na area de trabalho.vbs`** — aparece o ícone *Editor Easy XML* na Área de Trabalho e no Menu Iniciar.
3. Abra pelo atalho.

Requisitos: Windows 10/11 com Microsoft Edge (ou Google Chrome).
Se o Windows bloquear o `.vbs`: botão direito → Propriedades → **Desbloquear**.

## O que ele faz

- **Telas Easy XML** (`xmldial.xml`) no padrão do *Programming Manual Easy XML* (828D / ONE) e do **Create MyScreens** da Siemens:
  menus e softkeys (incluindo `softkey_back/ok/cancel/accept`), campos (edit, readonly, combobox, itemlist, listbox),
  botões (checkbox, radiobutton, pushbutton, switch), indicadores (LED de bit do PLC, barra / arco / medidor com faixas de cor,
  gráfico de tendência), contêineres (group box, scroll area) e desenho (texto, retângulo, linha, elipse, arco, imagem).
- **Assistente de endereços**: parâmetros R, variáveis NC (`nck/...`), dados de máquina e de ajuste (`$MA_`, `$SC_`…), GUD,
  PLC (`DBX`, `DBW`, `M`, `I`, `Q`, simbólico do ONE) e acionamento (`drive/...`).
- **Abrir** `xmldial.xml` existentes (com os `<?include?>`), inclusive arquivos gerados pelo Create MyScreens;
  scripts (`op`, `if`, `while`, `timer`…) são preservados.
- **Exportar** em arquivo único ou pacote `.zip` com as imagens — pasta única (estilo 808D `f:\appl\`)
  ou estrutura `oem/sinumerik/hmi/appl` + `ico/ico640` (+ `slamconfig.ini` opcional).
- **Telas .COM** no formato do `ma_jog.com` (linhas com LEDs REC / INT / AVD), para HMI Advanced ou Run MyScreens.
- Validação ao vivo, verificação de sintaxe (Ctrl+Shift+R), edição direta do XML, desfazer/refazer,
  projeto salvo em `.json` e salvamento automático.

## Estrutura

| Pasta / arquivo | Conteúdo |
|---|---|
| `app/` | o programa pronto: `editor_easyxml.html`, lançador `.vbs`, ícone e LEIA-ME |
| `src/` | código-fonte dividido por módulo (layout, modelo, simulador, painéis, exportação, importação, imagens, interface, Create MyScreens, tela .COM) |
| `build.py` | junta `src/` em `app/editor_easyxml.html` |

Para alterar: edite os arquivos de `src/` e rode `python build.py`.

## Observações

- Recursos marcados como **828D/ONE** (pushbutton, switch, listbox, graphicbox, group box, scroll area, linha/elipse/arco,
  barras com `barstyle`) vêm do manual do 828D/ONE (SW 5.25); confirme no 808D antes de usar em produção.
- Os arquivos gerados devem sempre ser testados na máquina / no simulador antes de entrar em produção.
- SINUMERIK, Create MyScreens, Run MyScreens e Access MyMachine são marcas da Siemens AG. Este projeto não tem vínculo com a Siemens.

---

<p align="center"><img src="docs/logo.png" alt="EH Tech" width="90"><br>Desenvolvido por <b>EH Tech Automation Works</b> — assistência técnica em CNC e PLC Siemens<br><a href="https://www.instagram.com/ehtech_automationworks/">@ehtech_automationworks</a></p>
