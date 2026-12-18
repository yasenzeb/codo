@echo off
chcp 65001 >nul
cd /d "%~dp0"
python whatsapp_sender.py --login
pause
