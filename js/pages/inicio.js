// Página de inicio: selección de productos, categorías y texto de la tienda.

import { escapar } from '../core/formato.js';
import { categoriasDe, productosDestacados } from '../core/catalogo.js';
import { estadoVacio, tarjetaProducto } from '../ui/componentes.js';
import { ICONOS } from '../ui/iconos.js';

export function iniciarInicio(tienda, catalogo) {
  const gridDestacados = document.getElementById('grid-destacados');
  const gridCategorias = document.getElementById('grid-categorias');
  const seccionCategorias = document.getElementById('categorias');
  const tituloTienda = document.getElementById('titulo-tienda');
  const historia = document.getElementById('historia-texto');

  if (gridDestacados) {
    const destacados = productosDestacados(catalogo, 4);
    gridDestacados.innerHTML = destacados.length
      ? destacados.map((producto) => tarjetaProducto(producto, tienda)).join('')
      : estadoVacio('Pronto tendremos piezas nuevas', 'Escríbenos por WhatsApp y te contamos qué está por llegar.');
  }

  if (gridCategorias) {
    const categorias = categoriasDe(catalogo, tienda.categorias);
    if (!categorias.length) {
      if (seccionCategorias) seccionCategorias.hidden = true;
    } else {
      gridCategorias.innerHTML = categorias.map((categoria) => `
        <a class="category-card" href="catalogo.html?cat=${encodeURIComponent(categoria.nombre)}">
          <span class="category-card__kicker">${categoria.cantidad} ${categoria.cantidad === 1 ? 'pieza' : 'piezas'}</span>
          <span class="category-card__name">${escapar(categoria.nombre)}</span>
          <span class="category-card__arrow" aria-hidden="true">${ICONOS.flecha}</span>
        </a>`).join('');
    }
  }

  if (tituloTienda && tienda.historiaTitulo) tituloTienda.textContent = tienda.historiaTitulo;

  if (historia && Array.isArray(tienda.historiaTexto)) {
    historia.innerHTML = tienda.historiaTexto
      .map((parrafo) => `<p>${escapar(parrafo)}</p>`)
      .join('');
  }
}
