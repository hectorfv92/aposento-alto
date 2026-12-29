// Panel del pedido: muestra el carrito, actualiza el contador y prepara el enlace de WhatsApp.

import { escapar, formatearPrecio } from '../core/formato.js';
import { enlaceWhatsApp, mensajePedido } from '../core/whatsapp.js';
import { ICONOS } from './iconos.js';

function plantillaDialogo() {
  return `
    <div class="cart-panel">
      <header class="cart-head">
        <h2 id="carrito-titulo">Tu pedido</h2>
        <button class="icon-btn" type="button" data-carrito-cerrar aria-label="Cerrar pedido">${ICONOS.cerrar}</button>
      </header>
      <div class="cart-body" data-carrito-cuerpo></div>
    </div>`;
}

function plantillaVacio(tienda) {
  return `
    <div class="cart-empty">
      <span class="cart-empty-icon" aria-hidden="true">${ICONOS.bolsa}</span>
      <p class="cart-empty-title">Tu pedido está vacío.</p>
      <p>Elige las piezas que quieras y las preparamos juntas en un solo mensaje de WhatsApp.</p>
      <a class="btn btn-primary" href="catalogo.html" data-carrito-cerrar>Ver el catálogo</a>
      <p class="cart-empty-note">Entrega: ${escapar(tienda.envios || 'consúltanos por WhatsApp')}</p>
    </div>`;
}

function plantillaPartida(partida, tienda, maximo) {
  const { producto, seleccion, cantidad, subtotal } = partida;
  const opciones = Object.entries(seleccion)
    .filter(([, valor]) => valor)
    .map(([nombre, valor]) => `${nombre}: ${valor}`)
    .join(' · ');
  const precio = formatearPrecio(producto.precio, tienda);
  const url = `producto.html?id=${encodeURIComponent(producto.id)}`;

  return `
    <li class="cart-item" data-clave="${escapar(partida.clave)}">
      <img class="cart-item-img" src="${escapar(producto.imagen)}" alt="" width="64" height="80" loading="lazy">
      <div class="cart-item-info">
        <a class="cart-item-name" href="${url}" data-carrito-cerrar>${escapar(producto.nombre)}</a>
        ${opciones ? `<p class="cart-item-opts">${escapar(opciones)}</p>` : ''}
        <p class="cart-item-price">${escapar(precio)}${producto.precio == null ? '' : ' c/u'}</p>
        <div class="qty qty-sm">
          <button type="button" data-cantidad="restar" aria-label="Quitar una unidad de ${escapar(producto.nombre)}">−</button>
          <span aria-label="Cantidad: ${cantidad}">${cantidad}</span>
          <button type="button" data-cantidad="sumar" aria-label="Añadir una unidad de ${escapar(producto.nombre)}"${cantidad >= maximo ? ' disabled' : ''}>+</button>
        </div>
      </div>
      <div class="cart-item-end">
        <button class="icon-btn" type="button" data-quitar aria-label="Quitar ${escapar(producto.nombre)} del pedido">${ICONOS.cerrar}</button>
        <span class="cart-item-subtotal">${subtotal == null ? escapar(tienda.textoConsultar) : escapar(formatearPrecio(subtotal, tienda))}</span>
      </div>
    </li>`;
}

export function iniciarCarritoUI(tienda, carrito) {
  const dialogo = document.createElement('dialog');
  dialogo.id = 'carrito-dialog';
  dialogo.className = 'cart-dialog';
  dialogo.setAttribute('aria-labelledby', 'carrito-titulo');
  dialogo.innerHTML = plantillaDialogo();
  document.body.appendChild(dialogo);

  const cuerpo = dialogo.querySelector('[data-carrito-cuerpo]');
  const botonAbrir = document.querySelector('[data-carrito-abrir]');
  const contador = document.querySelector('[data-carrito-contador]');

  function pintar(estado) {
    const { partidas, totales } = estado;

    if (!partidas.length) {
      cuerpo.innerHTML = plantillaVacio(tienda);
    } else {
      const totalEtiqueta = totales.hayConsulta ? 'Total aprox.' : 'Total';
      const enlace = enlaceWhatsApp(tienda, mensajePedido(tienda, partidas, totales));

      cuerpo.innerHTML = `
        <ul class="cart-list">
          ${partidas.map((partida) => plantillaPartida(partida, tienda, carrito.MAX_CANTIDAD)).join('')}
        </ul>
        <div class="cart-summary">
          <div class="cart-total">
            <span>${totalEtiqueta}</span>
            <strong>${escapar(formatearPrecio(totales.subtotal, tienda))}</strong>
          </div>
          ${totales.hayConsulta
            ? '<p class="cart-note">Hay artículos con precio a consultar. Te lo confirmamos por WhatsApp.</p>'
            : ''}
          <a class="btn btn-wa btn-block btn-lg" data-carrito-enviar href="${escapar(enlace)}" target="_blank" rel="noopener">
            ${ICONOS.whatsapp} Enviar pedido por WhatsApp
          </a>
          <button class="btn-text" type="button" data-carrito-vaciar>Vaciar pedido</button>
        </div>`;
    }

    if (contador) {
      contador.textContent = String(totales.unidades);
      contador.hidden = totales.unidades === 0;
    }
    if (botonAbrir) {
      const texto = totales.unidades === 0
        ? 'Abrir pedido (vacío)'
        : `Abrir pedido, ${totales.unidades} ${totales.unidades === 1 ? 'artículo' : 'artículos'}`;
      botonAbrir.setAttribute('aria-label', texto);
    }
  }

  function enfocarEnCuerpo(clave, selector) {
    const item = clave
      ? [...cuerpo.querySelectorAll('[data-clave]')].find((elemento) => elemento.dataset.clave === clave)
      : null;
    const destino = item?.querySelector(selector)
      || cuerpo.querySelector('a.btn, [data-quitar]')
      || dialogo.querySelector('[data-carrito-cerrar]');
    destino?.focus();
  }

  function abrir() {
    if (!dialogo.open) dialogo.showModal();
    document.body.classList.add('sin-scroll');
  }

  function cerrar() {
    if (dialogo.open) dialogo.close();
  }

  cuerpo.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;

    if (boton.matches('[data-carrito-vaciar]')) {
      carrito.vaciar();
      enfocarEnCuerpo(null, 'a.btn');
      return;
    }

    const item = boton.closest('[data-clave]');
    if (!item) return;
    const clave = item.dataset.clave;

    if (boton.matches('[data-quitar]')) {
      carrito.quitar(clave);
      enfocarEnCuerpo(null, '[data-quitar]');
      return;
    }

    if (boton.matches('[data-cantidad]')) {
      const partida = carrito.obtenerEstado().partidas.find((elemento) => elemento.clave === clave);
      if (!partida) return;
      const sumar = boton.dataset.cantidad === 'sumar';
      carrito.cambiarCantidad(clave, partida.cantidad + (sumar ? 1 : -1));
      enfocarEnCuerpo(clave, sumar ? '[data-cantidad="sumar"]' : '[data-cantidad="restar"]');
    }
  });

  dialogo.querySelector('[data-carrito-cerrar]').addEventListener('click', cerrar);

  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) cerrar();
  });

  dialogo.addEventListener('close', () => {
    document.body.classList.remove('sin-scroll');
  });

  botonAbrir?.addEventListener('click', abrir);

  carrito.suscribir(pintar);

  return { abrir, cerrar, dialogo };
}
