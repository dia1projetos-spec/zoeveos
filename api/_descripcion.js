// api/_descripcion.js — Descripción automática para productos sin descripción cargada.
// Objetivo: que ninguna página de producto quede "fina" para Google (70 de 110
// productos no tenían descripción y Google los dejaba "descubiertos, no indexados").
// NO es un texto idéntico pegado en todos: se arma con el nombre, la categoría,
// la subcategoría, el precio y las opciones reales de cada producto, y el uso
// típico según el tipo de producto. No inventa material, medidas ni cuidados:
// eso se invita a consultar por WhatsApp. Si en el admin se carga una
// descripción real, esa manda y esta no se usa.

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Nombre presentable: si viene TODO EN MAYÚSCULAS, pasa a Título (conserva XL, M, etc.)
function nombreLindo(nombre) {
  const n = String(nombre || "Producto Zoë νέος").replace(/\s+/g, " ").trim();
  if (n !== n.toUpperCase()) return n;
  return n
    .toLowerCase()
    .replace(/(^|[\s(\-])([a-záéíóúñ])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\bXl\b/g, "XL")
    .replace(/\bM\b/g, "M");
}

const money = (n) => "$" + Number(n || 0).toLocaleString("es-AR");

// Uso típico según el tipo de producto (por nombre/subcategoría). Frases de uso,
// sin afirmar material, medidas ni propiedades que no constan en la ficha.
function usoDe(texto) {
  const t = norm(texto);
  const reglas = [
    [/colchoncito|cochecito/, "sumar comodidad y un toque de diseño a cada paseo en cochecito"],
    [/almohadon.*(lactancia|amamantar)|amamantar/, "acompañar la lactancia con apoyo y comodidad para mamá y bebé"],
    [/almohadon|almohada/, "sumar apoyo y comodidad al descanso"],
    [/nidito|descanso/, "crear un rincón de descanso contenedor y cálido para el bebé"],
    [/valijita|bolso|organizador|cambiador|mochilita/, "llevar todo lo del bebé ordenado y a mano, en casa y en cada salida"],
    [/babero|babita/, "cuidar la ropita del bebé a la hora de comer, todos los días"],
    [/set.*(nacimiento|higiene|recien nacido)|recien nacido/, "recibir al bebé con un set pensado para sus primeros días, ideal también para regalar"],
    [/manta|polar|corderoy|waffle/, "abrigar y acompañar el descanso en la cuna, el sillón o el cochecito"],
    [/mantel/, "vestir la mesa de todos los días y de cada reunión en casa"],
    [/toallon|toalla/, "acompañar el baño y los días de pileta o playa con un diseño que se luce"],
    [/sabana|acolchado|funda|ropa de cama|edredon|cubre/, "renovar la cama y descansar con un diseño cálido y prolijo"],
    [/canasta|cesto/, "organizar cada espacio de la casa con un toque artesanal"],
    [/maternidad|bebe/, "acompañar cada etapa del bebé con un diseño exclusivo y hecho con amor"],
    [/hogar|home|confort/, "sumar diseño y confort a tu casa, en los detalles de todos los días"],
  ];
  for (const [re, uso] of reglas) if (re.test(t)) return uso;
  return "sumar diseño exclusivo y hecho con amor a tu casa o a la etapa de tu bebé";
}

function descripcionGenerica(p, catNombre, subNombre) {
  const nombre = nombreLindo(p && p.nombre);
  const uso = usoDe([p && p.nombre, subNombre, catNombre].filter(Boolean).join(" "));
  const precio = Number(p && p.precio) > 0 ? money(p.precio) : "";
  const opciones = ((p && p.variantes) || []).map((v) => v && v.nombre).filter(Boolean);
  const categoria = [catNombre, subNombre].filter(Boolean).map(nombreLindo).join(" · ");
  // Referencia del modelo: diferencia productos con el mismo nombre (estampas
  // distintas cargadas como productos separados, ej. 23 "Babero").
  const referencia = (p && (p.codigo || (p.id ? String(p.id).slice(-6) : ""))) || "";

  const partes = [
    `${nombre} de Zoë νέος, pensado para ${uso}. ` +
      `Es parte de nuestra línea de diseños exclusivos para el hogar y para cada etapa de la maternidad, ` +
      `con terminaciones cuidadas y colores cálidos que combinan con todo.` +
      (categoria ? ` Categoría: ${categoria}.` : ""),
    (precio ? `Precio: ${precio}. ` : "") +
      (referencia ? `Referencia del modelo de la foto: ${referencia}. ` : "") +
      (opciones.length
        ? `Opciones disponibles: ${opciones.join(", ")}. `
        : `El modelo de la foto es el que recibís; consultanos por colores y disponibilidad. `) +
      `Somos una marca artesanal de Arroyito, Córdoba, y hacemos envíos a todo el país. ` +
      `Si querés saber medidas, material, cuidados o stock de este producto, escribinos por WhatsApp al 3576 466145 y te asesoramos sin compromiso.`,
  ];
  return partes.join("\n\n");
}

// Versión corta para meta description / llms.txt (una o dos frases, con precio).
function descripcionCorta(p, catNombre, subNombre) {
  const nombre = nombreLindo(p && p.nombre);
  const uso = usoDe([p && p.nombre, subNombre, catNombre].filter(Boolean).join(" "));
  const precio = Number(p && p.precio) > 0 ? ` ${money(p.precio)}.` : "";
  return `${nombre} en Zoë νέος, para ${uso}.${precio} Envíos a todo el país desde Arroyito, Córdoba.`;
}

// Descripción efectiva: la real del admin si es suficiente; si falta o es muy
// corta, la automática (conservando el texto real corto adelante si existe).
function descripcionEfectiva(p, catNombre, subNombre) {
  const real = String((p && p.descripcion) || "").trim();
  if (real.length >= 160) return real;
  const generica = descripcionGenerica(p, catNombre, subNombre);
  return real ? `${real}\n\n${generica}` : generica;
}

module.exports = { descripcionGenerica, descripcionCorta, descripcionEfectiva, nombreLindo };
