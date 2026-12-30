' Starts the toggleable DSH topmost service without a console window.
' Finds the bundled pythonw.exe and runs topmost_server.py beside this script.
Option Explicit
Dim fso, sh, here, server, pythonw, runtimeRoot, folder, candidate, userProfile
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
here = fso.GetParentFolderName(WScript.ScriptFullName)
server = fso.BuildPath(here, "topmost_server.py")
If Not fso.FileExists(server) Then WScript.Quit 1

pythonw = ""
userProfile = sh.ExpandEnvironmentStrings("%USERPROFILE%")
runtimeRoot = fso.BuildPath(userProfile, ".dsh\dsh-runtimes")
If fso.FolderExists(runtimeRoot) Then
  For Each folder In fso.GetFolder(runtimeRoot).SubFolders
    candidate = fso.BuildPath(folder.Path, "dependencies\python\pythonw.exe")
    If fso.FileExists(candidate) Then
      pythonw = candidate
      Exit For
    End If
  Next
End If

If pythonw = "" Then
  candidate = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\python\pythonw.exe")
  If fso.FileExists(candidate) Then pythonw = candidate
End If
If pythonw = "" Then
  candidate = sh.ExpandEnvironmentStrings("%ProgramFiles%\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\python\pythonw.exe")
  If fso.FileExists(candidate) Then pythonw = candidate
End If
If pythonw = "" Then WScript.Quit 1

sh.Run """" & pythonw & """ """ & server & """", 0, False
