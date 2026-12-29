// Cabecera y pie compartidos por todas las páginas (una sola plantilla, sin duplicar HTML).

import { escapar } from '../core/formato.js';
import { enlaceContacto } from '../core/whatsapp.js';
import { ICONOS } from './iconos.js';

function enlaceNav(href, etiqueta, clave, pagina) {
  const actual = clave && pagina === clave;
  return `<a href="${href}"${actual ? ' aria-current="page"' : ''}>${etiqueta}</a>`;
}

function plantillaHeader(tienda, pagina) {
  const inicio = pagina === 'inicio';
  const enlaceTienda = inicio ? '#tienda' : 'index.html#tienda';
  const enlaceContactoPagina = inicio ? '#contacto' : 'index.html#contacto';

  return `
    <div class="announcement">
      <div class="container announcement-inner">
        <p>Pedidos por WhatsApp · <span data-tienda="envios">${escapar(tienda.envios || '')}</span></p>
        <a data-wa data-wa-texto="¡Hola! Quiero hacer un pedido." href="#" target="_blank" rel="noopener">
          ${ICONOS.whatsapp}
          <span data-tienda="whatsappVisible">${escapar(tienda.whatsappVisible || '')}</span>
        </a>
      </div>
    </div>

    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="index.html" aria-label="${escapar(tienda.nombre)} — Inicio">
          Aposento Alto<span class="brand-dot" aria-hidden="true">.</span>
        </a>

        <nav class="nav" id="nav-principal" aria-label="Navegación principal">
          ${enlaceNav('index.html', 'Inicio', 'inicio', pagina)}
          ${enlaceNav('catalogo.html', 'Catálogo', 'catalogo', pagina)}
          <a href="${enlaceTienda}">La tienda</a>
          <a href="${enlaceContactoPagina}">Contacto</a>
        </nav>

        <div class="header-actions">
          <a class="wa-icon" data-wa data-wa-texto="¡Hola! Quiero hacer un pedido." href="#" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">
            ${ICONOS.whatsapp}
          </a>
          <button class="cart-btn" type="button" data-carrito-abrir aria-haspopup="dialog" aria-controls="carrito-dialog" aria-label="Abrir pedido">
            ${ICONOS.bolsa}
            <span class="cart-btn-text">Pedido</span>
            <span class="cart-count" data-carrito-contador hidden>0</span>
          </button>
          <button class="burger" type="button" aria-expanded="false" aria-controls="nav-principal" aria-label="Abrir menú">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>`;
}

function plantillaFooter(tienda, pagina) {
  const inicio = pagina === 'inicio';
  const enlaceTienda = inicio ? '#tienda' : 'index.html#tienda';
  const enlaceContactoPagina = inicio ? '#contacto' : 'index.html#contacto';

  return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <p class="brand brand-footer">Aposento Alto<span class="brand-dot" aria-hidden="true">.</span></p>
          <p>${escapar(tienda.claim || '')}</p>
        </div>

        <nav class="footer-col" aria-label="Explorar">
          <h2>Explorar</h2>
          <a href="catalogo.html">Catálogo</a>
          <a href="${enlaceTienda}">La tienda</a>
          <a href="${enlaceContactoPagina}">Contacto</a>
        </nav>

        <div class="footer-col">
          <h2>Contacto</h2>
          <a data-wa data-wa-texto="¡Hola! Quiero hacer un pedido." href="#" target="_blank" rel="noopener">
            ${ICONOS.whatsapp}
            <span data-tienda="whatsappVisible">${escapar(tienda.whatsappVisible || '')}</span>
          </a>
          <p data-tienda="horario">${escapar(tienda.horario || '')}</p>
          <p data-tienda="direccion">${escapar(tienda.direccion || '')}</p>
        </div>
      </div>

      <div class="container footer-bottom">
        <p>© <span data-tienda="anio"></span> <span data-tienda="nombre">${escapar(tienda.nombre)}</span>. Todos los derechos reservados.</p>
        <p>Hecho con calma en Sibanicú.</p>
      </div>
    </footer>`;
}

function activarMenu(header) {
  const boton = header.querySelector('.burger');
  const nav = header.querySelector('.nav');
  if (!boton || !nav) return;

  const cerrar = () => {
    header.classList.remove('nav-abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  };

  boton.addEventListener('click', () => {
    const abierto = header.classList.toggle('nav-abierto');
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });

  nav.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', cerrar));

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && header.classList.contains('nav-abierto')) {
      cerrar();
      boton.focus();
    }
  });

  document.addEventListener('click', (evento) => {
    if (header.classList.contains('nav-abierto') && !header.contains(evento.target)) cerrar();
  });
}

/** Rellena cabecera, pie y los huecos [data-tienda] / [data-wa] de cada página. */
export function montarLayout(tienda, pagina) {
  const header = document.querySelector('[data-layout="header"]');
  const footer = document.querySelector('[data-layout="footer"]');

  if (header) {
    header.innerHTML = plantillaHeader(tienda, pagina);
    activarMenu(header);

    const barra = header.querySelector('.site-header');
    const alDesplazar = () => barra?.classList.toggle('scrolled', window.scrollY > 8);
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
  }

  if (footer) footer.innerHTML = plantillaFooter(tienda, pagina);

  document.querySelectorAll('[data-tienda]').forEach((elemento) => {
    const campo = elemento.dataset.tienda;
    if (campo === 'anio') {
      elemento.textContent = String(new Date().getFullYear());
    } else if (tienda[campo] != null) {
      elemento.textContent = String(tienda[campo]);
    }
  });

  document.querySelectorAll('[data-wa]').forEach((enlace) => {
    enlace.href = enlaceContacto(tienda, enlace.dataset.waTexto || '¡Hola! Quiero hacer un pedido.');
    enlace.target = '_blank';
    enlace.rel = 'noopener';
  });
}
