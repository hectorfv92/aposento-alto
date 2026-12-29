// Componentes de interfaz que se repiten entre páginas.

import { escapar, formatearPrecio } from '../core/formato.js';

/** URL pública del detalle de un producto. */
export function urlProducto(producto) {
  return `producto.html?id=${encodeURIComponent(producto.id)}`;
}

export function tarjetaProducto(producto, tienda) {
  const url = urlProducto(producto);
  const insignias = [
    producto.nuevo ? '<span class="badge badge-nuevo">Nuevo</span>' : '',
    producto.disponible ? '' : '<span class="badge badge-agotado">Agotado</span>',
  ].join('');

  const media = producto.imagen
    ? `<img src="${escapar(producto.imagen)}" alt="" width="760" height="1000" loading="lazy" decoding="async">`
    : '';

  return `
    <article class="product-card">
      <a class="product-card__media" href="${url}" tabindex="-1" aria-hidden="true">
        ${media}
        ${insignias}
      </a>
      <div class="product-card__body">
        <p class="product-card__cat">${escapar(producto.categoria)}</p>
        <h3 class="product-card__name"><a href="${url}">${escapar(producto.nombre)}</a></h3>
        <p class="product-card__price">${escapar(formatearPrecio(producto.precio, tienda))}</p>
      </div>
    </article>`;
}

/** Bloque para listas vacías o productos no encontrados. */
export function estadoVacio(titulo, texto, accion = null) {
  let boton = '';
  if (accion?.tipo === 'enlace') {
    boton = `<a class="btn btn-primary" href="${escapar(accion.href)}">${escapar(accion.texto)}</a>`;
  } else if (accion?.tipo === 'button') {
    boton = `<button class="btn btn-primary" type="button" data-accion="${escapar(accion.accion)}">${escapar(accion.texto)}</button>`;
  }

  return `
    <div class="empty-state">
      <p class="empty-state__title">${escapar(titulo)}</p>
      <p>${escapar(texto)}</p>
      ${boton}
    </div>`;
}

/** Bloque de error cuando no se pueden cargar los datos. */
export function estadoError(titulo, texto) {
  return `
    <div class="data-error" role="alert">
      <p><strong>${escapar(titulo)}</strong></p>
      <p>${escapar(texto)}</p>
    </div>`;
}
