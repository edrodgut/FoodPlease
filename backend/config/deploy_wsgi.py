from pathlib import Path
from django.core.wsgi import get_wsgi_application
from whitenoise import WhiteNoise

build = Path(__file__).resolve().parents[2] / 'frontend' / 'dist'
application = WhiteNoise(get_wsgi_application(), index_file=True)
for channel in ('web', 'mobile', 'locales'):
    application.add_files(build / channel, prefix=channel + '/')
