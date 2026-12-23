"""Cola de render para armar varios episodios animados a la vez en una PC de 8 GB.

Cada captura abre un Chrome con WebGL; dos renders completos juntos revientan la memoria. Por eso:
  - cuadros sueltos (stills): de a UNO por vez (candado propio, tarda segundos);
  - render completo (full): de a UNO por vez (otro candado), en un proceso aparte que no depende de
    quien lo pidió. Puede correr uno de cada tipo al mismo tiempo.

    python -m anim3d.render <ep> stills 1 4.5 9 13 ...   cuadros -> anim3d/out/<ep>/hoja.jpg (espera su turno)
    python -m anim3d.render <ep> full                     encola el render completo y vuelve enseguida
    python -m anim3d.render <ep> wait                     espera (hasta ~9 min) a que termine y muestra el resultado
    python -m anim3d.render <ep> status                   estado sin esperar

El render completo hace: video (capture.mjs; en la laptop de render si responde) -> mezcla con voz, música y efectos (armar.py) -> medición de
ritmo (medir.py) -> copia a revision/<fecha>/<canal>/ para que el usuario lo mire. Estado en
anim3d/out/<ep>/render_status.json y registro en anim3d/out/<ep>/render.log.
"""
from __future__ import annotations

import json
import msvcrt
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = HERE / "out"
REVISION = ROOT / "revision"          # + el "lote" del guion (por defecto 27-nov)
CARPETA = {"historia": "historia", "misterios": "misterios", "faceless": "en60seg",
           "inthistown_es": "es", "inthistown_en": "en"}   # inthistown: revision/inthistown/{es,en}


def _numero_archivo(ep: str, guion: dict) -> str:
    """Prefijo del mp4 en revision/. inthistown usa la PARTE de publicacion.json con 2 dígitos (así la carpeta
    queda en orden de publicación); el resto, el 'orden' del guion."""
    if str(guion.get("canal", "")).startswith("inthistown"):
        base = ep.rsplit("_", 1)[0] if ep.endswith(("_es", "_en")) else ep
        try:
            fila = json.loads((HERE / "inthistown" / "publicacion.json").read_text(encoding="utf-8"))
            parte = next((e["parte"] for e in fila["episodios"] if e["ep"] == base), None)
        except (OSError, ValueError, KeyError):
            parte = None
        if parte is not None:
            return f"{parte:02d}"
    return str(guion.get("orden", 0))


def _vivo(pid: int) -> bool:
    """¿Sigue corriendo ese proceso? (sin os.kill: en Windows os.kill MATA el proceso)."""
    import ctypes
    k = ctypes.windll.kernel32
    h = k.OpenProcess(0x1000, False, pid)            # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return False
    code = ctypes.c_ulong(); k.GetExitCodeProcess(h, ctypes.byref(code)); k.CloseHandle(h)
    return code.value == 259                         # STILL_ACTIVE


@contextmanager
def turno_en_orden(ep: str):
    """Fila por orden de llegada para el render completo (el candado solo no la respeta: el 26-nov un
    episodio encolado a las 23:20 recién entró a la 01:38). Cada pedido deja un número con su PID y espera
    a que no quede ninguno más viejo vivo."""
    fila = OUT / ".fila_full"; fila.mkdir(parents=True, exist_ok=True)
    mio = fila / f"{time.time_ns()}_{ep}"
    mio.write_text(str(os.getpid()))
    try:
        while True:
            antes = []
            for t in sorted(fila.iterdir()):
                if t.name >= mio.name:
                    break
                try:
                    pid = int(t.read_text())
                except (OSError, ValueError):
                    continue
                if _vivo(pid):
                    antes.append(t)
                else:
                    t.unlink(missing_ok=True)        # número de un proceso que ya no existe
            if not antes:
                break
            _estado(ep, mensaje=f"en la fila: {len(antes)} antes")
            time.sleep(5)
        yield
    finally:
        mio.unlink(missing_ok=True)


