' Mo ung dung ma khong hien cua so terminal. Dung bang Dung-ung-dung.bat.
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
If Not fso.FolderExists(dir & "\node_modules") Then
  ' Lan dau can cai thu vien: dung ban co cua so de thay tien trinh.
  sh.Run """" & dir & "\Mo-ung-dung.bat""", 1, False
Else
  sh.Run "cmd /c cd /d """ & dir & """ && node scripts\start.mjs --hidden", 0, False
End If
