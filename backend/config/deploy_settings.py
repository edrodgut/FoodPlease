import os
from .settings import *

DEBUG = False
SECRET_KEY = os.environ['DJANGO_SECRET_KEY']
ALLOWED_HOSTS = [host.strip() for host in os.environ['FOODPLEASE_HOSTS'].split(',') if host.strip()]
CSRF_TRUSTED_ORIGINS = ['https://' + host for host in ALLOWED_HOSTS]
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_CONTENT_TYPE_NOSNIFF = True
ROOT_URLCONF = 'config.deploy_urls'
