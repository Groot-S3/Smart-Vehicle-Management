@echo off
setlocal
set "SCRIPT_DIR=%~dp0"
set "MAVEN_PORTABLE=%SCRIPT_DIR%..\.tools\apache-maven-3.9.9\bin\mvn.cmd"

if exist "%MAVEN_PORTABLE%" (
    call "%MAVEN_PORTABLE%" %*
) else (
    mvn %*
)
endlocal
