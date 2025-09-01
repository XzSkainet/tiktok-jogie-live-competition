@echo off
title TikTok Live Gift Competition
cls
echo ================================================
echo    TikTok Live Gift Competition - Startup
echo ================================================
echo.

:: Cambiar al directorio del bat
cd /d "%~dp0"

echo Directorio actual: %CD%
echo.

:: Verificar Node.js
echo [1/4] Verificando Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo.
    echo ===== NODE.JS NO ENCONTRADO =====
    echo.
    echo Necesitas instalar Node.js manualmente:
    echo.
    echo 1. Ve a: https://nodejs.org
    echo 2. Descarga la version LTS ^(Long Term Support^)
    echo 3. Ejecuta el instalador con opciones por defecto
    echo 4. Reinicia tu PC
    echo 5. Ejecuta este .bat de nuevo
    echo.
    echo Presiona ENTER para abrir nodejs.org...
    pause >nul
    start https://nodejs.org
    echo.
    echo Despues de instalar Node.js, presiona cualquier tecla para continuar...
    pause >nul
    :: Reintentar
    where node >nul 2>&1
    if errorlevel 1 (
        echo Node.js aun no detectado. Reinicia tu PC e intenta nuevamente.
        pause
        exit /b 1
    )
)

for /f "tokens=*" %%i in ('node --version 2^>nul') do set NODE_VERSION=%%i
echo Node.js encontrado: %NODE_VERSION%

echo.

:: Verificar npm
echo [2/4] Verificando npm...
where npm >nul 2>&1
if errorlevel 1 (
    echo npm no encontrado. Reinstala Node.js.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version 2^>nul') do set NPM_VERSION=%%i
echo npm encontrado: %NPM_VERSION%

echo.

:: Verificar archivos del proyecto
echo [3/4] Verificando archivos del proyecto...

if not exist "package.json" (
    echo.
    echo ERROR: package.json no encontrado
    echo.
    echo Este archivo debe estar en la misma carpeta que:
    echo - package.json
    echo - server.js
    echo - public\index.html
    echo.
    echo Carpeta actual: %CD%
    echo.
    pause
    exit /b 1
)

if not exist "server.js" (
    echo ERROR: server.js no encontrado en esta carpeta
    pause
    exit /b 1
)

if not exist "public" (
    echo ERROR: carpeta 'public' no encontrada
    pause
    exit /b 1
)

if not exist "public\index.html" (
    echo ERROR: public\index.html no encontrado
    pause
    exit /b 1
)

echo Archivos del proyecto: OK

echo.

:: Instalar dependencias
echo [4/4] Verificando dependencias...

if not exist "node_modules" (
    echo.
    echo Instalando dependencias por primera vez...
    echo Esto puede tardar varios minutos...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo ERROR en npm install
        echo Verifica tu conexion a internet
        pause
        exit /b 1
    )
    echo.
    echo Dependencias instaladas correctamente
) else (
    echo node_modules existe, verificando...
    call npm list --depth=0 >nul 2>&1
    if errorlevel 1 (
        echo Reparando dependencias...
        call npm install
        if errorlevel 1 (
            echo ERROR reparando dependencias
            pause
            exit /b 1
        )
    )
    echo Dependencias: OK
)

echo.
echo ================================================
echo              INICIANDO SERVIDOR...
echo ================================================
echo.

:: Matar procesos previos en puerto 3000
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3000"') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo Servidor iniciando en puerto 3000...
echo URL: http://localhost:3000
echo.
echo IMPORTANTE: NO cierres esta ventana
echo Para detener el servidor: Ctrl+C
echo.

:: Esperar 3 segundos y abrir navegador
start /b cmd /c "timeout /t 4 >nul && start http://localhost:3000"

:: Ejecutar servidor (esto mantiene la ventana abierta)
echo ================================================
call npm start

:: Si llega aqui es porque se detuvo el servidor
echo.
echo ================================================
echo Servidor detenido
echo ================================================
pause