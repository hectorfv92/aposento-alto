// Página de catálogo: búsqueda, filtros por categoría, orden y estado en la URL.

import { actualizarParametros, debounce, escapar, leerParametro } from '../core/formato.js';
import { categoriasDe, filtrarProductos, ordenarProductos } from '../core/catalogo.js';
import { estadoVacio, tarjetaProducto } from '../ui/componentes.js';

const ORDENES_VALIDOS = ['relevancia', 'precio-asc', 'precio-desc', 'nombre'];
const MAX_TEXTO = 80;

export function iniciarCatalogo(tienda, catalogo) {
  const grid = document.getElementById('grid-catalogo');
  const chips = document.getElementById('filtros-categoria');
  const buscador = document.getElementById('buscar');
  const selectorOrden = document.getElementById('orden');
  const contador = document.getElementById('contador-resultados');
  const botonLimpiar = document.getElementById('limpiar');
  if (!grid) return;

  const categorias = categoriasDe(catalogo, tienda.categorias);
  const nombresCategorias = categorias.map((categoria) => categoria.nombre);

  const estado = {
    categoria: nombresCategorias.includes(leerParametro('cat')) ? leerParametro('cat') : '',
    texto: (leerParametro('q') || '').trim().slice(0, MAX_TEXTO),
    orden: ORDENES_VALIDOS.includes(leerParametro('orden')) ? leerParametro('orden') : 'relevancia',
  };

  const totalActivos = catalogo.filter((producto) => producto.disponible).length;
  const opcionesChips = [
    { nombre: '', etiqueta: 'Todas', cantidad: totalActivos },
    ...categorias,
  ];

  function pintarChips() {
    if (!chips) return;
    chips.innerHTML = opcionesChips.map((opcion) => `
      <button class="chip" type="button" data-categoria="${escapar(opcion.nombre)}" aria-pressed="${opcion.nombre === estado.categoria}">
        ${escapar(opcion.etiqueta || opcion.nombre)}
        <span class="chip-count">${opcion.cantidad}</span>
      </button>`).join('');
  }

  function actualizarChips() {
    chips?.querySelectorAll('[data-categoria]').forEach((boton) => {
      boton.setAttribute('aria-pressed', String(boton.dataset.categoria === estado.categoria));
    });
  }

  function pintar() {
    const filtrados = ordenarProductos(filtrarProductos(catalogo, estado), estado.orden);

    grid.innerHTML = filtrados.length
      ? filtrados.map((producto) => tarjetaProducto(producto, tienda)).join('')
      : estadoVacio(
          'No encontramos piezas',
          'Prueba con otra palabra o cambia de categoría. También puedes escribirnos por WhatsApp y te ayudamos a encontrar lo que buscas.',
          { tipo: 'button', accion: 'limpiar', texto: 'Limpiar filtros' },
        );

    if (contador) {
      contador.textContent = filtrados.length === 1 ? '1 pieza' : `${filtrados.length} piezas`;
    }
    if (botonLimpiar) botonLimpiar.hidden = !estado.categoria && !estado.texto;

    actualizarParametros({
      cat: estado.categoria,
      q: estado.texto,
      orden: estado.orden === 'relevancia' ? '' : estado.orden,
    });
  }

  function restablecer() {
    estado.categoria = '';
    estado.texto = '';
    estado.orden = 'relevancia';
    if (buscador) buscador.value = '';
    if (selectorOrden) selectorOrden.value = 'relevancia';
    actualizarChips();
    pintar();
    chips?.querySelector('[data-categoria=""]')?.focus();
  }

  if (buscador) {
    buscador.value = estado.texto;
    const alBuscar = debounce(() => {
      estado.texto = buscador.value.trim().slice(0, MAX_TEXTO);
      pintar();
    }, 180);
    buscador.addEventListener('input', alBuscar);
    buscador.addEventListener('search', () => {
      estado.texto = buscador.value.trim().slice(0, MAX_TEXTO);
      pintar();
    });
  }

  if (selectorOrden) {
    selectorOrden.value = estado.orden;
    selectorOrden.addEventListener('change', () => {
      estado.orden = ORDENES_VALIDOS.includes(selectorOrden.value) ? selectorOrden.value : 'relevancia';
      pintar();
    });
  }

  chips?.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-categoria]');
    if (!boton) return;
    estado.categoria = boton.dataset.categoria;
    actualizarChips();
    pintar();
  });

  botonLimpiar?.addEventListener('click', restablecer);

  grid.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-accion="limpiar"]')) restablecer();
  });

  pintarChips();
  pintar();
}
