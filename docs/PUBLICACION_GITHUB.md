# Publicación del repositorio en GitHub

Este paquete está preparado para publicar; todavía no tiene repositorio remoto. La evaluación solicita repositorio público y commit inicial. Estos pasos suben el código; no crean un servidor ni publican GitHub Pages.

## Opción con GitHub CLI

Abre una terminal en la carpeta que contiene package.json. Instala Git y GitHub CLI si no están disponibles. Autentícate en tu propio equipo mediante el flujo interactivo:

```bash
gh auth login
```

Si es una carpeta nueva, sin historial Git:

```bash
git init
git add .
git status --short
git commit -m "feat: agregar prototipo navegable FoodPlease para entrega 6"
git branch -M main
gh repo create FoodPlease --public --source=. --remote=origin --push
gh repo view --json url --jq .url
```

El nombre FoodPlease debe estar disponible en tu cuenta. Si ya tienes un repositorio, usa la alternativa siguiente. Comprueba antes del commit que no aparecen node_modules, dist ni archivos de credenciales. Si Git solicita identidad, configura tu nombre y correo de autor en tu equipo.

## Alternativa con repositorio creado desde github.com

Crea un repositorio público vacío. Copia su URL HTTPS. Tras realizar el commit local y nombrar main, reemplaza la URL del ejemplo por la tuya:

```bash
git remote add origin https://github.com/TU_USUARIO/FoodPlease.git
git push -u origin main
```

Si la carpeta ya contiene un repositorio, revisa primero `git status` y `git remote -v`; conserva su historial y remoto. No vuelvas a inicializar ni sobrescribas un repositorio existente siguiendo estos pasos de manera automática.

## Comprobaciones finales

1. Abre la URL en una ventana sin sesión de GitHub: debe ser pública.
2. Verifica que README y código están visibles y que hay al menos un commit.
3. Comprueba la instalación con `npm ci` y la compilación con `npm run build` desde una copia descargada o clonada.
4. Añade al informe la URL real del repositorio y evidencia del commit inicial.

No compartas tokens ni contraseñas en el informe, los archivos o el chat. La autenticación con GitHub se realiza en tu equipo.
