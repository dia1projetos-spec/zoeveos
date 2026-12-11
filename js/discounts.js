// js/discounts.js
// Motor de descuentos automáticos, al estilo "Shopee": el sistema detecta cuándo el carrito
// cumple una condición (monto mínimo o cantidad mínima) y habilita un cupón que el cliente
// puede aplicar con un clic. También calcula el envío gratis a partir de un monto configurado.

import { db, collection, getDocs, doc, getDoc, query, where } from "./firebase-config.js";
import { unitPrice, recargoFor } from "./payments.js";

let cachedDescuentos = null;
let cachedEnvioGratisMonto = null;

// Tipos: "monto" y "cantidad" = cupón en % que el cliente aplica; "precio_cantidad" = precio especial
// por unidad a partir de cierta cantidad (se aplica solo, sin cupón).
export const esPrecioCantidad = (d) => d && d.tipo === "precio_cantidad";

export async function loadDescuentos() {
  if (cachedDescuentos) return cachedDescuentos;
  try {
    const q = query(collection(db, "descuentos"), where("activo", "==", true));
    const snap = await getDocs(q);
    cachedDescuentos = [];
    snap.forEach((d) => cachedDescuentos.push({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("No se pudieron cargar los descuentos:", e);
    cachedDescuentos = [];
  }
  return cachedDescuentos;
}

export async function loadEnvioGratisMonto() {
  if (cachedEnvioGratisMonto !== null) return cachedEnvioGratisMonto;
  try {
    const snap = await getDoc(doc(db, "config", "site"));
    cachedEnvioGratisMonto = snap.exists() ? Number(snap.data().envioGratisMonto) || 0 : 0;
  } catch (e) {
    console.warn(e);
    cachedEnvioGratisMonto = 0;
  }
  return cachedEnvioGratisMonto;
}

// El id "limpio" del producto, sin el sufijo de variación (ver cart.js, ids tipo "prodId__varId").
function productIdOf(item) {
  return item.productoId || (item.id || "").split("__")[0];
}

function scopedItems(items, descuento) {
  if (descuento.alcance === "categoria") return items.filter((it) => (it.categoriaId || "") === descuento.alcanceId);
  if (descuento.alcance === "producto") return items.filter((it) => productIdOf(it) === descuento.alcanceId);
  return items; // "todos"
}

/**
 * Evalúa un descuento contra el carrito actual: si ya se cumple la condición,
 * cuánto falta si todavía no, y cuánto dinero descontaría si se aplica.
 */
/**
 * Precio especial por cantidad: "cada unidad vale X, pero llevando N o más cada una sale Y".
 * Devuelve los items con el precio ya rebajado donde corresponda (nunca sube un precio),
 * y la evaluación de cada regla para mostrarle al cliente cuánto le falta.
 */
export function applyTierPrices(items, reglas) {
  const result = items.map((it) => ({ ...it, precioLista: it.precio }));
  const evaluaciones = reglas.map((regla) => {
    const scoped = result.filter((it) => scopedItems([it], regla).length > 0);
    const cantidad = scoped.reduce((s, it) => s + it.cantidad, 0);
    const umbral = Number(regla.umbral) || 0;
    const precioUnitario = Number(regla.precioUnitario) || 0;
    const elegible = scoped.length > 0 && umbral > 0 && precioUnitario > 0 && cantidad >= umbral;
    return { regla, cantidad, umbral, precioUnitario, elegible, faltante: Math.max(0, umbral - cantidad), scopedCount: scoped.length, ahorro: 0 };
  });
  // Con varias reglas aplicables al mismo producto gana la que deja el precio más bajo.
  evaluaciones.filter((e) => e.elegible).forEach((e) => {
    result.forEach((it) => {
      if (scopedItems([it], e.regla).length > 0 && e.precioUnitario < it.precio) it.precio = e.precioUnitario;
    });
  });
  evaluaciones.forEach((e) => {
    if (e.elegible) {
      e.ahorro = result.reduce((s, it) => s + (scopedItems([it], e.regla).length > 0 && it.precio === e.precioUnitario ? (it.precioLista - it.precio) * it.cantidad : 0), 0);
    }
  });
  const ahorroTotal = result.reduce((s, it) => s + (it.precioLista - it.precio) * it.cantidad, 0);
  return { items: result, evaluaciones, ahorroTotal };
}

export function evaluateDescuento(descuento, items) {
  const scoped = scopedItems(items, descuento);
  const subtotal = scoped.reduce((s, it) => s + it.precio * it.cantidad, 0);
  const cantidad = scoped.reduce((s, it) => s + it.cantidad, 0);
  const valorActual = descuento.tipo === "cantidad" ? cantidad : subtotal;
  const elegible = scoped.length > 0 && valorActual >= descuento.umbral;
  const faltante = Math.max(0, Number(descuento.umbral) - valorActual);
  const montoDescuento = elegible ? Math.round(subtotal * (Number(descuento.porcentaje) / 100)) : 0;
  return { descuento, scopedSubtotal: subtotal, scopedCantidad: cantidad, valorActual, elegible, faltante, montoDescuento };
}

/**
 * Arma el resumen completo del carrito: subtotal, descuento aplicado (si corresponde
 * y sigue siendo válido), total final, estado del envío gratis, y la lista de evaluaciones
 * de todos los descuentos activos (para mostrar el progreso de cada uno).
 */
export async function getCartSummary(items, appliedDiscountId, metodo = null) {
  // Con medio "transferencia", cada item usa su precio por transferencia (si tiene).
  items = items.map((it) => ({ ...it, precio: unitPrice(it, metodo) }));
  const todos = await loadDescuentos();
  const descuentos = todos.filter((x) => !esPrecioCantidad(x)); // cupones en %
  const reglasPrecio = todos.filter(esPrecioCantidad);
  // Precio especial por cantidad: se aplica solo, antes de calcular cupones y envío gratis.
  const tiers = applyTierPrices(items, reglasPrecio);
  items = tiers.items;
  const envioGratisMonto = await loadEnvioGratisMonto();
  const subtotal = items.reduce((s, it) => s + it.precio * it.cantidad, 0);

  const evaluaciones = descuentos.map((d) => evaluateDescuento(d, items));

  let appliedEval = null;
  if (appliedDiscountId) {
    appliedEval = evaluaciones.find((e) => e.descuento.id === appliedDiscountId && e.elegible) || null;
  }

  const discountAmount = appliedEval ? appliedEval.montoDescuento : 0;
  const total = Math.max(0, subtotal - discountAmount);
  const recargo = recargoFor(metodo, total);
  const totalFinal = total + recargo;

  const envioGratis = envioGratisMonto > 0 && subtotal >= envioGratisMonto;
  const envioGratisFaltante = envioGratisMonto > 0 ? Math.max(0, envioGratisMonto - subtotal) : 0;

  return {
    subtotal,
    evaluaciones,
    appliedEval,
    discountAmount,
    total,
    recargo,
    totalFinal,
    items,
    tierEvaluaciones: tiers.evaluaciones,
    tierAhorro: tiers.ahorroTotal,
    envioGratisMonto,
    envioGratis,
    envioGratisFaltante,
  };
}

export function describeTier(regla) {
  const alcanceTxt = regla.alcance === "categoria" ? " de esa categoría" : regla.alcance === "producto" ? "" : " (en total)";
  return `Llevando ${regla.umbral} u. o más${alcanceTxt}: $${Number(regla.precioUnitario).toLocaleString("es-AR")} c/u`;
}

export function describeCondicion(descuento) {
  const alcanceTxt = descuento.alcance === "categoria" ? " en esa categoría" : descuento.alcance === "producto" ? " en ese producto" : "";
  if (descuento.tipo === "cantidad") {
    return `Llevando ${descuento.umbral} u. o más${alcanceTxt}`;
  }
  return `Con $${Number(descuento.umbral).toLocaleString("es-AR")} o más${alcanceTxt}`;
}
