// api/sitemap.js — sitemap.xml dinámico: se arma en cada consulta con lo que hay en Firestore,
// así un producto, categoría o artículo nuevo entra solo (la caché dura unos minutos).
// Incluye: inicio, blog, categorías, subcategorías, TODOS los productos activos
// (producto.html?id=ID), landings de producto (/p/slug) y TODOS los artículos del blog.
// Excluye admin y checkout.
const { SITE_URL, queryCollection, esc } = require("./_lib");
const { applyAlmohadonLanding } = require("./_almohadones");

const day = (iso) => (iso ? String(iso).slice(0, 10) : undefined);
const maxDay = (list) => list.filter(Boolean).sort().pop();

module.exports = async (req, res) => {
  const safe = (promise) => promise.catch(() => []);
  const [productos, cats, subs, blog] = await Promise.all([
    safe(queryCollection("productos", [], 5000)),
    safe(queryCollection("categorias", [], 1000)),
    safe(queryCollection("subcategorias", [], 2000)),
    safe(queryCollection("blog", [], 2000)),
  ]);

  const activos = productos.filter((p) => p.activo !== false);
  const posts = blog.filter((b) => b.slug && b.activo !== false && b.publicado !== false);

  const urls = [];
  const add = (loc, lastmod, changefreq, priority) => urls.push({ loc, lastmod, changefreq, priority });

  // Páginas fijas
  const allDays = [...activos, ...posts, ...cats, ...subs].map((x) => day(x._updateTime));
  add(`${SITE_URL}/`, maxDay(allDays), "daily", "1.0");
  add(`${SITE_URL}/blog.html`, maxDay(posts.map((b) => day(b._updateTime))), "weekly", "0.8");

  // Categorías y subcategorías
  cats.forEach((c) => add(`${SITE_URL}/categoria.html?id=${encodeURIComponent(c.id)}`, day(c._updateTime), "weekly", "0.7"));
  subs.forEach((s) => add(`${SITE_URL}/subcategoria.html?id=${encodeURIComponent(s.id)}`, day(s._updateTime), "weekly", "0.7"));

  // Productos (todos los activos) + su landing si tienen
  activos.forEach((raw) => {
    const p = applyAlmohadonLanding(raw);
    if (p._canonicalPath) {
      // Almohadones: solo la URL limpia (la vieja redirige 301 a esta).
      add(`${SITE_URL}${p._canonicalPath}`, day(p._updateTime), "weekly", "0.9");
      return;
    }
    add(`${SITE_URL}/producto.html?id=${encodeURIComponent(p.id)}`, day(p._updateTime), "weekly", "0.8");
    if (p.landingActiva && p.landingSlug) add(`${SITE_URL}/p/${encodeURIComponent(p.landingSlug)}`, day(p._updateTime), "weekly", "0.9");
  });

  // Artículos del blog
  posts.forEach((b) => add(`${SITE_URL}/blog-post.html?slug=${encodeURIComponent(b.slug)}`, day(b._updateTime), "monthly", "0.7"));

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
