// api/legacy-producto.js — URL vieja /producto.html?id=ID → 301 a la limpia /p/<slug>.
// Excepción: con &comprar=1 es el flujo de compra → 302 a /comprar/<id> (no indexable).
const { SITE_URL, SITE_NAME, queryCollection, productPath } = require("./_lib");
const { applyAlmohadonLanding } = require("./_almohadones");

module.exports = async (req, res) => {
  const id = String(req.query.id || "");
  if (req.query.comprar !== undefined && id) {
    res.setHeader("Cache-Control", "no-store");
    return res.redirect(302, `/comprar/${encodeURIComponent(id)}`);
  }
  let product, activos = [];
  try {
    const all = (await queryCollection("productos", [], 5000)).map(applyAlmohadonLanding);
    activos = all.filter((x) => x.activo !== false);
    product = activos.find((x) => x.id === id);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).send("Servicio temporalmente no disponible");
  }
  if (!product) {
    res.status(404);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.send(`<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Página no encontrada | ${SITE_NAME}</title></head><body><h1>Página no encontrada</h1><p><a href="/">Ir a la tienda</a></p></body></html>`);
  }
  res.setHeader("Cache-Control", "public, s-maxage=600");
  return res.redirect(301, productPath(product, activos));
};
