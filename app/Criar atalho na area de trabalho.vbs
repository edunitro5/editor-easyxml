' Cria o atalho "Editor Easy XML" na Área de Trabalho e no Menu Iniciar, com o ícone do editor
Option Explicit
Dim sh, fso, pasta, destinos, d, lnk
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
destinos = Array(sh.SpecialFolders("Desktop"), sh.SpecialFolders("Programs"))
For Each d In destinos
  Set lnk = sh.CreateShortcut(d & "\Editor Easy XML.lnk")
  lnk.TargetPath = sh.ExpandEnvironmentStrings("%WINDIR%") & "\System32\wscript.exe"
  lnk.Arguments = """" & pasta & "\Abrir Editor Easy XML.vbs"""
  lnk.WorkingDirectory = pasta
  lnk.IconLocation = pasta & "\editor_easyxml.ico,0"
  lnk.Description = "Editor de telas Easy XML para SINUMERIK"
  lnk.Save
Next
MsgBox "Atalho ""Editor Easy XML"" criado na Área de Trabalho e no Menu Iniciar." & vbCrLf & vbCrLf & _
  "Não mova esta pasta depois de criar o atalho (ou rode este arquivo de novo).", vbInformation, "Editor Easy XML"
