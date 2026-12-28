// api/sitemap.js — sitemap.xml dinámico: se arma en cada consulta con lo que hay en Firestore,
// así un producto, categoría o artículo nuevo entra solo (la caché dura unos minutos).
// Incluye: inicio y TODOS los productos activos con URL limpia /p/<slug>
// (slug determinístico, ver api/_lib.js). Categorías/blog: fase 2.
// Excluye admin y checkout.
const { SITE_URL, queryCollection, esc, productPath } = require("./_lib");
const { applyAlmohadonLanding } = require("./_almohadones");

const day = (iso) => (iso ? String(iso).slice(0, 10) : undefined);
const maxDay = (list) => list.filter(Boolean).sort().pop();

module.exports = async (req, res) => {
  const safe = (promise) => promise.catch(() => []);
  const productos = await safe(queryCollection("productos", [], 5000));

  const activos = productos.map(applyAlmohadonLanding).filter((p) => p.activo !== false);

  const urls = [];
  const seen = new Set();
  const add = (loc, lastmod, changefreq, priority) => {
    if (seen.has(loc)) return;
    seen.add(loc);
    urls.push({ loc, lastmod, changefreq, priority });
  };

  // Solo URLs limpias y canónicas. Categorías/subcategorías/blog entran
  // cuando tengan URL limpia SSR (fase 2); nunca listar .html?id=.
  add(`${SITE_URL}/`, maxDay(activos.map((x) => day(x._updateTime))), "daily", "1.0");
  activos.forEach((p) => add(`${SITE_URL}${productPath(p, activos)}`, day(p._updateTime), "weekly", "0.9"));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url>\n    <loc>${esc(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join("\n")}
</urlset>
`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
  res.status(200).send(xml);
};
