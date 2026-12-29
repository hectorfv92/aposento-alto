#!/usr/bin/env node
// Valida data/tienda.json, data/productos.json y que existan las imágenes referidas.
// Uso: node scripts/validar-datos.mjs

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errores = [];

const leerJson = (rutaRelativa) => {
  const ruta = resolve(RAIZ, rutaRelativa);
  if (!existsSync(ruta)) {
    errores.push(`No existe ${rutaRelativa}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'));
  } catch (error) {
    errores.push(`${rutaRelativa} no es JSON válido: ${error.message}`);
    return null;
  }
};

const tienda = leerJson('data/tienda.json');
if (tienda) {
  for (const campo of ['nombre', 'whatsapp', 'moneda', 'locale', 'textoConsultar']) {
    if (tienda[campo] == null || String(tienda[campo]).trim() === '') {
      errores.push(`tienda.json: falta el campo obligatorio "${campo}"`);
    }
  }
  if (tienda.whatsapp && !/^\d{8,15}$/.test(String(tienda.whatsapp))) {
    errores.push('tienda.json: "whatsapp" debe tener solo dígitos (con código de país)');
  }
  if (tienda.categorias != null && !Array.isArray(tienda.categorias)) {
    errores.push('tienda.json: "categorias" debe ser una lista');
  }
  if (tienda.mostrarPrecios == null || typeof tienda.mostrarPrecios !== 'boolean') {
    errores.push('tienda.json: "mostrarPrecios" debe ser true o false');
  }
}

const productos = leerJson('data/productos.json');
if (productos) {
  if (!Array.isArray(productos)) {
    errores.push('productos.json: debe ser una lista de productos');
  } else {
    if (!productos.length) errores.push('productos.json: la lista está vacía');

    const ids = new Set();
    const skus = new Set();
    const categoriasUsadas = new Set();

    productos.forEach((producto, indice) => {
      const etiqueta = `productos.json[${indice}]${producto?.id ? ` (${producto.id})` : ''}`;

      if (!producto || typeof producto !== 'object') {
        errores.push(`${etiqueta}: no es un objeto`);
        return;
      }
      if (!producto.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(producto.id)) {
        errores.push(`${etiqueta}: "id" debe ser un slug en minúsculas (ejemplo: bebe-manta)`);
      } else if (ids.has(producto.id)) {
        errores.push(`${etiqueta}: "id" repetido`);
      } else {
        ids.add(producto.id);
      }

      if (!producto.nombre || typeof producto.nombre !== 'string') errores.push(`${etiqueta}: falta "nombre"`);
      if (!producto.categoria || typeof producto.categoria !== 'string') errores.push(`${etiqueta}: falta "categoria"`);
      else categoriasUsadas.add(producto.categoria);

      if (producto.precio !== null && !(typeof producto.precio === 'number' && Number.isFinite(producto.precio) && producto.precio >= 0)) {
        errores.push(`${etiqueta}: "precio" debe ser un número mayor o igual a 0, o null para "consultar"`);
      }

      if (!producto.imagen || typeof producto.imagen !== 'string') {
        errores.push(`${etiqueta}: falta "imagen"`);
      } else if (!existsSync(resolve(RAIZ, producto.imagen))) {
        errores.push(`${etiqueta}: la imagen no existe (${producto.imagen})`);
      }

      if (producto.sku) {
        if (skus.has(producto.sku)) errores.push(`${etiqueta}: "sku" repetido (${producto.sku})`);
        skus.add(producto.sku);
      }

      if (producto.variantes != null) {
        if (!Array.isArray(producto.variantes)) {
          errores.push(`${etiqueta}: "variantes" debe ser una lista`);
        } else {
          producto.variantes.forEach((variante, i) => {
            if (!variante?.nombre || !Array.isArray(variante.opciones) || !variante.opciones.length) {
              errores.push(`${etiqueta}: variante ${i} necesita "nombre" y al menos una opción`);
            }
          });
        }
      }

      if (producto.detalles != null) {
        if (!Array.isArray(producto.detalles)) {
          errores.push(`${etiqueta}: "detalles" debe ser una lista`);
        } else {
          producto.detalles.forEach((detalle, i) => {
            if (!detalle?.etiqueta || !detalle?.valor) {
              errores.push(`${etiqueta}: detalle ${i} necesita "etiqueta" y "valor"`);
            }
          });
        }
      }

      for (const bandera of ['destacado', 'nuevo', 'disponible']) {
        if (producto[bandera] != null && typeof producto[bandera] !== 'boolean') {
          errores.push(`${etiqueta}: "${bandera}" debe ser true o false`);
        }
      }
    });

    if (tienda && Array.isArray(tienda.categorias)) {
      for (const categoria of categoriasUsadas) {
        if (!tienda.categorias.includes(categoria)) {
          errores.push(`tienda.json: la categoría "${categoria}" se usa en productos.json pero no está en "categorias"`);
        }
      }
    }
  }
}

for (const archivo of ['assets/img/banner.jpg', 'assets/img/tienda.jpg', 'assets/img/favicon.svg']) {
  if (!existsSync(resolve(RAIZ, archivo))) errores.push(`No existe ${archivo}`);
}

if (errores.length) {
  console.error(`\n✗ Validación fallida (${errores.length} ${errores.length === 1 ? 'error' : 'errores'}):\n`);
  errores.forEach((error) => console.error(`  - ${error}`));
  process.exit(1);
}

console.log(`✓ Datos válidos: ${tienda.nombre} · ${productos.length} productos · WhatsApp +${tienda.whatsapp}`);
