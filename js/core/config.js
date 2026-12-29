// Fuente única de la configuración de la tienda (data/tienda.json).

const RUTA_TIENDA = 'data/tienda.json';
const CAMPOS_OBLIGATORIOS = ['nombre', 'whatsapp', 'moneda', 'locale', 'textoConsultar'];

export async function cargarTienda() {
  const respuesta = await fetch(RUTA_TIENDA, { cache: 'no-cache' });
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar la configuración (HTTP ${respuesta.status}).`);
  }

  const tienda = await respuesta.json();
  validarTienda(tienda);
  return congelar(tienda);
}

function validarTienda(tienda) {
  if (!tienda || typeof tienda !== 'object' || Array.isArray(tienda)) {
    throw new Error('La configuración de la tienda no es válida.');
  }

  for (const campo of CAMPOS_OBLIGATORIOS) {
    if (tienda[campo] == null || String(tienda[campo]).trim() === '') {
      throw new Error(`Falta el campo "${campo}" en data/tienda.json.`);
    }
  }

  if (!/^\d{8,15}$/.test(String(tienda.whatsapp).replace(/\D/g, ''))) {
    throw new Error('El número de WhatsApp de data/tienda.json no es válido.');
  }

  if (tienda.mostrarPrecios == null) tienda.mostrarPrecios = true;
  if (!Array.isArray(tienda.categorias)) tienda.categorias = [];
}

function congelar(objeto) {
  if (objeto && typeof objeto === 'object') {
    Object.values(objeto).forEach(congelar);
    Object.freeze(objeto);
  }
  return objeto;
}
