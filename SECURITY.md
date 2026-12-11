# Auditoría de Electro

## Alcance y plan

1. Trazar el flujo navegador → API de Express o Vercel → Gemini → interfaz. Revisar quién puede aportar datos al prompt y quién puede cambiar el carrito.
2. Revisar validación de entradas y salidas, exposición de datos y credenciales, controles de consumo, cabeceras, dependencias y configuración de despliegue.
3. Ejecutar pruebas de contrato y de navegador en local sin credenciales. Validar el despliegue candidato con una consulta real de solo lectura y comprobar el iframe desde Astroform antes de promoverlo.

## Hallazgos y correcciones

| Hallazgo | Corrección |
| --- | --- |
| Las salidas del modelo podían activar acciones de compra y navegación sin interacción adicional. | Las herramientas solo consultan el catálogo. La interfaz ignora las instrucciones de acción y exige un clic para agregar un producto o abrir su ficha. |
| La API interpolaba nombres, precios y subtotal controlados por el solicitante en el prompt de sistema. | La solicitud ya no incluye el carrito. El prompt de sistema contiene el catálogo oficial y el historial se envía como datos del usuario, incluidos los turnos declarados como respuestas previas. |
| El endpoint aceptaba solicitudes amplias y podía iniciar varias rondas sin un límite explícito de tiempo o de salida. | Contrato común de método, tipo de contenido, origen, tamaño e historial. Se limitan cuota local, concurrencia, rondas, llamadas de herramientas y tamaño de respuesta. |
| Los errores públicos exponían detalles de configuración y el servidor registraba el objeto de error del proveedor. | Respuestas genéricas con `Cache-Control: no-store`. El registro conserva solo el estado numérico del proveedor cuando está disponible. |
| La resolución de dependencias carecía de lockfile y la dependencia directa de esbuild era incompatible con Vite. | Se elimina la dependencia directa, se fija el árbol de dependencias y CI ejecuta `npm ci` y `npm audit`. |
| Faltaban cabeceras de defensa del escaparate. | CSP, protección de tipos MIME, política de referente y restricciones de permisos. La CSP permite que los dominios oficiales de Astroform incrusten la demo. |

## Verificación recurrente

```sh
npm ci
npx playwright install chromium
npm run lint
npm run test:e2e
npm audit --audit-level=low
```

Playwright compila y arranca el servidor de producción local. Las pruebas del navegador simulan las respuestas de Gemini y la API local se prueba con la clave deshabilitada deliberadamente.

## Pendientes de producción

- La cuota incluida vive en cada proceso. Un servicio público con varias instancias necesita una cuota global en el proveedor o un control distribuido delante de la función para contener costes. Validar los límites y las alertas de gasto en la cuenta de Gemini.
- Verificar en un despliegue candidato el modelo disponible, la entrega de la clave del lado servidor, la respuesta en vivo y la compatibilidad del iframe. El código puede limitar los efectos de la inyección de prompt, pero las respuestas del modelo siguen siendo texto generado.
- El checkout actual pertenece a la demo y mantiene su estado en el navegador. Cualquier cobro real necesita un backend que valide precios, stock y órdenes.
