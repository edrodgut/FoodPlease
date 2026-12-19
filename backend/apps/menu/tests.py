"""Permite descubrir las pruebas desde manage.py test apps.menu."""
from pathlib import Path


def load_tests(loader, tests, pattern):
    root = Path(__file__).resolve().parents[2]
    return loader.discover(str(root / "tests"), pattern or "test*.py", top_level_dir=str(root))
