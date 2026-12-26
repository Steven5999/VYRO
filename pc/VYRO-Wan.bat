@echo off
setlocal
title VYRO - Wan sur ce PC
set "D=%USERPROFILE%\VyroWan"
set "C=%D%\ComfyUI_windows_portable"
set "M=%C%\ComfyUI\models"
set "HF=https://huggingface.co/Comfy-Org"
if not exist "%D%" mkdir "%D%"

where nvidia-smi >nul 2>&1
if errorlevel 1 goto pasnvidia

if exist "%C%\python_embeded\python.exe" goto modeles
echo.
echo [1/3] Installation de ComfyUI - la premiere fois c'est long, garde au moins 40 Go libres.
call :get "https://www.7-zip.org/a/7zr.exe" "%D%\7zr.exe"
if errorlevel 1 goto erreur
call :get "https://github.com/Comfy-Org/ComfyUI/releases/latest/download/ComfyUI_windows_portable_nvidia.7z" "%D%\comfyui.7z"
if errorlevel 1 goto erreur
"%D%\7zr.exe" x "%D%\comfyui.7z" -o"%D%" -y
if errorlevel 1 goto erreur
del "%D%\comfyui.7z"

:modeles
echo.
echo [2/3] Modeles Wan 2.2
call :get "%HF%/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors" "%M%\diffusion_models\wan2.2_ti2v_5B_fp16.safetensors"
if errorlevel 1 goto erreur
call :get "%HF%/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/vae/wan2.2_vae.safetensors" "%M%\vae\wan2.2_vae.safetensors"
if errorlevel 1 goto erreur
call :get "%HF%/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors" "%M%\text_encoders\umt5_xxl_fp8_e4m3fn_scaled.safetensors"
if errorlevel 1 goto erreur

netsh advfirewall firewall show rule name=VyroWan >nul 2>&1
if not errorlevel 1 goto lancer
echo.
echo Windows va demander une autorisation pour le pare-feu : reponds Oui.
powershell -NoProfile -Command "Start-Process netsh -Verb RunAs -Wait -ArgumentList 'advfirewall firewall add rule name=VyroWan dir=in action=allow protocol=TCP localport=8188 profile=private remoteip=localsubnet'"

:lancer
echo.
echo [3/3] Demarrage. Dans VYRO, etape Video, entre cette adresse :
echo.
powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object {$_.IPv4DefaultGateway}).IPv4Address.IPAddress"
echo.
echo Le telephone doit etre sur le meme Wi-Fi, et ce Wi-Fi marque "Prive" dans Windows.
echo Garde cette fenetre ouverte. Ferme-la quand tu as fini.
echo.
cd /d "%C%"
python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --listen 0.0.0.0 --port 8188 --enable-cors-header "*"
pause
exit /b 0

:get
if exist "%~2" exit /b 0
echo Telechargement de %~nx2
curl.exe -f -L --retry 5 -C - -o "%~2.part" "%~1"
if errorlevel 1 exit /b 1
move /y "%~2.part" "%~2" >nul
exit /b 0

:pasnvidia
echo Aucune carte NVIDIA detectee. Ce script est prevu pour une carte NVIDIA.
pause
exit /b 1

:erreur
echo.
echo Une etape a echoue. Verifie internet et la place sur le disque, puis relance ce fichier :
echo les telechargements reprennent ou ils en etaient.
pause
exit /b 1
