// api/_almohadones.js — Landings SEO de los almohadones de lactancia (producto héroe).
// Los productos viven en Firestore; acá solo se suma, por código, la información de
// landing (slug limpio, título por color, descripción y FAQ) sin tocar el admin,
// el carrito ni el checkout. Es aditivo y reversible: si el admin carga estos
// campos en Firestore en el futuro, este mapa se puede borrar.
// Colores confirmados por la foto de cada producto (2026-12-27):
//   7oolTfovmW8M11NkVt6B = beige hojas · TeecnE9ClSYaC9UihOVZ = verde hojas
//   tYEDO8WObz4lGhoHWlCP = M rosa floral con agarradera para atar
// Sin medidas/material/cuidados: todavía no están confirmados, no se inventan.

const XL_FAQS = (color) => [
  {
    q: "¿Para qué sirve el almohadón XL de lactancia?",
    a: "Sirve para apoyar al bebé a la altura del pecho mientras amamantás, para que no tengas que agacharte hacia él ni cargar todo su peso con los brazos. Ayuda a cuidar la espalda, el cuello y los hombros en cada toma.",
  },
  {
    q: "¿Qué diferencia hay entre el XL y el almohadón M con agarradera?",
    a: "El XL es el modelo grande en forma de U, pensado para rodear la cintura y sostener al bebé con más superficie de apoyo. El M es más compacto y trae agarradera para atar, ideal si buscás algo más chico o para llevar.",
  },
  {
    q: `¿El color ${color} es el de la foto?`,
    a: `Sí, la foto de esta página es el almohadón XL en color ${color} con estampa de hojas, tal como se entrega. Si querés verlo en persona o pedir otra foto, escribinos por WhatsApp.`,
  },
  {
    q: "¿Cómo compro y cómo es el envío?",
    a: "Podés comprar desde esta página con el botón Comprar ahora o coordinar por WhatsApp. Hacemos envíos a todo el país desde Arroyito, Córdoba, y el costo y plazo se confirman al hacer el pedido.",
  },
  {
    q: "¿Cuánto cuesta el almohadón XL para amamantar?",
    a: "El precio publicado en esta página es el precio vigente en pesos argentinos. Pagando por transferencia puede haber precio especial según el producto; se informa en el checkout.",
  },
];

const xlContenido = (color) => `## Amamantar sin agacharte hacia tu bebé
Cuando el bebé queda bajo, la que se dobla sos vos: espalda, cuello y hombros pagan cada toma. El almohadón XL de lactancia de Zoë Véos se coloca alrededor de la cintura y eleva al bebé a la altura del pecho, para que la toma sea cómoda para los dos.

## Diseño en forma de U, color ${color} con hojas
El modelo XL tiene forma de U envolvente y una superficie amplia de apoyo. Esta versión es en color ${color} con estampa de hojas en tono claro y etiqueta de la marca, un diseño exclusivo de Zoë Véos que combina con el cuarto del bebé.

## Hecho en Arroyito, Córdoba, con envíos a todo el país
Zoë Véos diseña y confecciona sus productos en Arroyito, Córdoba. Coordinamos cada pedido por WhatsApp con atención personalizada y enviamos a todo el país.

## ¿XL o M con agarradera?
Si buscás el máximo apoyo para amamantar en casa, el XL es el indicado. Si preferís un modelo más compacto, mirá el almohadón M con agarradera para atar. Ante cualquier duda, escribinos por WhatsApp y te asesoramos.`;

