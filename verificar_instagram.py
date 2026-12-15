"""Comprueba el permiso de Instagram de un canal. uso: python verificar_instagram.py <carpeta en secrets/>

Solo muestra el usuario y si el id coincide; nunca imprime el token.
"""
import json
import sys
from pathlib import Path

import requests

sys.stdout.reconfigure(encoding="utf-8")
canal = sys.argv[1]
d = json.loads((Path(__file__).parent / "secrets" / canal / "instagram.json").read_text(encoding="utf-8"))
r = requests.get("https://graph.instagram.com/v21.0/me",
                 params={"fields": "user_id,username,account_type", "access_token": d["access_token"]}, timeout=30).json()
if "username" not in r:
    print("ERROR:", (r.get("error") or {}).get("message", "respuesta inesperada"))
    sys.exit(1)
print("usuario:", r["username"], "| tipo:", r.get("account_type"))
print("id coincide con el del archivo:", str(r.get("user_id")) == str(d["user_id"]))
