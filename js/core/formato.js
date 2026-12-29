// Utilidades de formato y texto. No tocan el DOM salvo las funciones de URL.

const formateadores = new Map();

/** Escapa texto para insertarlo con seguridad en HTML. */
export function escapar(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[caracter]));
}

/** Pasa a minúsculas y quita acentos para buscar sin distinguirlos. */
export function normalizarTexto(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Devuelve el precio con la moneda de la tienda, o el texto de consulta. */
export function formatearPrecio(precio, tienda) {
  if (!tienda.mostrarPrecios) return tienda.textoConsultar;
  if (precio == null || !Number.isFinite(precio)) return tienda.textoConsultar;

  const clave = `${tienda.locale}|${tienda.moneda}`;
  let formateador = formateadores.get(clave);

  if (!formateador) {
    try {
      formateador = new Intl.NumberFormat(tienda.locale, {
        style: 'currency',
        currency: tienda.moneda,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    } catch {
      formateador = { format: (n) => `${n.toFixed(2)} ${tienda.moneda}` };
    }
    formateadores.set(clave, formateador);
  }

  return formateador.format(precio);
}

/** Escapa el texto y convierte *así* en cursiva (<em>). */
export function resaltar(texto) {
  return escapar(texto).replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

/** Devuelve una versión de la función que espera antes de ejecutarse. */
export function debounce(funcion, espera = 200) {
  let temporizador = null;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcion(...argumentos), espera);
  };
}

/** Lee un parámetro de la URL actual. */
export function leerParametro(nombre) {
  return new URLSearchParams(window.location.search).get(nombre);
}

/**
 * Actualiza parámetros de la URL sin recargar ni llenar el historial.
 * Un valor nulo o vacío quita el parámetro.
 */
export function actualizarParametros(cambios) {
  const url = new URL(window.location.href);
  Object.entries(cambios).forEach(([nombre, valor]) => {
    if (valor == null || valor === '') url.searchParams.delete(nombre);
    else url.searchParams.set(nombre, valor);
  });
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}
