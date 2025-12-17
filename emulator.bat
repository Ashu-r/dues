@echo off
cd /d C:\Users\%username%\AppData\Local\Android\Sdk\emulator

echo ================================
echo   Dues - Android Emulator
echo ================================
echo.
echo Select a device:
echo   1. Pixel 6 [Phone]
echo   2. Nexus 7 [7-inch Tablet]
echo   3. Pixel C [10-inch Tablet]
echo.
set /p choice="Enter choice [1/2/3]: "

if "%choice%"=="1" goto phone
if "%choice%"=="2" goto tablet7
if "%choice%"=="3" goto tablet10
goto phone

:phone
echo Starting Pixel 6...
emulator @Pixel_6_API_34
goto end

:tablet7
echo Starting Nexus 7...
emulator @Nexus_7_API_34
goto end

:tablet10
echo Starting Pixel C...
emulator @Pixel_C_API_34
goto end

:end