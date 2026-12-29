// Carrito de pedido: estado, persistencia y avisos a la interfaz.

import { guardarAlmacen, leerAlmacen } from './almacen.js';
import { buscarProducto, normalizarSeleccion } from './catalogo.js';

const CLAVE_ALMACEN = 'aposento-alto:carrito:v1';
const MAX_CANTIDAD = 99;

function claveDe(id, seleccion) {
  const pares = Object.keys(seleccion)
    .sort()
    .map((nombre) => `${nombre}=${seleccion[nombre]}`)
    .join('|');
  return `${id}::${pares}`;
}

function limitarCantidad(valor) {
  const numero = Math.trunc(Number(valor));
  if (!Number.isFinite(numero)) return 1;
  return Math.min(MAX_CANTIDAD, Math.max(1, numero));
}

/** Limpia lo guardado: quita productos que ya no existen y une líneas repetidas. */
function depurar(bruto, catalogo) {
  if (!Array.isArray(bruto)) return [];

  const mapa = new Map();
  for (const item of bruto) {
    if (!item || typeof item !== 'object') continue;

    const producto = buscarProducto(catalogo, item.id);
    if (!producto || !producto.disponible) continue;

    const seleccion = normalizarSeleccion(producto, item.seleccion);
    const cantidad = limitarCantidad(item.cantidad);
    const clave = claveDe(producto.id, seleccion);
    const previa = mapa.get(clave);

    if (previa) previa.cantidad = limitarCantidad(previa.cantidad + cantidad);
    else mapa.set(clave, { clave, producto, seleccion, cantidad });
  }
  return [...mapa.values()];
}

export function crearCarrito(catalogo) {
  const oyentes = new Set();
  let partidas = depurar(leerAlmacen(CLAVE_ALMACEN, []), catalogo);

  const persistir = () => {
    guardarAlmacen(
      CLAVE_ALMACEN,
      partidas.map(({ producto, seleccion, cantidad }) => ({ id: producto.id, seleccion, cantidad })),
    );
  };

  const obtenerPartidas = () => partidas.map((partida) => ({
    ...partida,
    seleccion: { ...partida.seleccion },
    subtotal: partida.producto.precio == null ? null : partida.producto.precio * partida.cantidad,
  }));

  const obtenerTotales = () => {
    let unidades = 0;
    let subtotal = 0;
    let hayConsulta = false;
    for (const partida of partidas) {
      unidades += partida.cantidad;
      if (partida.producto.precio == null) hayConsulta = true;
      else subtotal += partida.producto.precio * partida.cantidad;
    }
    return { unidades, subtotal, hayConsulta };
  };

  const obtenerEstado = () => ({ partidas: obtenerPartidas(), totales: obtenerTotales() });

  const notificar = () => {
    const estado = obtenerEstado();
    oyentes.forEach((oyente) => oyente(estado));
  };

  const agregar = (producto, seleccion = {}, cantidad = 1) => {
    if (!producto || !producto.disponible) return;

    const seleccionLimpia = normalizarSeleccion(producto, seleccion);
    const clave = claveDe(producto.id, seleccionLimpia);
    const existente = partidas.find((partida) => partida.clave === clave);

    if (existente) existente.cantidad = limitarCantidad(existente.cantidad + Number(cantidad));
    else partidas.push({ clave, producto, seleccion: seleccionLimpia, cantidad: limitarCantidad(cantidad) });

    persistir();
    notificar();
  };

  const quitar = (clave) => {
    const antes = partidas.length;
    partidas = partidas.filter((partida) => partida.clave !== clave);
    if (partidas.length === antes) return;
    persistir();
    notificar();
  };

  const cambiarCantidad = (clave, cantidad) => {
    const partida = partidas.find((elemento) => elemento.clave === clave);
    if (!partida) return;

    const numero = Math.trunc(Number(cantidad));
    if (!Number.isFinite(numero) || numero < 1) {
      quitar(clave);
      return;
    }

    partida.cantidad = limitarCantidad(numero);
    persistir();
    notificar();
  };

  const vaciar = () => {
    if (!partidas.length) return;
    partidas = [];
    persistir();
    notificar();
  };

  /** Avisa al oyente en cada cambio y una vez al suscribirse. */
  const suscribir = (oyente) => {
    oyentes.add(oyente);
    oyente(obtenerEstado());
    return () => oyentes.delete(oyente);
  };

  return { obtenerEstado, agregar, cambiarCantidad, quitar, vaciar, suscribir, MAX_CANTIDAD };
}
