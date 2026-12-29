// Página de detalle: opciones, cantidad, pedido directo y añadir al pedido.

import { escapar, formatearPrecio, leerParametro } from '../core/formato.js';
import {
  buscarProducto,
  normalizarSeleccion,
  productosRelacionados,
  seleccionInicial,
} from '../core/catalogo.js';
import { enlaceWhatsApp, mensajeProducto } from '../core/whatsapp.js';
import { estadoVacio, tarjetaProducto } from '../ui/componentes.js';
import { ICONOS } from '../ui/iconos.js';

const MAX_CANTIDAD = 99;

export function iniciarProducto(tienda, catalogo, carrito, carritoUI) {
  const contenedor = document.getElementById('producto-detalle');
  const miga = document.getElementById('miga');
  const seccionRelacionados = document.getElementById('relacionados');
  const gridRelacionados = document.getElementById('grid-relacionados');
  if (!contenedor) return;

  const id = leerParametro('id');
  const producto = id ? buscarProducto(catalogo, id) : null;

  if (!producto) {
    document.title = `Pieza no encontrada · ${tienda.nombre}`;
    if (miga) {
      miga.innerHTML = '<a href="index.html">Inicio</a> / <a href="catalogo.html">Catálogo</a> / <span aria-current="page">Pieza no encontrada</span>';
    }
    contenedor.innerHTML = estadoVacio(
      'No encontramos esta pieza',
      'Puede que ya no esté en el catálogo. Mira el resto de la selección o escríbenos por WhatsApp.',
      { tipo: 'enlace', href: 'catalogo.html', texto: 'Ver el catálogo' },
    );
    contenedor.removeAttribute('aria-busy');
    if (seccionRelacionados) seccionRelacionados.hidden = true;
    return;
  }

  document.title = `${producto.nombre} · ${tienda.nombre}`;
  const metaDescripcion = document.querySelector('meta[name="description"]');
  if (metaDescripcion) metaDescripcion.setAttribute('content', producto.descripcion || tienda.descripcionCorta || '');

  if (miga) {
    miga.innerHTML = `
      <a href="index.html">Inicio</a> <span aria-hidden="true">/</span>
      <a href="catalogo.html">Catálogo</a> <span aria-hidden="true">/</span>
      <a href="catalogo.html?cat=${encodeURIComponent(producto.categoria)}">${escapar(producto.categoria)}</a> <span aria-hidden="true">/</span>
      <span aria-current="page">${escapar(producto.nombre)}</span>`;
  }

  let seleccion = seleccionInicial(producto);
  let cantidad = 1;

  const insignias = [
    producto.nuevo ? '<span class="badge badge-nuevo">Nuevo</span>' : '',
    producto.disponible ? '' : '<span class="badge badge-agotado">Agotado</span>',
  ].join('');

  const detalles = producto.detalles.length
    ? `<dl class="specs">${producto.detalles
        .map((detalle) => `<div><dt>${escapar(detalle.etiqueta)}</dt><dd>${escapar(detalle.valor)}</dd></div>`)
        .join('')}</dl>`
    : '';

  const variantes = producto.variantes.map((variante, indice) => `
    <fieldset class="option-group">
      <legend>${escapar(variante.nombre)}</legend>
      <div class="option-list">
        ${variante.opciones.map((opcion, posicion) => `
          <label class="option">
            <input type="radio" name="variante-${indice}" value="${escapar(opcion)}" data-variante="${escapar(variante.nombre)}"${posicion === 0 ? ' checked' : ''}>
            <span>${escapar(opcion)}</span>
          </label>`).join('')}
      </div>
    </fieldset>`).join('');

  const acciones = producto.disponible
    ? `
      <div class="buy-row">
        <div class="qty" role="group" aria-label="Cantidad">
          <button type="button" data-paso="-1" aria-label="Restar una unidad">−</button>
          <input id="cantidad" type="number" inputmode="numeric" min="1" max="${MAX_CANTIDAD}" step="1" value="1" aria-label="Cantidad">
          <button type="button" data-paso="1" aria-label="Sumar una unidad">+</button>
        </div>
        <button class="btn btn-primary btn-lg" type="button" data-accion="anadir">Añadir al pedido</button>
      </div>
      <a class="btn btn-wa btn-lg btn-block" data-accion="directo" href="#" target="_blank" rel="noopener">
        ${ICONOS.whatsapp} Pedir ahora por WhatsApp
      </a>
      <p class="product-note">Se abrirá WhatsApp con tu pedido escrito. Confirmamos disponibilidad, forma de pago y entrega.</p>`
    : '<p class="product-note">Esta pieza está agotada por ahora. Escríbenos por WhatsApp y te avisamos cuando vuelva.</p>';

  contenedor.innerHTML = `
    <div class="product-layout">
      <figure class="product-media">
        ${producto.imagen
          ? `<img src="${escapar(producto.imagen)}" alt="${escapar(producto.nombre)}" width="760" height="1000" fetchpriority="high" decoding="async">`
          : ''}
        ${insignias}
      </figure>

      <div class="product-info">
        <p class="eyebrow">
          <a href="catalogo.html?cat=${encodeURIComponent(producto.categoria)}">${escapar(producto.categoria)}</a>
        </p>
        <h1>${escapar(producto.nombre)}</h1>
        <p class="product-price">${escapar(formatearPrecio(producto.precio, tienda))}</p>
        ${producto.descripcion ? `<p class="product-desc">${escapar(producto.descripcion)}</p>` : ''}
        ${detalles}
        ${variantes}
        ${acciones}
        <ul class="product-trust">
          <li>${escapar(tienda.envios || 'Consulta la entrega por WhatsApp')}</li>
          <li>Atención directa por WhatsApp</li>
        </ul>
      </div>
    </div>`;

  const enlaceDirecto = contenedor.querySelector('[data-accion="directo"]');
  const inputCantidad = contenedor.querySelector('#cantidad');

  function actualizarEnlaceDirecto() {
    if (!enlaceDirecto) return;
    enlaceDirecto.href = enlaceWhatsApp(tienda, mensajeProducto(tienda, producto, seleccion, cantidad));
  }

  function fijarCantidad(valor) {
    const numero = Math.trunc(Number(valor));
    cantidad = Number.isFinite(numero) ? Math.min(MAX_CANTIDAD, Math.max(1, numero)) : 1;
    if (inputCantidad) inputCantidad.value = String(cantidad);
    actualizarEnlaceDirecto();
  }

  contenedor.addEventListener('change', (evento) => {
    const radio = evento.target.closest('input[data-variante]');
    if (radio) {
      seleccion = normalizarSeleccion(producto, { ...seleccion, [radio.dataset.variante]: radio.value });
      actualizarEnlaceDirecto();
      return;
    }
    if (evento.target === inputCantidad) fijarCantidad(inputCantidad.value);
  });

  inputCantidad?.addEventListener('input', () => {
    const numero = Math.trunc(Number(inputCantidad.value));
    if (Number.isFinite(numero) && numero >= 1 && numero <= MAX_CANTIDAD) {
      cantidad = numero;
      actualizarEnlaceDirecto();
    }
  });

  contenedor.addEventListener('click', (evento) => {
    const paso = evento.target.closest('[data-paso]');
    if (paso) {
      fijarCantidad(cantidad + Number(paso.dataset.paso));
      return;
    }
    if (evento.target.closest('[data-accion="anadir"]')) {
      carrito.agregar(producto, seleccion, cantidad);
      carritoUI.abrir();
    }
  });

  if (gridRelacionados && seccionRelacionados) {
    const relacionados = productosRelacionados(catalogo, producto, 4);
    if (relacionados.length) {
      gridRelacionados.innerHTML = relacionados.map((otro) => tarjetaProducto(otro, tienda)).join('');
      seccionRelacionados.hidden = false;
    } else {
      seccionRelacionados.hidden = true;
    }
  }

  actualizarEnlaceDirecto();
  contenedor.removeAttribute('aria-busy');
}
