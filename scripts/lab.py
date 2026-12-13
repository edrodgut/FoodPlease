"""Lanzador del backend experimental SP01 para un entorno local aislado."""
from pathlib import Path
import os
import secrets
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
STATE = ROOT / '.foodplease'
MANAGE = ROOT / 'lab/sp01/backend/manage.py'

def main():
    if len(sys.argv) != 2 or sys.argv[1] not in {'init','serve','check','test','seed','cuentas'}:
        raise SystemExit('Uso: python scripts/lab.py init|seed|serve|check|test|cuentas')
    action = sys.argv[1]
    envfile = ROOT / '.env'
    if action == 'init' and not envfile.exists():
        with envfile.open('x', encoding='utf-8') as f:
            f.write('DJANGO_DEBUG=1\nDJANGO_SECRET_KEY=' + secrets.token_urlsafe(48) + '\n')
    if not envfile.exists():
        raise SystemExit('Ejecuta primero init.')
    config = dict(line.split('=', 1) for line in envfile.read_text(encoding='utf-8-sig').splitlines()
                  if line.strip() and not line.lstrip().startswith('#'))
    if not config.get('DJANGO_SECRET_KEY'):
        raise SystemExit('Falta DJANGO_SECRET_KEY en .env.')
    STATE.mkdir(exist_ok=True)
    env = dict(os.environ, DJANGO_SECRET_KEY=config['DJANGO_SECRET_KEY'],
               DJANGO_DEBUG=config.get('DJANGO_DEBUG','1'),
               SP01_DATABASE=str(STATE/'sp01.sqlite3'), SP01_MEDIA_ROOT=str(STATE/'media'),
               DJANGO_SETTINGS_MODULE='crud.settings')
    args = {'init':['migrate','--noinput'], 'check':['check'], 'seed':['seed_lab', str(ROOT/'docs/arquitectura/paquetes/VS01/datos.json')],
            'cuentas':['cuentas_lab'], 'serve':['runserver','127.0.0.1:8000','--noreload'], 'test':['test','apps.menu']}
    subprocess.run([sys.executable, str(MANAGE), *args[action]], cwd=MANAGE.parent,
                   env=env, check=True)

if __name__ == '__main__':
    main()
