@REM ----------------------------------------------------------------------------
@REM Maven Wrapper script for Windows
@REM ----------------------------------------------------------------------------
@echo off
setlocal

set "MAVEN_PROJECTBASEDIR=%~dp0"
@REM Remove trailing backslash to avoid breaking quoted args (e.g. "...Backend\")
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set "MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%"

set "WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
set "WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.properties"

if not exist "%WRAPPER_JAR%" (
  echo Maven wrapper jar not found: %WRAPPER_JAR%
  echo Please download it or run the setup step.
  exit /b 1
)

if not exist "%WRAPPER_PROPERTIES%" (
  echo Maven wrapper properties not found: %WRAPPER_PROPERTIES%
  exit /b 1
)

set MAVEN_WRAPPER_MAIN=org.apache.maven.wrapper.MavenWrapperMain
set MAVEN_WRAPPER_LAUNCHER=%WRAPPER_JAR%

set "JAVA_EXE=java"
if defined JAVA_HOME set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"

if defined JAVA_HOME (
  "%JAVA_EXE%" -classpath "%MAVEN_WRAPPER_LAUNCHER%" -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECTBASEDIR%" %MAVEN_WRAPPER_MAIN% %*
) else (
  java -classpath "%MAVEN_WRAPPER_LAUNCHER%" -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECTBASEDIR%" %MAVEN_WRAPPER_MAIN% %*
)

endlocal