@contextmanager
def candado(nombre: str, espera_max: float = 3600):
    """Candado del sistema operativo: se libera solo si el proceso muere."""
    OUT.mkdir(exist_ok=True)
    f = open(OUT / f".{nombre}.lock", "a+")
    t0, avisado = time.time(), False
    while True:
        try:
            f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1); break
        except OSError:
            if not avisado:
                print(f"esperando turno ({nombre})...", flush=True); avisado = True
            if time.time() - t0 > espera_max:
                f.close(); raise TimeoutError(f"no se liberó el turno de {nombre} en {espera_max:.0f} s")
            time.sleep(2)
    try:
        yield
    finally:
        f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1); f.close()


def _node(args: list[str], log=None) -> str:
    r = subprocess.run(["node", "capture.mjs", *args], cwd=str(HERE), capture_output=True, text=True, encoding="utf-8", errors="replace")
    salida = (r.stdout or "") + (r.stderr or "")
    if log:
        log.write(salida); log.flush()
    errores = [ln for ln in salida.splitlines() if "error en la página" in ln]
    if r.returncode != 0 or errores:
        raise RuntimeError("falló la captura:\n" + "\n".join((errores or salida.splitlines())[-15:]))
    return salida


# Laptop de render por Tailscale (13 veces más rápida): si responde, el video mudo se dibuja allá y el resto
# (voz, música, subtítulos) se arma acá. Allá no hay secretos. Conexión en secrets/render_remoto.json
# ({"host", "llave", "dir"}); sin ese archivo, o con ANIM3D_REMOTO=0, todo se renderiza local.
TAR = r"C:\Windows\System32\tar.exe"                 # el bsdtar de Windows (el de Git Bash no entiende C:/)
MARCA_ASSETS = OUT / ".remoto_assets"                # assets más nuevos que esta marca se mandan de nuevo


def _cfg_remoto() -> dict | None:
    f = ROOT / "secrets" / "render_remoto.json"
    if os.environ.get("ANIM3D_REMOTO") == "0" or not f.exists():
        return None
    c = json.loads(f.read_text(encoding="utf-8"))
    c["llave"] = str(Path(c["llave"]).expanduser())
    return c


def _ssh(c: dict, comando: str, timeout: float, **kw) -> subprocess.CompletedProcess:
    return subprocess.run(["ssh", "-i", c["llave"], "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", c["host"], comando],
                          timeout=timeout, **kw)


def _remoto_vivo(c: dict) -> bool:
    try:
        return _ssh(c, "echo ok", 25, capture_output=True, text=True).stdout.strip() == "ok"
    except (OSError, subprocess.TimeoutExpired):
        return False


def _mandar(ep: str, c: dict, log) -> None:
    """Manda a la laptop la página, las librerías, los tiempos y los assets nuevos del episodio."""
    marca = MARCA_ASSETS.stat().st_mtime if MARCA_ASSETS.exists() else 0
    nuevos = [p.relative_to(HERE).as_posix() for p in (HERE / "assets" / "look2d").rglob("*")
              if p.is_file() and "pj_src" not in p.parts and p.stat().st_mtime > marca]
    js = _js_de(ep)
    # episodes/<ep>/ (huss.json, navidad.json...) también: la página los lee y allá quedaba uno viejo
    rutas = [f"{ep}.html", *([js.relative_to(HERE).as_posix()] if js else []), "lib", "capture.mjs",
             f"out/{ep}/timing.json", *([f"episodes/{ep}"] if (HERE / "episodes" / ep).is_dir() else []), *nuevos]
    t0 = time.time()
    tar = subprocess.Popen([TAR, "-cf", "-", *rutas], cwd=str(HERE), stdout=subprocess.PIPE)
    r = _ssh(c, f'tar -xf - -C "{c["dir"]}"', 900, stdin=tar.stdout, capture_output=True)
    tar.stdout.close(); tar.wait()
    if r.returncode or tar.returncode:
        raise ConnectionError(f"no se pudo mandar a la laptop (tar {tar.returncode}, ssh {r.returncode}): "
                              f"{r.stderr.decode(errors='replace')[-300:]}")
    log.write(f"[laptop] mandados {len(rutas)} archivos ({len(nuevos)} assets) en {time.time() - t0:.0f} s\n"); log.flush()
    if nuevos:
        MARCA_ASSETS.touch()


