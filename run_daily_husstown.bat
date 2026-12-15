@echo off
REM Job diario del canal "Huss Town" (tier seguro, @lolahusstown, ingles; video PRE-RENDERIZADO).
REM Orden y metadatos: anim3d/inthistown/publicacion.json. Videos: revision/inthistown/en.
REM TODAVIA SIN CUENTAS NI TAREA: con platforms=() no postea nada aunque se corra.
REM Activar: credenciales en secrets/husstown/, platforms=("yt","ig") y "healthcheck": True en channels_registry.py.
cd /d "C:\Users\accsoc\Desktop\yt short"
set PYTHONIOENCODING=utf-8
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0shortsbot_lock.ps1" python daily_post.py --channel husstown >> automation_husstown.log 2>&1
