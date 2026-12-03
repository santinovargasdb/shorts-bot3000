@echo off
REM Auto-refill nocturno del backlog (lo llama el Programador de tareas, 03:00).
REM Ver docs/superpowers/plans/2026-10-16-auto-refill-infinito.md
cd /d "C:\Users\accsoc\Desktop\yt short"
set PYTHONIOENCODING=utf-8
REM Tope de 2 h: si se cuelga, se corta y no bloquea los posteos (2-dic: colgado 23 h, cero posteos)
set SHORTSBOT_MAX_MIN=120
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0shortsbot_lock.ps1" python -m autobuild.supervisor >> automation_autobuild.log 2>&1
