!ifndef _BEAVER_INSTALL_NSH_
!define _BEAVER_INSTALL_NSH_

; resource_path 即 release\win-unpacked：编译期整包打进安装程序，安装时解到 $INSTDIR（与绿包一致）
!macro INSTALL_BEAVER install_path resource_path
  SetOutPath "${install_path}"
  File /r "${resource_path}\*"
!macroend

!macro UNINSTALL_BEAVER install_path
  RMDir /r "${install_path}"
!macroend

!endif