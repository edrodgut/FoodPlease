# Modern Web Guidance en FoodPlease

Integración local al repositorio para agentes compatibles con .agents/skills. La copia incluye SKILL.md, 215 guías y la licencia upstream. Revisión de origen: [GoogleChrome/modern-web-guidance, 583b65a](https://github.com/GoogleChrome/modern-web-guidance/tree/583b65a74d801452949eee62242c1e432b804b1e). La copia versionada se actualiza deliberadamente al revisar otra revisión upstream. El CLI de consulta usa la versión publicada como latest. La configuración .mwgrc desactiva la telemetría del CLI en el proyecto.

Al modificar formularios, navegación por teclado, diseño adaptable o comportamiento del navegador, consultar la skill desde la raíz del proyecto. Aplicar las guías pertinentes a los componentes React/Tailwind existentes. En una aplicación híbrida, comprobar la interacción también en el dispositivo o emulador objetivo.

## Ejemplo desde PowerShell

~~~powershell
npx.cmd -y modern-web-guidance@latest search "accessible error announcement" --skill-version 2026_12_03-43a3eefc
npx.cmd -y modern-web-guidance@latest retrieve accessible-error-announcement
~~~

Para el editor de precios del panel, revisar que el error identifique el campo afectado y sea perceptible con lector de pantalla. Para el checkout, mantener visible el importe actualizado antes de la reconfirmación. El servidor sigue siendo responsable del precio aceptado, del registro del pedido y de los permisos.

Se verificó el flujo de búsqueda y recuperación del CLI. Las pruebas de accesibilidad y compatibilidad de las interfaces se ejecutarán sobre el MVP. Si el agente descubre las skills al iniciar la sesión, abrir una sesión nueva desde la raíz de la copia de trabajo.
