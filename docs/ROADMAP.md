# Hoja de ruta

## Validación antes de publicar

- [ ] Verificar la imagen Docker con un volumen de prueba y recuperar un comprobante tras reiniciar.
- [ ] Probar el registro con alias, el inicio de sesión y la confirmación de un pedido en web y móvil.
- [ ] Comprobar el acceso de cada encargado a sus pedidos y el cambio de precio durante la compra.
- [ ] Validar la aplicación Android en un dispositivo o emulador.

## Mejoras propuestas

- Separar los carritos de clientes que usan el mismo navegador.
- Ajustar la pantalla de confirmación al alcance del pedido, sin ofrecer despacho ni solicitar datos personales.
- Automatizar las pruebas de Django y la compilación de las tres interfaces en cada pull request.

Los pagos, el despacho y el seguimiento de repartidores quedan fuera del alcance actual.
