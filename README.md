# Aposento Alto

Página web de ventas de **Aposento Alto**, un retiro devocional de 21 días con guía diaria, audios de oración guiada y comunidad.

Es un sitio estático (HTML, CSS y JavaScript, sin dependencias ni compilación).

## Ver la página en local

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 3002
```

Luego visita `http://localhost:3002`.

## Publicar con GitHub Pages

1. Entra a **Settings → Pages** del repositorio.
2. En *Build and deployment*, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/ (root)`. Guarda.
4. En unos minutos la página estará en `https://hectorfv92.github.io/aposento-alto/`.

## Personalizar antes de vender

- **Enlace de pago:** en `index.html`, busca el botón «Quiero mi acceso ahora» y reemplaza `https://tu-enlace-de-pago.com` por tu enlace de Hotmart, Stripe, PayPal o similar.
- **Precio:** en la sección `#precio` de `index.html` ajusta `$47` y `$27`.
- **Testimonios:** en `#testimonios` reemplaza los textos de ejemplo por testimonios reales de tus clientes.
- **Contenido del producto:** en `#incluye` ajusta lo que realmente entregas (guía, audios, diario, bonos).
- **Colores y tipos de letra:** al inicio de `styles.css`, en `:root`.

## Estructura

```
index.html   Contenido y secciones de la página
styles.css   Estilos, diseño adaptable y animaciones
script.js    Menú móvil, acordeón de preguntas y animaciones de aparición
```
