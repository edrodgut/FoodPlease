# Registro de verificación

Fecha: 1 de diciembre de 2026. Entorno del asistente: Linux. Estas comprobaciones no fueron ejecutadas en el equipo Windows del estudiante.

## Resultados automáticos

- `npm run check`: aprobado, sin errores de TypeScript.
- `npm run build`: aprobado para mobile, web y locales; tres salidas independientes.
- Instalación limpia con `npm ci`: aprobada en Linux.
- 19 comprobaciones aprobadas: HTML, referencias y entrega HTTP de CSS/JavaScript para las tres salidas, aislamiento de interfaces, ausencia de enlaces cruzados e importaciones de plataforma.
- Registro detallado: `evidence/verificacion.json`; salida de compilación: `evidence/compilacion.log`.
- Auditoría de dependencias y controles de seguridad de una aplicación real: no forman parte de estas comprobaciones.

## Límites

La revisión visual y los clics en navegador no pudieron ejecutarse: la conexión al navegador no estaba disponible. No hay capturas ni pruebas visuales aprobadas. La lista de recorridos está en NAVEGACION.md y debe completarse antes de afirmar que el prototipo fue validado de extremo a extremo.

No se publicó en GitHub: la sesión de GitHub CLI no estaba autenticada. No se probó en Windows. No se ha demostrado funcionamiento móvil nativo, permisos por rol ni integración con Django.

Versiones utilizadas:

- react: 19.3.1
- react-dom: 19.3.1
- vite: 7.3.8
- tailwindcss: 4.3.5
- typescript: 5.9.3
