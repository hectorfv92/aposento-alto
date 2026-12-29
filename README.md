# Aposento Alto

Tienda de **accesorios para el hogar, uso personal y textiles**. Los pedidos se envían
por **WhatsApp** con el mensaje ya escrito.

Sitio estático: HTML, CSS y JavaScript sin dependencias ni compilación.

## Ver en local

```bash
npm start            # python3 -m http.server 3002 --bind 0.0.0.0
```

Abre `http://localhost:3002`. No abras los HTML con doble clic: el catálogo se carga
desde `data/*.json` y necesita un servidor.

## Comprobar los datos

```bash
npm run validate     # revisa tienda, productos, precios e imágenes
```

Ejecútalo siempre que cambies `data/productos.json` o `data/tienda.json`.

## Editar la tienda

- **Productos y precios:** `data/productos.json`. Un `precio` vacío (`null`) muestra «Consultar precio»; `"disponible": false` oculta la pieza.
- **Fotos:** `assets/img/productos/`. Usa el mismo nombre de archivo o cámbialo en el JSON.
- **WhatsApp:** `data/tienda.json` → `whatsapp` (solo dígitos, con código de país) y `whatsappVisible`.
- **Textos, envíos, horario y categorías:** `data/tienda.json`.
- **Colores y letras:** variables al inicio de `styles.css`.

## Cómo funciona WhatsApp

El catálogo de la app de WhatsApp Business no tiene una API pública de lectura, así que
la web usa su propio catálogo (`data/productos.json`) como fuente de verdad. Cada pedido
—un producto o el carrito completo— abre WhatsApp (`wa.me`) con el texto preparado.
Así no hacen falta servidores, tokens ni verificación de empresa.

Si más adelante quieres sincronizar el catálogo con la app o automatizar mensajes, hace
falta la **WhatsApp Business Cloud API** de Meta. El código está preparado para cambiar
solo `js/core/whatsapp.js`.

## Publicar con GitHub Pages

1. Entra a **Settings → Pages** del repositorio `hectorfv92/aposento-alto`.
2. En *Build and deployment*, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/ (root)`. Guarda.
4. En unos minutos la tienda estará en `https://hectorfv92.github.io/aposento-alto/`.

Todas las rutas son relativas, así que funciona en esa dirección sin cambios.

## Estructura

```
index.html · catalogo.html · producto.html   Páginas
styles.css                                   Estilos
data/tienda.json · data/productos.json       Datos editables
js/core/    Configuración, catálogo, carrito, WhatsApp, formato
js/ui/      Cabecera, pie, tarjetas, iconos, panel del pedido
js/pages/   Lógica de inicio, catálogo y producto
scripts/    Validación de datos
ARQUITECTURA.md   Decisiones, etapas y reglas del proyecto
```

## Antes de vender

- Revisa el número de WhatsApp en `data/tienda.json` (ahora: +53 52474421, tomado de la tienda de referencia).
- Sustituye las fotos por fotos propias cuando estén disponibles.
- Prueba un pedido completo desde el móvil y comprueba que el mensaje llega al WhatsApp correcto.
- Activa GitHub Pages.
