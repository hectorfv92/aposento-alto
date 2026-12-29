// Construye enlaces y mensajes de WhatsApp. No abre ventanas ni toca el DOM.

import { formatearPrecio } from './formato.js';

function numeroLimpio(tienda) {
  return String(tienda.whatsapp || '').replace(/\D/g, '');
}

/** Enlace wa.me con el mensaje ya escrito. */
export function enlaceWhatsApp(tienda, mensaje) {
  return `https://wa.me/${numeroLimpio(tienda)}?text=${encodeURIComponent(mensaje)}`;
}

/** Enlace para una consulta general. */
export function enlaceContacto(tienda, texto = '¡Hola! Quiero hacer un pedido.') {
  return enlaceWhatsApp(tienda, texto);
}

/** Mensaje para un producto con sus opciones y cantidad. */
export function mensajeProducto(tienda, producto, seleccion = {}, cantidad = 1) {
  const lineas = [
    tienda.saludoWhatsapp || '¡Hola! Quiero hacer un pedido:',
    '',
    `• Producto: ${producto.nombre}`,
  ];

  if (producto.categoria) lineas.push(`• Categoría: ${producto.categoria}`);
  if (producto.sku) lineas.push(`• Ref.: ${producto.sku}`);

  for (const variante of producto.variantes) {
    const valor = seleccion?.[variante.nombre] ?? variante.opciones[0];
    if (valor) lineas.push(`• ${variante.nombre}: ${valor}`);
  }

  lineas.push(`• Cantidad: ${cantidad}`);
  lineas.push(`• Precio: ${producto.precio == null
    ? tienda.textoConsultar
    : `${formatearPrecio(producto.precio, tienda)} c/u`}`);

  if (tienda.cierreWhatsapp) lineas.push('', tienda.cierreWhatsapp);
  return lineas.join('\n');
}

/** Mensaje con todas las partidas del pedido y el total. */
export function mensajePedido(tienda, partidas, totales) {
  const lineas = [tienda.saludoWhatsapp || '¡Hola! Quiero hacer un pedido:', ''];

  partidas.forEach((partida, indice) => {
    const opciones = Object.entries(partida.seleccion)
      .filter(([, valor]) => valor)
      .map(([nombre, valor]) => `${nombre}: ${valor}`)
      .join(' · ');
    const detalle = opciones ? ` (${opciones})` : '';
    const precio = partida.producto.precio == null
      ? tienda.textoConsultar
      : `${formatearPrecio(partida.producto.precio, tienda)} c/u`;
    lineas.push(`${indice + 1}. ${partida.cantidad} × ${partida.producto.nombre}${detalle} — ${precio}`);
  });

  lineas.push('');
  if (totales.hayConsulta) {
    lineas.push(`Total aprox.: ${formatearPrecio(totales.subtotal, tienda)}`);
    lineas.push('Nota: hay artículos con precio a consultar.');
  } else {
    lineas.push(`Total: ${formatearPrecio(totales.subtotal, tienda)}`);
  }

  if (tienda.cierreWhatsapp) lineas.push('', tienda.cierreWhatsapp);
  return lineas.join('\n');
}
