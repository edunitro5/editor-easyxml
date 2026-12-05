' Editor Easy XML - abre o editor numa janela propria (sem barra de endereco nem abas)
Option Explicit
Dim sh, fso, pasta, html, url, nav, cand, i, args
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
html = pasta & "\editor_easyxml.html"
If Not fso.FileExists(html) Then
  MsgBox "Não encontrei o arquivo editor_easyxml.html nesta pasta:" & vbCrLf & pasta, vbExclamation, "Editor Easy XML"
  WScript.Quit 1
End If

url = "file:///" & Replace(Replace(Replace(html, "%", "%25"), "\", "/"), " ", "%20")
args = " --app=""" & url & """ --window-size=1440,900 --start-maximized"

' procura o Microsoft Edge (já vem no Windows 10/11) e, se não houver, o Google Chrome
cand = Array( _
  sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Google\Chrome\Application\chrome.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%") & "\Google\Chrome\Application\chrome.exe", _
  sh.ExpandEnvironmentStrings("%LocalAppData%") & "\Google\Chrome\Application\chrome.exe")
nav = ""
For i = 0 To UBound(cand)
  If fso.FileExists(cand(i)) Then nav = cand(i): Exit For
Next

If nav <> "" Then
  sh.Run """" & nav & """" & args, 1, False
Else
  ' último recurso: pede ao Windows para achar o Edge
  sh.Run "cmd /c start """" msedge" & args, 0, False
End If
