# Electro

Electro es una demo de tienda de tecnología con catálogo, buscador, favoritos, carrito y un asistente de compras conectado a Gemini. Podés abrirla desde la galería de Astroform o entrar directamente. [Galería de Astroform](https://astroform.online/) · [Demo de Electro](https://electro.astroform.online/)

## Adquisición de clientes con la demo

1. Compartí la tarjeta de Electro en la galería de Astroform con el comercio interesado. Durante la presentación, recorré un caso concreto, como buscar una laptop por presupuesto, revisar la ficha y agregarla al carrito.
2. Relevá el catálogo, la moneda, los mercados, las reglas de stock, los medios de pago, los envíos y el origen de los pedidos. Acordá también qué datos puede recibir el asistente y cuántas consultas debe soportar.
3. Prepará una propuesta con alcance y criterios de aceptación. Antes de habilitar ventas, integrá un backend que valide precios, reserve stock y confirme pedidos, junto con el proveedor de pagos y la logística.
4. Entregá una vista previa con el catálogo y la marca del comercio. Validá el recorrido de compra y el asistente con el cliente antes de publicar su tienda.

## Recorrido de compra

El comprador puede explorar el catálogo o pedir recomendaciones. El asistente consulta el catálogo y devuelve tarjetas. El comprador elige si quiere ver detalles o agregar un producto. En el carrito puede ajustar cantidades y completar el formulario de checkout. La confirmación de esta demo se genera en el navegador y la operación es simulada.

```mermaid
flowchart TD
    A["Galería de Astroform o enlace directo"] --> B["Tienda Electro"]
    B --> C["Catálogo, buscador y favoritos"]
    B --> D["Asistente de compras"]
    D --> E["POST /api/assistant"]
    E --> F{"Solicitud válida y dentro de cuota"}
    F -->|Sí| G["Gemini con herramientas de catálogo de solo lectura"]
    F -->|No| H["Error controlado en el chat"]
    G --> I["Respuesta y tarjetas de productos"]
    C --> J["Ficha de producto"]
    I --> J
    I -->|"Clic en Agregar"| K["Carrito"]
    J -->|"Clic en Agregar"| K
    K --> L["Formulario de checkout"]
    L --> M["Confirmación simulada en el navegador"]
```

## Desarrollo y pruebas

Con Node.js 26 y npm, instalá las dependencias y ejecutá el servidor local.

```sh
npm ci
npm run dev
```

La tienda arranca en `http://127.0.0.1:3000`. Para usar Gemini en local, configurá `GEMINI_API_KEY` en un archivo `.env` ignorado por Git. En Vercel, configurá la clave como variable sensible del entorno correspondiente. `GEMINI_MODEL` permite seleccionar otro modelo disponible para la cuenta.

```sh
npx playwright install chromium
npm run lint
npm run test:e2e
```

Playwright levanta la compilación de producción en local y usa respuestas simuladas para las pruebas de interfaz. En Vercel, los pushes a `main` disparan el despliegue de producción. Después de publicar, comprobá una consulta de catálogo sin datos personales en el asistente y abrí la vista previa de Electro desde Astroform. El alcance de la auditoría y los controles se detallan en [SECURITY.md](SECURITY.md).
