"""Acceso compatible con el comando anterior."""
from pathlib import Path
from runpy import run_path

if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    run_path(str(root / "pruebas/preflight_http.py"), run_name="__main__")
