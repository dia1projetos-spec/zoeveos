// js/blog-post.js
import { db, collection, getDocs, doc, getDoc, query, where, limit } from "./firebase-config.js";
import { initHeader } from "./header.js";
import { addToCart } from "./cart.js";
import { optimizedUrl } from "./cloudinary.js";
import { getParam, formatPrice } from "./utils.js";

await initHeader();

const slug = getParam("slug");
const heroEl = document.getElementById("postHero");
const coverEl = document.getElementById("postCover");
const contentEl = document.getElementById("postContent");
const featuredEl = document.getElementById("featuredProduct");
const relatedEl = document.getElementById("relatedProducts");

async function load() {
  if (!slug) {
    contentEl.innerHTML = `<div class="empty-state">Artículo no encontrado.</div>`;
    return;
  }
  try {
    const q = query(collection(db, "blog"), where("slug", "==", slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) {
      contentEl.innerHTML = `<div class="empty-state">Artículo no encontrado.</div>`;
      return;
    }
    const post = { id: snap.docs[0].id, ...snap.docs[0].data() };
    renderSeo(post);
    renderPost(post);

    if (post.productoDestacadoId) {
      await renderFeaturedProduct(post.productoDestacadoId);
    }
  } catch (e) {
    console.error(e);
    contentEl.innerHTML = `<div class="empty-state">No se pudo cargar el artículo.</div>`;
  }
}

function renderSeo(post) {
  document.title = post.titulo + " · Zoë νέος";
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute("content", post.metaDescription || "");
}

function renderPost(post) {
  const fecha = post.fecha?.toDate ? post.fecha.toDate().toLocaleDateString("es-AR") : "";
  heroEl.innerHTML = `
    <h1>${post.titulo}</h1>
    <div class="post-meta">Zoë νέος · ${fecha}</div>
  `;
  if (post.imagenPortada) {
    coverEl.innerHTML = `<img src="${optimizedUrl(post.imagenPortada, 1200)}" alt="${post.titulo}">`;
  }
  contentEl.innerHTML = post.contenido || "";
  renderAlmohadonCta(post);
}

// En los artículos de lactancia, link interno al almohadón XL (SEO + ventas).
function renderAlmohadonCta(post) {
  const slugs = [
    "almohadon-de-lactancia-vale-la-pena-rellenos-tamanos-y-errores-al-elegir",
    "almohadon-de-lactancia-despues-de-una-cesarea-como-amamantar-sin-apoyar-al-bebe-sobre-la-herida",
    "almohadon-de-lactancia-para-gemelos-como-amamantar-a-dos-bebes-a-la-vez",
    "posiciones-para-amamantar-con-almohadon-de-lactancia-cual-usar-segun-el-momento",
    "cuando-comprar-el-almohadon-de-lactancia-y-cuanto-tiempo-se-usa",
    "amamantar-sin-dolor-de-espalda-postura-correcta-y-que-llevar-a-la-clinica",
  ];
  if (!slugs.includes(post.slug) || document.getElementById("almohadonCta")) return;
  const box = document.createElement("section");
  box.id = "almohadonCta";
  box.style.cssText = "background:#faf3e8;border:1px solid #e8dcc8;border-radius:16px;padding:22px;margin:28px 0;text-align:center";
  box.innerHTML = `
    <h2 style="margin:0 0 8px;font-size:1.35rem">Almohadón XL de lactancia Zoë Véos</h2>
    <p style="margin:0 0 16px">Apoyá a tu bebé a la altura del pecho y cuidá tu espalda en cada toma. En beige o verde con estampa de hojas, con envíos a todo el país.</p>
    <p style="margin:0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <a class="btn-pill btn-taupe" href="/almohadon-xl-para-amamantar-beige">Ver el XL beige</a>
      <a class="btn-pill btn-taupe" href="/almohadon-xl-para-amamantar-verde">Ver el XL verde</a>
    </p>`;
  contentEl.after(box);
}

async function renderFeaturedProduct(productId) {
  const snap = await getDoc(doc(db, "productos", productId));
  if (!snap.exists()) return;
  const p = { id: snap.id, ...snap.data() };
  const img = (p.images && p.images[0]) || "https://placehold.co/600x500/f7f0e6/b9a488?text=" + encodeURIComponent(p.nombre);

  featuredEl.innerHTML = `
  <div class="fp-card">
    <div class="fp-img ${p.vendido ? "is-sold" : ""}"><img src="${optimizedUrl(img, 700)}" alt="${p.nombre}"></div>
    <div class="fp-info">
      <span class="eyebrow">Producto destacado</span>
      <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin-bottom:10px;">${p.nombre}</h3>
      <div class="price" style="color:var(--pink-dark);font-size:1.3rem;margin-bottom:16px;">${formatPrice(p.precio)}${p.precioTransferencia ? `<div class="price-transf-sm">💸 ${formatPrice(p.precioTransferencia)} por transferencia</div>` : ""}</div>
      <p style="color:var(--text-soft);margin-bottom:20px;">${(p.descripcion || "").slice(0, 140)}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <a href="/producto.html?id=${p.id}" class="btn-pill btn-taupe">Ver producto</a>
        ${p.vendido ? `<span class="btn-pill" style="background:#999;color:#fff;cursor:default;">Vendido</span>` : `<button class="btn-pill btn-pink" id="fpAddBtn">Agregar al carrito</button>`}
      </div>
    </div>
  </div>`;

  const fpBtn = document.getElementById("fpAddBtn");
  if (fpBtn) fpBtn.addEventListener("click", () => {
    addToCart({ id: p.id, productoId: p.id, categoriaId: p.categoriaId || "", codigo: p.codigo || "", nombre: p.nombre, precio: p.precio, precioTransferencia: p.precioTransferencia || null, imagen: img }, 1);
    const btn = document.getElementById("fpAddBtn");
    btn.textContent = "¡Agregado!";
    setTimeout(() => (btn.textContent = "Agregar al carrito"), 1200);
  });

  if (p.subcategoriaId) {
    await renderRelated(p.subcategoriaId, p.id);
  }
}

async function renderRelated(subcategoriaId, excludeId) {
  const q = query(collection(db, "productos"), where("subcategoriaId", "==", subcategoriaId));
  const snap = await getDocs(q);
  const products = [];
  snap.forEach((d) => {
    if (d.id === excludeId) return;
    products.push({ id: d.id, ...d.data() });
  });
  if (products.length === 0) return;

  relatedEl.innerHTML = `
    <h2>También te puede interesar</h2>
    <div class="related-scroll">
      ${products
        .map((p) => {
          const img = (p.images && p.images[0]) || "https://placehold.co/400x320/f7f0e6/b9a488?text=" + encodeURIComponent(p.nombre);
          return `
          <a href="/producto.html?id=${p.id}" class="product-card">
            <div class="product-carousel ${p.vendido ? "is-sold" : ""}"><div class="pc-track"><div class="pc-slide active"><img src="${optimizedUrl(img, 400)}" alt="${p.nombre}"></div></div></div>
            <div class="p-info">
              <h3>${p.nombre}</h3>
              <div class="price">${formatPrice(p.precio)}</div>
            </div>
          </a>`;
        })
        .join("")}
    </div>`;
}

load();
