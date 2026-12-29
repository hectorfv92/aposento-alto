// Punto de entrada: carga los datos, monta el layout y arranca la página actual.

import { cargarCatalogo } from './core/catalogo.js';
import { cargarTienda } from './core/config.js';
import { crearCarrito } from './core/carrito.js';
import { iniciarCarritoUI } from './ui/carrito-ui.js';
import { montarLayout } from './ui/layout.js';
import { estadoError } from './ui/componentes.js';
import { iniciarInicio } from './pages/inicio.js';
import { iniciarCatalogo } from './pages/catalogo.js';
import { iniciarProducto } from './pages/producto.js';

function mostrarError(causa) {
  const main = document.getElementById('contenido');
  if (!main) return;

  const contenedor = document.createElement('div');
  contenedor.className = 'container';
  contenedor.innerHTML = estadoError(
    'No se pudo cargar la tienda.',
    'Revisa tu conexión y vuelve a cargar la página. Si sigues con problemas, escríbenos por WhatsApp.',
  );
  main.prepend(contenedor);
  console.error(causa);
}

async function iniciar() {
  const pagina = document.body.dataset.page || '';

  try {
    const [tienda, catalogo] = await Promise.all([cargarTienda(), cargarCatalogo()]);
    montarLayout(tienda, pagina);

    const carrito = crearCarrito(catalogo);
    const carritoUI = iniciarCarritoUI(tienda, carrito);

    if (pagina === 'inicio') iniciarInicio(tienda, catalogo);
    else if (pagina === 'catalogo') iniciarCatalogo(tienda, catalogo);
    else if (pagina === 'producto') iniciarProducto(tienda, catalogo, carrito, carritoUI);

    document.body.classList.add('cargado');
  } catch (error) {
    mostrarError(error);
  }
}

iniciar();
