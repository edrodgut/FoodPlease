"""Comprueba la especificación o compara observaciones JSON tomadas en una ejecución."""
import argparse
import hashlib
import json
from pathlib import Path
from jsonschema import Draft202012Validator

BASE = Path(__file__).resolve().parents[1] / "docs/arquitectura/paquetes/VS01"

def leer(nombre):
    return json.loads((BASE / nombre).read_text(encoding='utf-8'))

def exigir(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)

def comprobar(caso, observacion, schemas):
    ident = caso['id']
    exigir(observacion['status'] == caso['status'], f'{ident}: estado HTTP')
    cuerpo = observacion['cuerpo']
    tipo = caso['esquema']
    if tipo:
        Draft202012Validator({**schemas, '$ref':'#/$defs/'+tipo}).validate(cuerpo)
    if tipo == 'Error':
        exigir(cuerpo['codigo'] == caso['esperado']['codigo'], f'{ident}: código de error')
    else:
        exigir(cuerpo == caso['esperado'], f'{ident}: contenido')
    if caso['canal']:
        exigir(observacion.get('canal') == caso['canal'], f'{ident}: canal')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--observaciones', type=Path)
    args = parser.parse_args()
    manifest = leer('manifiesto.json')
    for nombre, huella in manifest['sha256'].items():
        exigir(hashlib.sha256((BASE/nombre).read_bytes()).hexdigest() == huella, nombre)
    schemas = leer('../../contratos/esquemas.json')
    Draft202012Validator.check_schema(schemas)
    cases = leer('escenarios.json')
    datos = leer('datos.json')
    ids = [c['id'] for c in cases]
    exigir(len(ids)==len(set(ids)), 'Identificadores repetidos')
    exigir({c['bloque'] for c in cases}==set(manifest['paquetes']), 'Cobertura de bloques')
    for c in cases:
        exigir(c['actor'] in {*datos['cuentas'],'anonimo'}, c['id'])
        if c['metodo']=='PATCH':
            valido = Draft202012Validator({**schemas,'$ref':'#/$defs/EditarPrecio'}).is_valid(c['entrada'])
            exigir(valido == (c['status']!=400), c['id']+': entrada')
        cuerpo = c['esperado']
        if c['esquema']=='Error':
            cuerpo = {**cuerpo,'mensaje':'Ejemplo ficticio'}
        comprobar(c,dict(status=c['status'],cuerpo=cuerpo,canal=c['canal']),schemas)
    print(f'Especificación válida: {len(cases)} escenarios, {len(manifest["paquetes"])} bloques.')
    if args.observaciones:
        registros = json.loads(args.observaciones.read_text(encoding='utf-8'))
        exigir([r['id'] for r in registros]==ids, 'Casos faltantes, duplicados o fuera de orden')
        for c,r in zip(cases,registros):
            comprobar(c,r,schemas)
        print('Las observaciones aportadas coinciden con el oráculo.')
if __name__=='__main__':
    main()
