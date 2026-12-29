# Arquitectura · Aposento Alto

Tienda de accesorios para el hogar, uso personal y textiles. Los pedidos llegan por
WhatsApp con el mensaje ya escrito. El sitio es estático (HTML, CSS y JavaScript sin
dependencias ni compilación), igual que la tienda de referencia.

## 1. Decisión clave: WhatsApp Business

**El catálogo de la app de WhatsApp Business no se puede leer desde una web.**
Meta no ofrece una API pública para consultar ese catálogo. Las opciones reales son:

| Opción | Qué implica | Cuándo usarla |
| --- | --- | --- |
| Enlace `wa.me` (la que usa la tienda) | El catálogo vive en `data/productos.json` y cada botón abre WhatsApp con el pedido escrito. No necesita servidores, tokens ni verificación. | Ahora. Funciona con el número normal o Business. |
| WhatsApp Business Cloud API | API oficial de Meta. Permite gestionar productos y enviar mensajes, pero exige cuenta de empresa verificada, número dedicado, token y un servidor. | Cuando el volumen lo justifique. |

La parte de WhatsApp está aislada en `js/core/whatsapp.js`. Si más adelante se usa la
Cloud API, solo se cambia la forma de enviar: las páginas y el carrito no se tocan.

El catálogo de la web y el catálogo de la app de WhatsApp Business **no se sincronizan
solos**. Hay que mantener los dos actualizados, o pasar a la Cloud API.

## 2. Etapas del proyecto

| Etapa | Qué incluye | Entregable | Estado |
| --- | --- | --- | --- |
| 0. Datos | Catálogo real tomado de la tienda de referencia, configuración única, imágenes optimizadas. | `data/tienda.json`, `data/productos.json`, `assets/img/` | Hecha |
| 1. Validación de datos | Script sin dependencias que comprueba campos, ids, precios e imágenes. | `scripts/validar-datos.mjs` | Hecha |
| 2. Núcleo | Configuración, catálogo (filtrar, ordenar, relacionados), formato, almacenamiento, carrito y enlaces de WhatsApp. | `js/core/` | Hecha |
| 3. Componentes | Cabecera y pie compartidos, tarjetas de producto, estados vacíos, iconos y panel del pedido. | `js/ui/` | Hecha |
| 4. Páginas | Inicio, catálogo con búsqueda/filtros/orden, detalle de producto. | `index.html`, `catalogo.html`, `producto.html`, `js/pages/` | Hecha |
| 5. Calidad | HTML semántico, teclado, foco, contraste, estados de carga/error/vacío, rendimiento de imágenes. | `styles.css`, pruebas manuales | Hecha |
| 6. Publicación | Activar GitHub Pages (lo hace el dueño) y comprobar el sitio publicado. | URL pública | Pendiente del dueño |
| 7. Evolución | Cloud API de WhatsApp, panel para editar productos, pagos en línea, dominio propio, fotos propias por producto. | — | Futuro |

## 3. Estructura

```
index.html              Inicio
catalogo.html           Catálogo
producto.html           Detalle (?id=slug)
styles.css              Diseño completo (tokens, componentes, páginas y móvil)
data/tienda.json        Configuración: WhatsApp, moneda, textos, categorías
data/productos.json     Catálogo: una lista de productos
js/main.js              Arranque: carga datos, monta layout e inicia la página
js/core/                Lógica sin interfaz (reutilizable)
  config.js             Carga y valida la tienda
  catalogo.js           Normaliza, busca, filtra, ordena y relaciona productos
  carrito.js            Estado del pedido, persistencia y avisos
  whatsapp.js           Mensajes y enlaces wa.me
  formato.js            Escapado HTML, precios, texto normalizado, URL
  almacen.js            localStorage seguro
js/ui/                  Interfaz reutilizable
  layout.js             Cabecera y pie compartidos; enlaces de WhatsApp
  componentes.js        Tarjeta de producto, estado vacío, error
  carrito-ui.js         Panel lateral del pedido
  iconos.js             SVGs reutilizables
js/pages/               Una función por página
  inicio.js  catalogo.js  producto.js
scripts/validar-datos.mjs  Validación del catálogo
assets/img/             Imágenes optimizadas (JPG) y favicon
```

### Reglas de dependencia

```
pages ──▶ ui ──▶ core ──▶ data (JSON)
```

- `core/` no toca el DOM ni conoce componentes visuales. Se puede probar con Node.
- `ui/` solo depende de `core/` y de sus iconos.
- `pages/` orquesta: lee el DOM de su página, llama a `ui/` y `core/`.
- Ninguna página duplica cabecera, pie, tarjeta de producto ni mensaje de WhatsApp.
- Los textos visibles se escapan con `escapar()` antes de entrar en HTML.

## 4. Contrato de datos

### `data/tienda.json`