def _capturar_remoto(ep: str, c: dict, log) -> None:
    """Manda todo, dibuja allá y trae video.mp4 y sfx.json."""
    t0 = time.time()
    _mandar(ep, c, log)
    dirw = c["dir"].replace("/", "\\")
    r = _ssh(c, f'cd /d {dirw} && node capture.mjs --page {ep}.html --out {ep}/video.mp4', 2 * 3600,
             capture_output=True, text=True, encoding="utf-8", errors="replace")
    salida = (r.stdout or "") + (r.stderr or "")
    log.write(salida); log.flush()
    errores = [ln for ln in salida.splitlines() if "error en la página" in ln]
    if errores:                                      # error del episodio: renderizar local daría lo mismo
        raise RuntimeError("falló la captura (laptop):\n" + "\n".join(errores[-15:]))
    if r.returncode != 0:
        raise ConnectionError("la captura en la laptop no terminó:\n" + "\n".join(salida.splitlines()[-15:]))
    for nombre, obligatorio in (("video.mp4", True), ("sfx.json", False)):
        with tempfile.TemporaryDirectory(dir=OUT / ep) as tmp:
            ssh = subprocess.Popen(["ssh", "-i", c["llave"], "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", c["host"],
                                    f'tar -cf - -C "{c["dir"]}" out/{ep}/{nombre}'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
            r = subprocess.run([TAR, "-xf", "-", "-C", tmp], stdin=ssh.stdout, capture_output=True, timeout=900)
            ssh.stdout.close(); ssh.wait(timeout=60)
            traido = Path(tmp) / "out" / ep / nombre
            if ssh.returncode == 0 and r.returncode == 0 and traido.exists():
                os.replace(traido, OUT / ep / nombre)
            elif obligatorio:
                raise ConnectionError(f"no se pudo traer {nombre} de la laptop")
    log.write(f"[laptop] listo en {time.time() - t0:.0f} s\n"); log.flush()


def _js_de(ep: str) -> Path | None:
    """El script de la página (Pueblo Huss: itt_x_es.html e itt_x_en.html comparten itt_x.js)."""
    html = HERE / f"{ep}.html"
    if not html.exists():
        return None
    js = re.search(r'src="/([^"]+\.js)"', html.read_text(encoding="utf-8", errors="replace"))
    f = HERE / js.group(1) if js else None
    return f if f and f.exists() else None


def _capturar(ep: str, log) -> None:
    # El look nuevo (lib/look2d.js) salía con .glb y paredes en NEGRO en la laptop el 21-dic; el 22-dic, con los
    # assets idénticos y el precalentamiento de capture.mjs, sale igual que acá (dormidos, 3,9 s por segundo).
    c = _cfg_remoto()
    if c and _remoto_vivo(c):
        _estado(ep, mensaje="capturando cuadros en la laptop")
        try:
            return _capturar_remoto(ep, c, log)
        except (ConnectionError, OSError, subprocess.TimeoutExpired) as e:
            log.write(f"[laptop] falló ({e}); sigo local\n"); log.flush()
    _estado(ep, mensaje="capturando cuadros (local)")
    _node(["--page", f"{ep}.html", "--out", f"{ep}/video.mp4"], log)


def _stills_remoto(ep: str, tiempos: list[str], c: dict) -> str:
    """Cuadros sueltos en la laptop: acá cada página del look nuevo ocupa mucha memoria y, con varios agentes
    a la vez, la PC de 8 GB se quedaba sin RAM (23-dic). Trae los still_*.jpg a out/<ep>/."""
    _mandar(ep, c, sys.stdout)
    dirw = c["dir"].replace("/", "\\")
    borrar = f"del /q out\\{ep}\\still_*.jpg 2>nul"
    r = _ssh(c, f'cd /d {dirw} && {borrar} & node capture.mjs --page {ep}.html --stills {" ".join(tiempos)}',
             1500, capture_output=True, text=True, encoding="utf-8", errors="replace")
    salida = (r.stdout or "") + (r.stderr or "")
    errores = [ln for ln in salida.splitlines() if "error en la página" in ln]
    if errores:
        raise RuntimeError("falló la captura (laptop):\n" + "\n".join(errores[-15:]))
    if r.returncode != 0:
        raise ConnectionError("los cuadros en la laptop no terminaron:\n" + "\n".join(salida.splitlines()[-15:]))
    ssh = subprocess.Popen(["ssh", "-i", c["llave"], "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", c["host"],
                            f'tar -cf - -C "{c["dir"]}/out/{ep}" .'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    r2 = subprocess.run([TAR, "-xf", "-", "-C", str(OUT / ep), "--include", "still_*"], stdin=ssh.stdout, capture_output=True, timeout=600)
    ssh.stdout.close(); ssh.wait(timeout=60)
    if ssh.returncode or r2.returncode:
        raise ConnectionError("no se pudieron traer los cuadros de la laptop")
    return salida


def stills(ep: str, tiempos: list[str], cols: int | None = None) -> Path:
    dest = OUT / ep
    dest.mkdir(parents=True, exist_ok=True)
    with candado("stills", espera_max=1500):
        c = _cfg_remoto(); salida = None
        if c and _remoto_vivo(c):
            try:
                salida = _stills_remoto(ep, tiempos, c)
            except (ConnectionError, OSError, subprocess.TimeoutExpired) as e:
                print(f"[laptop] cuadros fallaron ({e}); sigo local")
        if salida is None:
            salida = _node(["--page", f"{ep}.html", "--stills", *tiempos])
    for ln in salida.splitlines():
        if ln.startswith("DEBUG"):
            print(ln)
    cols = cols or min(len(tiempos), 6)
    filas = -(-len(tiempos) // cols)
    hoja = dest / "hoja.jpg"
    with tempfile.TemporaryDirectory() as tmp:
        for i, t in enumerate(tiempos):
            shutil.copy(dest / f"still_{('%g' % float(t)).replace('.', '_')}.jpg", Path(tmp) / f"{i:03d}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(Path(tmp) / "%03d.jpg"),
                        "-vf", f"scale={1920 // cols}:-1,tile={cols}x{filas}", "-frames:v", "1", str(hoja)], check=True)
    print(hoja)
    return hoja


def _estado(ep: str, **kw) -> None:
    p = OUT / ep / "render_status.json"
    st = {}
    for _ in range(20):                              # si justo se estaba escribiendo, reintentar
        try:
            st = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}; break
        except (ValueError, OSError):
            time.sleep(0.25)
    st.update(kw, actualizado=f"{datetime.now():%H:%M:%S}")
    tmp = p.with_suffix(f".{os.getpid()}.tmp")       # escritura atómica: wait() puede estar leyendo justo ahora
    tmp.write_text(json.dumps(st, ensure_ascii=False, indent=1), encoding="utf-8")
    for intento in range(40):                        # en Windows falla si alguien lo está leyendo justo ahora
        try:
            os.replace(tmp, p); break
        except PermissionError:
            time.sleep(0.25)
    else:
        tmp.unlink(missing_ok=True)                   # no se pudo: se pierde esta actualización, el render sigue


def _worker(ep: str) -> None:
    (OUT / ep).mkdir(parents=True, exist_ok=True)
    with open(OUT / ep / "render.log", "a", encoding="utf-8") as log:
        log.write(f"\n==== {datetime.now():%Y-%m-%d %H:%M:%S} render de {ep}\n"); log.flush()
        try:
            _estado(ep, estado="en_cola", mensaje="esperando turno de render")
            with turno_en_orden(ep), candado("full", espera_max=8 * 3600):
                _estado(ep, estado="renderizando", inicio=f"{datetime.now():%H:%M:%S}", mensaje="capturando cuadros")
                t0 = time.time()
                _capturar(ep, log)
                _estado(ep, mensaje="mezclando audio")
                sys.path.insert(0, str(ROOT))
                from anim3d.armar import armar
                final = armar(ep)
            _estado(ep, mensaje="midiendo ritmo")
            from anim3d.medir import medir
            m = medir(str(final))
            guion = json.loads((HERE / "episodes" / ep / "guion.json").read_text(encoding="utf-8"))
            carpeta = REVISION / guion.get("lote", "27-nov") / CARPETA.get(guion["canal"], guion["canal"])
            carpeta.mkdir(parents=True, exist_ok=True)
            for viejo in carpeta.glob(f"*_{ep}.mp4"):
                viejo.unlink()
            dest = carpeta / f"{_numero_archivo(ep, guion)}_{ep}.mp4"
            shutil.copy2(final, dest)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-vf", f"fps={12 / max(m['duracion'], 1):.4f},scale=240:-1,tile=12x1",
                            "-frames:v", "1", str(OUT / ep / "hoja_final.jpg")], check=False)
            _estado(ep, estado="listo", mensaje=f"listo en {time.time() - t0:.0f} s", medicion=m, archivo=str(dest),
                    hoja_final=str(OUT / ep / "hoja_final.jpg"))
        except Exception as e:
            log.write(f"ERROR: {e}\n")
            _estado(ep, estado="error", mensaje=str(e)[-1500:])


def full(ep: str) -> None:
    if not (OUT / ep / "timing.json").exists():
        raise SystemExit(f"falta out/{ep}/timing.json: correr antes python -m anim3d.narrar {ep}")
    _estado(ep, estado="en_cola", mensaje="encolado", medicion=None)
    # CREATE_NO_WINDOW y no DETACHED_PROCESS: sin consola, cada node/ffmpeg hijo abría su propia ventana
    flags = subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP
    subprocess.Popen([sys.executable, "-m", "anim3d.render", ep, "_worker"], cwd=str(ROOT), creationflags=flags,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, close_fds=True)
    print(f"encolado: {ep}. Seguir con: python -m anim3d.render {ep} wait")


def status(ep: str) -> dict:
    p = OUT / ep / "render_status.json"
    for _ in range(20):                              # si justo se estaba escribiendo, reintentar
        try:
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"estado": "sin_render"}
        except (ValueError, OSError):
            time.sleep(0.25)
    return {"estado": "desconocido", "mensaje": "no se pudo leer render_status.json"}


def wait(ep: str, max_s: float = 540) -> dict:
    t0 = time.time()
    while time.time() - t0 < max_s:
        st = status(ep)
        if st.get("estado") in ("listo", "error"):
            return st
        time.sleep(5)
    st = status(ep); st["nota"] = "todavía no terminó: volver a correr wait"
    return st


if __name__ == "__main__":
    for _s in (sys.stdout, sys.stderr):
        try:
            _s.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    os.chdir(ROOT)
    a = sys.argv[1:]
    ep, cmd = a[0], (a[1] if len(a) > 1 else "status")
    if cmd == "stills":
        cols = None
        if "--cols" in a:
            i = a.index("--cols"); cols = int(a[i + 1]); del a[i:i + 2]
        stills(ep, a[2:], cols)
    elif cmd == "full":
        full(ep)
    elif cmd == "_worker":
        _worker(ep)
    elif cmd == "wait":
        print(json.dumps(wait(ep), ensure_ascii=False, indent=1))
    else:
        print(json.dumps(status(ep), ensure_ascii=False, indent=1))
