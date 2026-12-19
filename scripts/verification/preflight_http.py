"""Comprueba por HTTP las cuatro instancias locales con la semilla inicial de VS01."""
import json
import re
from urllib.request import urlopen
from urllib.parse import urljoin

def fetch(url):
    with urlopen(url, timeout=5) as response:
        if response.status != 200:
            raise ValueError(f'{response.status}: {url}')
        return response.read()

def main():
    scripts = set()
    for mode, port in [('mobile',5173),('web',5174),('locales',5175)]:
        url = f'http://127.0.0.1:{port}/'
        html = fetch(url).decode()
        script = re.search(r'<script[^>]+src="([^"]+)"',html)
        css = re.search(r'<link[^>]+href="([^"]+\.css)"',html)
        if not script or not css or not fetch(urljoin(url, css[1])):
            raise ValueError(f'{mode}: falta la salida compilada. Usar preview.')
        js = fetch(urljoin(url, script[1]))
        if not js or js in scripts:
            raise ValueError(f'{mode}: compilación vacía o duplicada')
        scripts.add(js)
        print(f'{mode}: HTML, CSS y JavaScript accesibles en {port}')
    products = json.loads(fetch('http://127.0.0.1:8000/api/catalog/'))
    if {p['id']:(p['price'],p['restaurant']) for p in products} != {
        '41':(4500,'Local A'),'42':(6200,'Local B')}:
        raise ValueError('Catálogo diferente de los datos iniciales de VS01')
    print('SP01: catálogo HTTP real con precios iniciales de ambos locales.')

if __name__ == '__main__':
    main()