| Campo | Uso |
| --- | --- |
| `nombre`, `claim`, `direccion`, `horario`, `envios` | Textos de cabecera, pie y contacto |
| `whatsapp` | Solo dígitos con código de país. Es el número que recibe los pedidos |
| `whatsappVisible` | Formato legible del número |
| `moneda`, `locale`, `mostrarPrecios`, `textoConsultar` | Precios |
| `categorias` | Orden preferido de las categorías |
| `saludoWhatsapp`, `cierreWhatsapp` | Plantilla del mensaje |
| `historiaTitulo`, `historiaTexto` | Bloque «La tienda» del inicio |

### `data/productos.json`

Cada producto tiene:

```json
{
  "id": "bebe-manta",
  "nombre": "Mantitas para bebé",
  "categoria": "Textil",
  "precio": 3800,
  "imagen": "assets/img/productos/mantitas-para-bebe.jpg",
  "descripcion": "Mantitas estampadas para bebés",
  "detalles": [{ "etiqueta": "Material", "valor": "Algodón" }],
  "variantes": [{ "nombre": "Talla", "opciones": ["S", "M"] }],
  "sku": "BEB-TAS_1",
  "destacado": true,
  "nuevo": true,
  "disponible": true
}
```

- `precio`: número o `null` para «Consultar precio».
- `id`: slug en minúsculas, único. Es la dirección `producto.html?id=<id>`.
- `destacado`: aparece en «Lo que más se pide».
- `disponible: false`: se oculta del catálogo y del carrito.
- Los campos opcionales se normalizan en `js/core/catalogo.js` (valores por defecto seguros).

El script `npm run validate` comprueba todo esto antes de publicar.

## 5. Flujo de un pedido

1. El usuario navega el catálogo (búsqueda, categoría y orden sincronizados con la URL).
2. En el detalle elige variantes y cantidad.
3. «Añadir al pedido» guarda la línea en `localStorage` (clave versionada) y abre el panel.
4. El panel calcula totales, une líneas iguales y limita cantidades (1–99).
5. «Enviar pedido por WhatsApp» abre `wa.me/<número>` con todas las líneas y el total.
6. «Pedir ahora por WhatsApp» envía solo el producto actual sin pasar por el panel.
7. El carrito guardado se limpia solo de productos que ya no existen o no están disponibles.

## 6. Interfaz y usabilidad

- Móvil primero: rejilla de 1 columna, 2 columnas de tarjetas en pantallas pequeñas.
- HTML semántico: `header`, `nav`, `main`, `section`, `footer`, un solo `h1` por página.
- Teclado: enlace «Saltar al contenido», foco visible, panel del pedido con `<dialog>` nativo
  (atrapa el foco, cierra con Escape), menú móvil con `aria-expanded`.
- El contador de resultados y el carrito usan regiones en vivo (`aria-live`, `role="status"`).
- Estados claros: cargando, vacío, sin resultados, producto no encontrado y error de datos.
- Imágenes con tamaño declarado, `loading="lazy"` fuera de la primera pantalla y peso reducido.
- Respeta `prefers-reduced-motion`.
- Colores con contraste suficiente sobre crema y verde oscuro; tipografía Fraunces + Inter.

## 7. Errores comunes de IA que se evitaron

- **Inventar datos**: precios, productos, número y textos salen de la tienda de referencia.
- **Duplicar HTML**: cabecera, pie y tarjetas se generan una sola vez.
- **Romper con datos raros**: precios vacíos, sin variantes o sin detalles no fallan.
- **XSS**: todo dato del JSON se escapa antes de insertarse como HTML.
- **Depender de rutas absolutas**: todas las rutas son relativas; funciona en
  `usuario.github.io/repositorio/`.
- **Perder el carrito**: se guarda con una clave versionada y se valida al cargar.
- **Enlaces de WhatsApp mal formados**: el número se limpia y el texto se codifica.
- **Formularios inútiles**: el pedido no pasa por un backend que no existe; va a WhatsApp.
- **Dependencias y compilación innecesarias**: cero paquetes, cero paso de build.
- **Errores silenciosos**: si falla la carga de datos se muestra un aviso visible.
- **Hotlinks**: las imágenes están en el propio repositorio, no en el sitio de referencia.

## 8. Cómo cambiar cosas

- **Número de WhatsApp**: `data/tienda.json` → `whatsapp` y `whatsappVisible`.
- **Producto nuevo**: añade un objeto a `data/productos.json`, sube la foto a
  `assets/img/productos/` y ejecuta `npm run validate`.
- **Ocultar un producto**: `"disponible": false`.
- **Categoría nueva**: añádela a `categorias` en `data/tienda.json` (el orden manda).
- **Colores y tipos**: variables al inicio de `styles.css`.

## 9. Limitaciones conocidas

- Las fotos de producto vienen de la tienda de referencia; conviene sustituirlas por fotos
  propias con el mismo nombre de archivo.
- Si el navegador bloquea `localStorage`, el carrito funciona en memoria durante la visita.
- El catálogo necesita JavaScript y un servidor HTTP (GitHub Pages o `npm start`); abrir
  los HTML con doble clic (`file://`) no carga los JSON.
- No hay pasarela de pago: el pago y la entrega se acuerdan en WhatsApp.
