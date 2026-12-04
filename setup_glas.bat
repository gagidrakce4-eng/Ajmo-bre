@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Instaliram glasovnu stanicu (jednom, traje 5-15 min)...
py -3.11 -m venv .venv 2>nul || python -m venv .venv
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
.venv\Scripts\python.exe -m pip install chatterbox-tts "setuptools<80"
.venv\Scripts\python.exe -c "import torch; print('GRAFICKA:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'NIJE PRONADJENA')"
echo.
echo Gotovo. Sada pokreni glas.bat
pause
