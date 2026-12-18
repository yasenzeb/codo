@echo off
chcp 65001 >nul
cd /d "%~dp0"
python whatsapp_sender.py --status
echo.
echo === بدء الإرسال ===
python whatsapp_sender.py --send
pause