const ALMOHADONES = {
  "7oolTfovmW8M11NkVt6B": {
    slug: "almohadon-xl-para-amamantar-beige",
    nombre: "Almohadón XL para Amamantar / de Lactancia — Beige Hojas",
    landing: {
      seoTitle: "Almohadón XL de Lactancia Beige Hojas | Zoë Véos",
      h1: "Almohadón XL para Amamantar / de Lactancia — Beige Hojas",
      seoDescription:
        "Almohadón XL de lactancia en beige con estampa de hojas: apoya a tu bebé a la altura del pecho y cuidá tu espalda al amamantar. Envíos a todo el país.",
      intro:
        "El almohadón XL de lactancia de Zoë Véos, en beige con estampa de hojas, eleva a tu bebé a la altura del pecho para amamantar sin agacharte ni cargar su peso con los brazos.",
      keywords:
        "almohadón de lactancia, almohadón para amamantar, almohadón XL lactancia, almohadón materno, almohadón lactancia beige, comprar almohadón de lactancia Argentina",
      beneficios: [
        "Eleva al bebé a la altura del pecho: amamantás sin agacharte",
        "Ayuda a cuidar espalda, cuello y hombros en cada toma",
        "Forma de U envolvente con amplia superficie de apoyo",
        "Color beige con estampa de hojas, diseño exclusivo Zoë Véos",
        "Envíos a todo el país desde Arroyito, Córdoba",
      ],
      contenido: xlContenido("beige"),
      faqs: XL_FAQS("beige"),
    },
  },
  "TeecnE9ClSYaC9UihOVZ": {
    slug: "almohadon-xl-para-amamantar-verde",
    nombre: "Almohadón XL para Amamantar / de Lactancia — Verde Hojas",
    landing: {
      seoTitle: "Almohadón XL de Lactancia Verde Hojas | Zoë Véos",
      h1: "Almohadón XL para Amamantar / de Lactancia — Verde Hojas",
      seoDescription:
        "Almohadón XL de lactancia en verde con estampa de hojas: apoya a tu bebé a la altura del pecho y cuidá tu espalda al amamantar. Envíos a todo el país.",
      intro:
        "El almohadón XL de lactancia de Zoë Véos, en verde con estampa de hojas, eleva a tu bebé a la altura del pecho para amamantar sin agacharte ni cargar su peso con los brazos.",
      keywords:
        "almohadón de lactancia, almohadón para amamantar, almohadón XL lactancia, almohadón materno, almohadón lactancia verde, comprar almohadón de lactancia Argentina",
      beneficios: [
        "Eleva al bebé a la altura del pecho: amamantás sin agacharte",
        "Ayuda a cuidar espalda, cuello y hombros en cada toma",
        "Forma de U envolvente con amplia superficie de apoyo",
        "Color verde con estampa de hojas, diseño exclusivo Zoë Véos",
        "Envíos a todo el país desde Arroyito, Córdoba",
      ],
      contenido: xlContenido("verde"),
      faqs: XL_FAQS("verde"),
    },
  },
  "tYEDO8WObz4lGhoHWlCP": {
    slug: "almohadon-m-con-agarradera",
    nombre: "Almohadón M de Lactancia con Agarradera para Atar — Rosa Floral",
    landing: {
      seoTitle: "Almohadón M de Lactancia con Agarradera Rosa | Zoë Véos",
      h1: "Almohadón M de Lactancia con Agarradera para Atar — Rosa Floral",
      seoDescription:
        "Almohadón M de lactancia rosa floral con agarradera para atar: compacto y cómodo para amamantar apoyando a tu bebé. Envíos a todo el país.",
      intro:
        "El almohadón M de lactancia de Zoë Véos, en rosa floral con agarradera para atar, es el modelo compacto para amamantar con apoyo y comodidad.",
      keywords:
        "almohadón de lactancia, almohadón para amamantar, almohadón materno, almohadón lactancia con agarradera, almohadón lactancia rosa, comprar almohadón de lactancia Argentina",
      beneficios: [
        "Modelo compacto con agarradera para atar y ajustar",
        "Apoya al bebé para amamantar con más comodidad",
        "Color rosa floral, diseño exclusivo Zoë Véos",
        "Envíos a todo el país desde Arroyito, Córdoba",
      ],
      contenido: `## El modelo compacto, con agarradera para atar
El almohadón M de lactancia de Zoë Véos trae agarradera para atar, así lo ajustás a tu cuerpo y queda firme mientras amamantás. Es el modelo más compacto de la línea, práctico para usar en casa o llevar.

## Rosa floral, diseño exclusivo
Esta versión es en rosa floral con detalle de moño, un diseño exclusivo de Zoë Véos pensado para acompañar la etapa de lactancia con algo lindo y cómodo.

## Hecho en Arroyito, Córdoba, con envíos a todo el país
Zoë Véos diseña y confecciona sus productos en Arroyito, Córdoba. Coordinamos cada pedido por WhatsApp con atención personalizada y enviamos a todo el país.

## ¿M con agarradera o XL?
Si buscás algo compacto y ajustable, el M con agarradera es ideal. Si preferís la máxima superficie de apoyo en forma de U, mirá el almohadón XL para amamantar en beige o verde.`,
      faqs: [
        {
          q: "¿Para qué sirve la agarradera para atar?",
          a: "La agarradera permite atar y ajustar el almohadón a tu cuerpo para que quede firme en su lugar mientras amamantás, sin que se deslice.",
        },
        {
          q: "¿Qué diferencia hay entre el M y el almohadón XL?",
          a: "El M es más compacto y trae agarradera para atar. El XL es el modelo grande en forma de U, con más superficie de apoyo para rodear la cintura.",
        },
        {
          q: "¿Cómo compro y cómo es el envío?",
          a: "Podés comprar desde esta página con el botón Comprar ahora o coordinar por WhatsApp. Hacemos envíos a todo el país desde Arroyito, Córdoba, y el costo y plazo se confirman al hacer el pedido.",
        },
        {
          q: "¿Cuánto cuesta el almohadón M de lactancia?",
          a: "El precio publicado en esta página es el precio vigente en pesos argentinos. Pagando por transferencia puede haber precio especial según el producto; se informa en el checkout.",
        },
      ],
    },
  },
};

const BY_SLUG = {};
for (const [id, data] of Object.entries(ALMOHADONES)) BY_SLUG[data.slug] = { id, ...data };

// Suma la landing al producto leído de Firestore (sin pisar precio, stock ni foto).
function applyAlmohadonLanding(product) {
  if (!product || !ALMOHADONES[product.id]) return product;
  const data = ALMOHADONES[product.id];
  return {
    ...product,
    nombre: data.nombre,
    landingActiva: true,
    landingSlug: data.slug,
    landing: { ...(product.landing || {}), ...data.landing },
    _canonicalPath: "/" + data.slug,
  };
}

module.exports = { ALMOHADONES, BY_SLUG, applyAlmohadonLanding };
