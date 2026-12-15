@echo off
REM Job diario del canal "Pueblo Huss" (tier seguro, @lolapueblohuss; video PRE-RENDERIZADO).
REM Orden y metadatos: anim3d/inthistown/publicacion.json. Videos: revision/inthistown/es.
REM TODAVIA SIN TAREA PROGRAMADA. Al registrarla ("ShortsBot PuebloHuss"), poner "healthcheck": True en
REM channels_registry.py para que el healthcheck lo vigile.
cd /d "C:\Users\accsoc\Desktop\yt short"
set PYTHONIOENCODING=utf-8
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0shortsbot_lock.ps1" python daily_post.py --channel pueblohuss >> automation_pueblohuss.log 2>&1
