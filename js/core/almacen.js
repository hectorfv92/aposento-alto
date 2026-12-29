// Acceso seguro a localStorage: si falla (modo privado, cuota llena), no rompe la tienda.

export function leerAlmacen(clave, valorPorDefecto = null) {
  try {
    const bruto = window.localStorage.getItem(clave);
    return bruto == null ? valorPorDefecto : JSON.parse(bruto);
  } catch {
    return valorPorDefecto;
  }
}

export function guardarAlmacen(clave, valor) {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}
