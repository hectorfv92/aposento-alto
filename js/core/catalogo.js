// Capa de datos del catálogo. Las funciones son puras y reciben la lista ya cargada.

import { normalizarTexto } from './formato.js';

const RUTA_CATALOGO = 'data/productos.json';

export async function cargarCatalogo() {
  const respuesta = await fetch(RUTA_CATALOGO, { cache: 'no-cache' });
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar el catálogo (HTTP ${respuesta.status}).`);
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    throw new Error('El archivo data/productos.json debe contener una lista de productos.');
  }

  const vistos = new Set();
  const catalogo = [];
  for (const bruto of datos) {
    const producto = normalizarProducto(bruto);
    if (!producto) continue;
    if (vistos.has(producto.id)) {
      console.warn(`Producto duplicado ignorado: ${producto.id}`);
      continue;
    }
    vistos.add(producto.id);
    catalogo.push(producto);
  }
  return Object.freeze(catalogo);
}

function normalizarProducto(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  const id = String(bruto.id ?? '').trim();
  const nombre = String(bruto.nombre ?? '').trim();
  if (!id || !nombre) return null;

  const precioBruto = bruto.precio;
  const precio = precioBruto === '' || precioBruto == null ? null : Number(precioBruto);

  const detalles = Array.isArray(bruto.detalles)
    ? bruto.detalles
        .filter((d) => d && d.etiqueta && d.valor)
        .map((d) => ({ etiqueta: String(d.etiqueta), valor: String(d.valor) }))
    : [];

  const variantes = Array.isArray(bruto.variantes)
    ? bruto.variantes
        .filter((v) => v && v.nombre && Array.isArray(v.opciones) && v.opciones.length)
        .map((v) => ({ nombre: String(v.nombre), opciones: v.opciones.map(String) }))
    : [];

  return Object.freeze({
    id,
    nombre,
    categoria: String(bruto.categoria || 'Sin categoría'),
    precio: Number.isFinite(precio) ? precio : null,
    imagen: String(bruto.imagen || ''),
    descripcion: String(bruto.descripcion || ''),
    detalles: Object.freeze(detalles.map((d) => Object.freeze(d))),
    variantes: Object.freeze(variantes.map((v) => Object.freeze({ ...v, opciones: Object.freeze(v.opciones) }))),
    sku: String(bruto.sku || ''),
    destacado: Boolean(bruto.destacado),
    nuevo: Boolean(bruto.nuevo),
    disponible: bruto.disponible !== false,
  });
}

export function buscarProducto(catalogo, id) {
  return catalogo.find((producto) => producto.id === id) ?? null;
}

/** Selección inicial: la primera opción de cada variante. */
export function seleccionInicial(producto) {
  const seleccion = {};
  for (const variante of producto.variantes) seleccion[variante.nombre] = variante.opciones[0];
  return seleccion;
}

/** Ajusta una selección guardada al producto actual (opciones válidas). */
export function normalizarSeleccion(producto, seleccion) {
  const resultado = {};
  for (const variante of producto.variantes) {
    const valor = seleccion && variante.opciones.includes(seleccion[variante.nombre])
      ? seleccion[variante.nombre]
      : variante.opciones[0];
    resultado[variante.nombre] = valor;
  }
  return resultado;
}

export function productosDestacados(catalogo, limite = 4) {
  const activos = catalogo.filter((producto) => producto.disponible);
  const destacados = activos.filter((producto) => producto.destacado);
  return (destacados.length ? destacados : activos).slice(0, limite);
}

export function productosRelacionados(catalogo, actual, limite = 4) {
  const otros = catalogo.filter((producto) => producto.disponible && producto.id !== actual.id);
  const mismaCategoria = otros.filter((producto) => producto.categoria === actual.categoria);
  const resto = otros.filter((producto) => producto.categoria !== actual.categoria);
  return [...mismaCategoria, ...resto].slice(0, limite);
}

/** Categorías con su número de piezas, en el orden preferido de la configuración. */
export function categoriasDe(catalogo, ordenPreferido = []) {
  const conteo = new Map();
  for (const producto of catalogo) {
    if (!producto.disponible) continue;
    conteo.set(producto.categoria, (conteo.get(producto.categoria) ?? 0) + 1);
  }

  const posicion = (nombre) => {
    const indice = ordenPreferido.indexOf(nombre);
    return indice === -1 ? Number.POSITIVE_INFINITY : indice;
  };

  return [...conteo.keys()]
    .sort((a, b) => (posicion(a) - posicion(b)) || a.localeCompare(b, 'es'))
    .map((nombre) => ({ nombre, cantidad: conteo.get(nombre) }));
}

/** Filtra por categoría y texto (nombre, categoría, descripción, referencia y detalles). */
export function filtrarProductos(catalogo, { categoria = '', texto = '' } = {}) {
  const consulta = normalizarTexto(texto);
  return catalogo.filter((producto) => {
    if (!producto.disponible) return false;
    if (categoria && producto.categoria !== categoria) return false;
    if (!consulta) return true;

    const campos = [
      producto.nombre,
      producto.categoria,
      producto.descripcion,
      producto.sku,
      ...producto.detalles.flatMap((d) => [d.etiqueta, d.valor]),
    ];
    return campos.some((campo) => normalizarTexto(campo).includes(consulta));
  });
}

/** Ordena una copia de la lista. Los productos sin precio van al final. */
export function ordenarProductos(lista, orden) {
  const copia = [...lista];
  const precio = (producto) => (producto.precio == null ? Number.POSITIVE_INFINITY : producto.precio);

  if (orden === 'precio-asc') copia.sort((a, b) => precio(a) - precio(b));
  else if (orden === 'precio-desc') copia.sort((a, b) => precio(b) - precio(a));
  else if (orden === 'nombre') copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  return copia;
}
