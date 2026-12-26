// api/zipnova-quote.js — Vercel Serverless Function
// Cotiza el envío real con Zipnova (solo Correo Argentino) sin exponer
// las credenciales en el navegador: token/secret viven en variables de
// entorno de Vercel (ZIPNOVA_API_TOKEN, ZIPNOVA_API_SECRET,
// ZIPNOVA_ACCOUNT_ID, ZIPNOVA_ORIGIN_ID).
// Docs: https://docs.zipnova.com/envios/recursos-api/envios/cotizar-envios
const { getDocument } = require("./_lib.js");

const DEFAULTS = { pesoKg: 0.5, largoCm: 30, anchoCm: 20, altoCm: 15 };

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const token = process.env.ZIPNOVA_API_TOKEN;
  const secret = process.env.ZIPNOVA_API_SECRET;
  const accountId = Number(process.env.ZIPNOVA_ACCOUNT_ID);
  const originId = Number(process.env.ZIPNOVA_ORIGIN_ID);
  if (!token || !secret || !accountId) {
    return res.status(503).json({ error: "not_configured", options: [] });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const cp = String(body.cp || "").trim().toUpperCase();
    const ciudad = String(body.ciudad || "").trim();
    const provincia = String(body.provincia || "").trim();
    const cartItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    if (!cp || !ciudad || !provincia || !cartItems.length) {
      return res.status(400).json({ error: "missing_destination_or_items", options: [] });
    }

    // Peso/medidas por producto desde Firestore (campos del admin);
    // si faltan, se usa el paquete estándar para nunca trabar la cotización.
    const items = [];
    let declaredValue = 0;
    for (const it of cartItems) {
      const qty = Math.min(100, Math.max(1, Math.round(Number(it.cantidad) || 1)));
      let prod = null;
      const pid = String(it.productoId || "").trim();
      if (pid && /^[A-Za-z0-9_-]+$/.test(pid)) {
        try { prod = await getDocument(`productos/${pid}`); } catch (e) { prod = null; }
      }
      const pesoKg = num(prod && prod.pesoKg, DEFAULTS.pesoKg);
      const length = Math.round(num(prod && prod.largoCm, DEFAULTS.largoCm));
      const width = Math.round(num(prod && prod.anchoCm, DEFAULTS.anchoCm));
      const height = Math.round(num(prod && prod.altoCm, DEFAULTS.altoCm));
      const precio = num(it.precio, num(prod && prod.precio, 0));
      declaredValue += precio * qty;
      for (let i = 0; i < qty && items.length < 1000; i++) {
        items.push({
          weight: Math.max(10, Math.round(pesoKg * 1000)), // gramos
          height, width, length,
          description: String((prod && prod.nombre) || it.nombre || "Producto Zoë Veos").slice(0, 120),
          classification_id: 1,
        });
      }
    }

    const payload = {
      account_id: accountId,
      source: "zoeveos-checkout",
      declared_value: Math.round(declaredValue),
      items,
      type_packaging: "dynamic",
      sort_by: "price",
      destination: { city: ciudad, state: provincia, zipcode: cp },
    };
    if (originId) payload.origin_id = originId;

    const auth = Buffer.from(`${token}:${secret}`).toString("base64");
    const zres = await fetch("https://api.zipnova.com.ar/v2/shipments/quote", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await zres.json().catch(() => ({}));
    if (!zres.ok) {
      console.error("Zipnova quote error", zres.status, JSON.stringify(data).slice(0, 500));
      return res.status(502).json({ error: "quote_failed", options: [] });
    }

    const all = Array.isArray(data.all_results) ? data.all_results : Object.values(data.results || {});
    const options = all
      .filter((r) => r && r.selectable !== false)
      // Regla de la tienda: solo Correo Argentino.
      .filter((r) => /correo argentino/i.test((r.carrier && r.carrier.name) || ""))
      .filter((r) => ["standard_delivery", "pickup_point"].includes(r.service_type && r.service_type.code))
      .map((r) => {
        const code = r.service_type.code;
        const amounts = r.amounts || {};
        const price = Number(amounts.price_incl_tax != null ? amounts.price_incl_tax : amounts.price);
        const dt = r.delivery_time || {};
        let plazo = "";
        if (dt.min != null && dt.max != null) plazo = dt.min === dt.max ? `${dt.max} días hábiles` : `${dt.min} a ${dt.max} días hábiles`;
        else if (dt.estimated_delivery) plazo = `entrega estimada ${String(dt.estimated_delivery).slice(0, 10)}`;
        const point = code === "pickup_point" && Array.isArray(r.pickup_points) && r.pickup_points.length ? r.pickup_points[0] : null;
        const pointLabel = point
          ? [point.description, point.location && [point.location.street, point.location.street_number, point.location.city].filter(Boolean).join(" ")].filter(Boolean).join(" — ")
          : "";
        return {
          id: `${code}-${(r.carrier && r.carrier.id) || ""}-${point ? point.point_id : ""}`,
          serviceCode: code,
          tipo: code === "pickup_point" ? "sucursal" : "domicilio",
          label: code === "pickup_point" ? "Correo Argentino — retiro en sucursal" : "Correo Argentino — a domicilio",
          carrier: (r.carrier && r.carrier.name) || "Correo Argentino",
          carrierId: (r.carrier && r.carrier.id) || null,
          logisticType: r.logistic_type || null,
          pickupPointId: point ? point.point_id : null,
          pickupPoint: pointLabel,
          price: Math.round(price),
          plazo,
        };
      })
      .filter((o) => Number.isFinite(o.price) && o.price > 0)
      .sort((a, b) => a.price - b.price);

    // Una opción por tipo (la más barata de cada uno): domicilio y sucursal.
    const byType = [];
    for (const o of options) if (!byType.some((x) => x.tipo === o.tipo)) byType.push(o);

    return res.status(200).json({ options: byType });
  } catch (err) {
    console.error("zipnova-quote error", err);
    return res.status(502).json({ error: "quote_failed", options: [] });
  }
};
