Set WshShell = CreateObject("WScript.Shell")
Set Fso = CreateObject("Scripting.FileSystemObject")
strPath = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))
WshShell.CurrentDirectory = strPath
WshShell.Environment("PROCESS")("ELECTRON_RUN_AS_NODE") = ""
exePath = strPath & "dist\win-unpacked\Scanner Bridge.exe"

If Fso.FileExists(exePath) Then
    WshShell.Run """" & exePath & """", 0, false
ElseIf Fso.FileExists("C:\Program Files\nodejs\node.exe") Then
    WshShell.Run """C:\Program Files\nodejs\node.exe"" server.js", 0, false
Else
    WshShell.Run "cmd /c node server.js", 0, false
End If
