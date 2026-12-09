; =============================================================================
; Beaver IM — Windows 安装包（NSIS）
; 源文件编码：UTF-8 | 编译：index.bat（makensis /INPUTCHARSET UTF8）
; 产物：output\beaver_<版本>.exe
; 安装目录与注册表键：beaver（ASCII）；桌面/开始菜单显示名：海狸
; =============================================================================

Unicode true

!define PRODUCT_DISPLAY_NAME "海狸"
!define PRODUCT_INSTALL_ID "beaver"
!define PRODUCT_VERSION ${VERSION}
!define RESOURCE_DIR ${RESOURCEDIR}
!define OUTPUT_DIR ${OUTPUTDIR}
!define PRODUCT_WEB_SITE "https://beaver-im.github.io/beaver-docs/"
!define PRODUCT_PROCESS_NAME "beaver"
!define PRODUCT_PUBLISHER "Beaver IM Team"

; 用户级安装：卸载项与「记住安装目录」写 HKCU
!define PRODUCT_ROOT_KEY "HKCU"
!define PRODUCT_REG_APP_KEY "Software\${PRODUCT_INSTALL_ID}"
!define PRODUCT_UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PRODUCT_INSTALL_ID}"

SetCompressor /SOLID lzma
!addincludedir .\include

!include "MUI2.nsh"
!include "beaver.nsh"

!define MUI_ABORTWARNING
!define MUI_UNICON "${NSISDIR}\Contrib\Graphics\Icons\modern-uninstall.ico"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "SimpChinese"

Name "${PRODUCT_DISPLAY_NAME} ${PRODUCT_VERSION}"
OutFile "${OUTPUT_DIR}"
InstallDir "$LOCALAPPDATA\Programs\${PRODUCT_INSTALL_ID}"
InstallDirRegKey ${PRODUCT_ROOT_KEY} "${PRODUCT_REG_APP_KEY}" ""
ShowInstDetails show
ShowUnInstDetails show

VIProductVersion ${PRODUCT_VERSION}
VIAddVersionKey /LANG=2052 ProductName "${PRODUCT_DISPLAY_NAME}"
VIAddVersionKey /LANG=2052 FileDescription "${PRODUCT_DISPLAY_NAME}"
VIAddVersionKey /LANG=2052 CompanyName "${PRODUCT_PUBLISHER}"
VIAddVersionKey /LANG=2052 FileVersion "${PRODUCT_VERSION}"
VIAddVersionKey /LANG=2052 LegalCopyright "Copyright (c) Beaver IM Team"

RequestExecutionLevel user

Section "MainSection" SEC01
  SetOutPath "$INSTDIR"
  !insertmacro INSTALL_BEAVER $INSTDIR ${RESOURCE_DIR}

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateShortcut "$DESKTOP\${PRODUCT_DISPLAY_NAME}.lnk" "$INSTDIR\${PRODUCT_PROCESS_NAME}.exe" "" "$INSTDIR\${PRODUCT_PROCESS_NAME}.exe" 0
  CreateDirectory "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}"
  CreateShortcut "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}\${PRODUCT_DISPLAY_NAME}.lnk" "$INSTDIR\${PRODUCT_PROCESS_NAME}.exe" "" "$INSTDIR\${PRODUCT_PROCESS_NAME}.exe" 0
  CreateShortcut "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}\卸载 ${PRODUCT_DISPLAY_NAME}.lnk" "$INSTDIR\Uninstall.exe"

  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_REG_APP_KEY}" "" "$INSTDIR"
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "DisplayName" "${PRODUCT_DISPLAY_NAME} ${PRODUCT_VERSION}"
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "UninstallString" "$\"$INSTDIR\Uninstall.exe$\""
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "DisplayIcon" "$INSTDIR\${PRODUCT_PROCESS_NAME}.exe"
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "DisplayVersion" "${PRODUCT_VERSION}"
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "Publisher" "${PRODUCT_PUBLISHER}"
  WriteRegStr ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "URLInfoAbout" "${PRODUCT_WEB_SITE}"
  WriteRegDWORD ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "NoModify" 1
  WriteRegDWORD ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}" "NoRepair" 1
SectionEnd

Section Uninstall
  SetRegView 64
  !insertmacro UNINSTALL_BEAVER $INSTDIR
  DeleteRegKey ${PRODUCT_ROOT_KEY} "${PRODUCT_UNINST_KEY}"
  DeleteRegKey ${PRODUCT_ROOT_KEY} "${PRODUCT_REG_APP_KEY}"

  Delete "$DESKTOP\${PRODUCT_DISPLAY_NAME}.lnk"
  Delete "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}\${PRODUCT_DISPLAY_NAME}.lnk"
  Delete "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}\卸载 ${PRODUCT_DISPLAY_NAME}.lnk"
  RMDir "$SMPROGRAMS\${PRODUCT_DISPLAY_NAME}"
SectionEnd