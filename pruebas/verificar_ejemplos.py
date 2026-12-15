"""Verifica los ejemplos documentales con jsonschema (Draft 2020-12)."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator

base = Path(__file__).resolve().parents[1] / "docs/arquitectura/contratos"
schema = json.loads((base / "esquemas.json").read_text(encoding="utf-8"))
cases = json.loads((base / "ejemplos.json").read_text(encoding="utf-8"))
Draft202012Validator.check_schema(schema)
for number, case in enumerate(cases, start=1):
    validator = Draft202012Validator({**schema, "$ref": "#/$defs/" + case["esquema"]})
    if validator.is_valid(case["datos"]) != case["valido"]:
        raise ValueError(f"Ejemplo {number}: resultado inesperado")
print(f"{len(cases)} ejemplos coinciden con el resultado esperado.")
