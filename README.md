# Zoë νέος — Tienda online

Sitio construido en HTML + CSS + JavaScript puro (sin frameworks/bundlers), con Firebase (Firestore + Auth) como base de datos y panel administrativo, Cloudinary para imágenes/videos, y pensado para desplegar en Vercel.

## Estructura del proyecto

```
/index.html            Página de inicio (banners de categorías)
/categoria.html         Lista de subcategorías de una categoría
/subcategoria.html      Banner de la subcategoría + grid de productos
/producto.html          Detalle del producto (carrusel propio)
/checkout.html           Formulario de compra + WhatsApp
/blog.html               Listado del blog
/blog-post.html          Landing page individual de cada artículo
/css/style.css           Estilos de la tienda
/js/                     Lógica de la tienda (un archivo por página) + firebase-config.js y cloudinary.js
/admin/                  Panel de administración
  /index.html             Login
  /dashboard.html         Panel con pestañas (Configuración, Categorías, Subcategorías, Productos, Pedidos, Blog)
  /css/admin.css
  /js/                    Un módulo por sección
```

Todo el CSS vive en `/css` y `/admin/css`; todo el JS vive en `/js` y `/admin/js` — nunca dentro del HTML.

## 1. Configurar Firebase

### 1.1 Firestore Database
En la consola de Firebase (proyecto `monkeyzoeveos`), creá una base de datos Firestore (modo producción) si todavía no existe.

Colecciones que la aplicación usa (se crean solas al guardar datos desde el panel, no hace falta crearlas a mano):
- `config/site` → `{ logoUrl, whatsappNumber, siteName }`
- `categorias` → `{ nombre, descripcion, orden, activo, slides:[{type,url,publicId}] }`
- `subcategorias` → `{ nombre, categoriaId, orden, activo, slides:[...] }`
- `productos` → `{ nombre, subcategoriaId, precio, stock, descripcion, activo, images:[url,...] }`
- `pedidos` → `{ cliente:{nombre,whatsapp,calle,ciudad,region}, items:[...], total, estado, fecha }`
- `blog` → `{ titulo, slug, metaDescription, contenido, imagenPortada, productoDestacadoId, fecha }`

### 1.2 Reglas de seguridad de Firestore
Andá a **Firestore Database > Reglas** y pegá esto (lectura pública para la tienda, escritura solo para vos logueado en el panel):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /categorias/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /subcategorias/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /productos/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /blog/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /config/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /descuentos/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /popups/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /pedidos/{id} {
      allow create: if true;               // cualquiera puede crear un pedido desde el checkout
      allow read, update, delete: if request.auth != null;  // solo vos en el panel
    }
  }
}
```

### 1.3 Crear tu usuario administrador
1. Consola de Firebase > **Authentication** > pestaña **Sign-in method** > habilitá **Email/Password**.
2. Pestaña **Users** > **Add user** > ingresá tu email y una contraseña.
3. Con ese email/contraseña vas a entrar en `/admin/index.html`.

No hay registro público de administradores: los usuarios se crean a mano en la consola, así nadie más puede entrar al panel.

## 2. Configurar Cloudinary

Cloud name usado en el código: `aaydc7pr`.

El **API Secret nunca se usa en el navegador** (por seguridad — cualquiera podría robarlo viendo el código fuente). En su lugar, el sitio sube archivos con un **upload preset "unsigned"**:

1. Entrá a [cloudinary.com/console](https://cloudinary.com/console) > ⚙️ **Settings** > pestaña **Upload**.
2. En "Upload presets" > **Add upload preset**.
3. **Signing Mode**: `Unsigned`.
4. **Preset name**: `zoeveos_unsigned` (si le ponés otro nombre, actualizalo en `js/cloudinary.js`, constante `UPLOAD_PRESET`).
5. Guardar.

Con esto, el panel administrativo ya puede subir imágenes y videos para los banners y los productos.

## 3. Desplegar en Vercel

1. Subí esta carpeta a un repositorio de GitHub (o conectá la carpeta directo con la CLI de Vercel: `npx vercel`).
2. En [vercel.com](https://vercel.com), **Add New > Project**, importá el repo.
3. Es un sitio estático: no hace falta configurar "Build Command" ni "Output Directory" (dejalos en blanco/default).
4. Deploy.

No hace falta ninguna variable de entorno: las claves de Firebase usadas acá son claves públicas de cliente (están pensadas para ir en el navegador; la seguridad real la dan las reglas de Firestore del paso 1.2).

## 4. Cómo funciona el flujo de compra (por ahora, sin Correo Argentino)

1. El cliente agrega productos al carrito (persistido en su navegador).
2. En el checkout completa nombre, WhatsApp y dirección (calle, ciudad, provincia).
3. Al confirmar, el pedido se guarda en Firestore (pestaña **Pedidos** del panel) y se genera un link de WhatsApp hacia el número que configuraste en **Configuración**, con el resumen del pedido ya armado.
4. Vos coordinás el medio de pago y el costo de envío por WhatsApp directamente con el cliente.

Cuando integres el Correo Argentino, el paso 3-4 se puede reemplazar por el cálculo automático de tarifas sin tocar el resto del sitio.

## 5. Sobre el blog y el SEO

Cada artículo tiene su propia URL (`/blog-post.html?slug=tu-articulo`) y actualiza el `<title>` y la meta descripción dinámicamente. Es un buen punto de partida, pero como el contenido se carga con JavaScript después de que carga la página, algunos rastreadores older pueden no ver el contenido de inmediato. Si más adelante el SEO es prioritario, se puede migrar el blog a páginas pre-generadas (SSG) sin cambiar el diseño ni el panel administrativo.

## 6. Cómo se usan las categorías, subcategorías y productos

- **Categoría principal** → se muestra como un banner de ancho completo en el `index.html` (como "Home" y "Maternidad" en tu diseño). Cada categoría tiene su propio slide de imágenes/videos.
- **Subcategoría** → puede depender de una categoría principal, **o de otra subcategoría** (ver punto 7, subcategorías anidadas). Tiene su propio banner slide, que se muestra arriba de sus productos en `subcategoria.html`.
- **Producto** → pertenece a una subcategoría (la más específica, si hay subcategorías anidadas). Tiene su propio carrusel de imágenes (no se mezcla con otros productos), precio, descripción y, opcionalmente, variaciones (ver punto 8).
- **Artículo de blog** → puede destacar un producto puntual; debajo se arma automáticamente un carrusel con los demás productos de la misma subcategoría de ese producto destacado.

Todo esto se administra 100% desde `/admin/dashboard.html`, sin tocar código.

## 7. Subcategorías anidadas (subcategoría dentro de subcategoría)

Al crear o editar una subcategoría en el panel, elegís de qué depende:
- **Una categoría principal** → es una subcategoría "de primer nivel", aparece como tarjeta en `categoria.html`.
- **Otra subcategoría** → queda "anidada" dentro de esa subcategoría padre.

Cuando un visitante entra a una subcategoría que tiene subcategorías anidadas, en vez de ver productos directamente, primero ve la lista de esas subcategorías (igual que pasa con las categorías principales). Si no tiene ninguna anidada, ve el banner y los productos como siempre.

Esto se puede anidar en más de un nivel (subcategoría dentro de subcategoría dentro de subcategoría), aunque para la mayoría de los casos con dos niveles alcanza.

Los productos siempre se asignan a la subcategoría más específica (la última del recorrido), desde la pestaña **Productos** del panel.

## 8. Variaciones de producto (color, estampa, etc.)

Dentro de cada producto, en la sección **Variaciones**, podés agregar opciones como "Celeste", "Gris", "Rayas", etc. Cada variación tiene:
- Nombre
- Foto propia (opcional — si no le cargás una, se usa la foto principal del producto)
- Stock propio

Si un producto tiene variaciones, el campo "Stock" general del producto se ignora — el control pasa a ser por variación. En la página del producto, el cliente ve botones para elegir la variación antes de poder agregar al carrito; las que no tienen stock aparecen tachadas y no se pueden elegir. Cada variación se agrega al carrito como un ítem separado (por ejemplo, "Funda bordada - Celeste" y "Funda bordada - Gris" aparecen como dos líneas distintas).

## 9. Control de stock

La pestaña **Stock** del panel muestra todo el inventario en una sola tabla: un producto por fila (o una fila por variación, si el producto tiene variaciones), con la subcategoría y la cantidad. La cantidad se edita directamente ahí — no hace falta entrar a editar el producto entero. Tiene buscador por nombre, filtro por subcategoría, y un filtro para ver solo productos con "stock bajo" (5 unidades o menos) o "sin stock". Los productos con poco o ningún stock muestran una etiqueta de aviso.

## 10. Menú lateral: subcategorías desplegables y búsqueda

El menú (☰) ahora muestra, debajo de cada categoría que tiene subcategorías, una flechita para desplegarlas sin salir de la página — tocándola en celular, o simplemente pasando el mouse por arriba en computadora. También tiene un buscador arriba de todo: al escribir el nombre de un producto, aparecen resultados con foto y precio, tocás uno y va directo a la página de ese producto. La búsqueda funciona sobre el nombre del producto y no necesita ninguna configuración adicional.

## 11. Subcategorías anidadas: navegación en grilla

Cuando una subcategoría tiene subcategorías anidadas (ver punto 7), la página muestra una grilla de tarjetas — mismo estilo que al entrar a una categoría principal — para que el visitante elija cuál quiere ver. Recién al tocar "Ver más" en una de esas tarjetas entra a esa subcategoría puntual, donde ve su banner y sus productos (o, si esa subcategoría también tiene anidadas, otra grilla, y así sucesivamente).

## 12. Productos "por encargo" (bajo pedido)

Al crear o editar un producto en el panel, tildando la opción **"Este producto es por encargo"**, ese producto deja de usar el botón "Agregar al carrito" — en su lugar aparece un botón verde **"Consultar por WhatsApp"** que abre una conversación con el número configurado en **Configuración**, ya con un mensaje armado con el nombre del producto, la variación elegida (si tiene) y la cantidad. También aparece un cartel "Por encargo" junto al producto, tanto en su página como en las fichas dentro de las listas y filas.

Estos productos no llevan control de stock (no aparecen en la pestaña **Stock**), ya que se hacen bajo pedido.

## 13. Descuentos automáticos (estilo Shopee)

Desde la pestaña **Descuentos** del panel podés crear reglas de descuento que el sistema aplica solo, sin que vos tengas que hacer nada en cada venta:

- **Condición**: por **monto mínimo de compra** (ej: "$50.000 o más") o por **cantidad mínima de productos** (ej: "3 unidades o más").
- **Alcance**: a **todos los productos**, a **una categoría específica**, o a **un producto específico**. El monto/cantidad de la condición se calcula solo sobre los productos de ese alcance (si elegís una categoría, cuenta lo que hay en el carrito de esa categoría, no el total del carrito).
- **Porcentaje de descuento** a aplicar.

En la tienda, el carrito revisa esto automáticamente: si el cliente todavía no llega a la condición, ve un cartel tipo "Te faltan $8.000 para 10% OFF"; apenas la cumple, aparece un botón **"Aplicar"** — el cliente decide si lo usa, como en Shopee. Solo se puede tener un descuento aplicado a la vez; aplicar otro reemplaza al anterior. El descuento aplicado se ve reflejado en el carrito, en el checkout, en el pedido guardado en el panel, y en el mensaje de WhatsApp.

### Envío gratis

En **Configuración**, el campo **"Envío gratis a partir de"** te deja definir un monto: si el subtotal del carrito lo alcanza, en el carrito y en el checkout aparece el aviso de envío gratis (y se incluye en el mensaje de WhatsApp). Dejalo en 0 para desactivarlo.

## 14. Popups

Desde la pestaña **Popups** podés crear ventanas promocionales que aparecen sobre la tienda después de unos segundos. Cada popup tiene:

- Una imagen (PNG/JPG) o un video (MP4) — se sube igual que las demás imágenes del sitio.
- Un tiempo de espera en segundos antes de aparecer.
- Dos botones fijos, siempre debajo de la imagen (para no taparla): **"Cerrar"** y, si cargaste un link, **"Ver más"**, que lleva a la página que quieras — puede ser una página del propio sitio (ej: `/categoria.html?id=...`) o un link externo completo (`https://...`).

Solo se muestra un popup a la vez (si activás varios, se usa el primero activo), y a cada visitante se le muestra una sola vez por visita al sitio. El popup no aparece en la página de checkout, para no interrumpir una compra en curso.

## 15. Código interno del producto

En el formulario de cada producto hay un campo **"Código interno"**, totalmente opcional. No aparece en ningún lado de la tienda — el cliente nunca lo ve. Sirve para identificar el producto puertas adentro (por ejemplo, tu propio código de stock): viaja oculto junto con el producto en el carrito, y aparece automáticamente en la pestaña **Pedidos** del panel y en el mensaje de WhatsApp que se arma cuando el cliente finaliza la compra (y también en el botón de consulta de los productos "por encargo"). Así, cuando te llega el pedido por WhatsApp, ya sabés exactamente qué código de tu stock preparar.





## 16. Precio opcional por variación
En cada variación del producto hay un campo **Precio (opc.)**. Si lo completás, esa variación usa su propio precio (en la ficha del producto el precio cambia al elegirla, y ese precio va al carrito, descuentos, checkout y pedido). Si lo dejás vacío, usa el precio del producto. En las tarjetas se muestra "Desde $X" cuando hay precios distintos. Los productos anteriores siguen funcionando sin cambios.

Para volver al producto original, el cliente puede tocar de nuevo la variación elegida o usar el enlace "Quitar variación": el precio vuelve al del producto y se vuelve a pedir elegir una variación para agregar al carrito.

## 17. Verificación de Google
- Meta tag de Google (Search Console / Merchant Center) incluida en el `<head>` de todas las páginas HTML: `google-site-verification` = `BYMNfA_rqkTLMFft4u-P8ko_mnDU1vcFyelOSOb1ZEA`.
- Archivo de verificación `google904a1df829652e56.html` en la raíz (se accede en `https://www.zoeveos.com/google904a1df829652e56.html`).
Mantener ambos en todas las versiones.

## 18. Precio por transferencia y medios de pago
- **Producto → "Precio por transferencia (ARS)"** (opcional). Vacío = igual al precio normal. Cada variación también puede tener su precio y su precio por transferencia (opcionales).
- **Configuración → Medios de pago**: cargás los que quieras, cada uno con un tipo: *Precio por transferencia*, *Sin recargo*, *Recargo en $* (monto fijo, una vez por pedido) o *Recargo en %* (sobre el total del pedido, ya con descuentos).
- En el checkout el cliente elige el medio y el total se recalcula. El pedido guarda `metodoPago`, `recargo`, los precios aplicados y el total final; el medio aparece en la pestaña Pedidos y en el mensaje de WhatsApp.
- Si no cargás ningún medio de pago, el checkout funciona como antes (sin selector).

## 19. App instalable (PWA) y actualización obligatoria
- Archivos: `manifest.webmanifest`, `sw.js`, `version.json`, `js/pwa.js`, carpeta `icons/` y `vercel.json`.
- La home muestra una barra superior y una sección con el botón **Descargar la app** (en Android/PC abre la instalación; en iPhone muestra los pasos de "Agregar a pantalla de inicio"). Se oculta sola si la app ya está instalada.
- El service worker pide siempre la versión más nueva al servidor (la copia guardada solo se usa sin conexión) y, cuando hay una versión nueva, la página se recarga sola, también con la app instalada.
- **En cada publicación se actualiza el número de versión** (`VERSION` en `sw.js` y `version.json`; ya viene hecho en cada ZIP).
- Los íconos de `icons/` son provisorios (una "Z"). Para usar tu logo, reemplazá `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (512×512 con margen), `apple-touch-icon.png` (180×180) y `favicon-32.png`, manteniendo los nombres.

## 20. Producto "Vendido"
Casilla **Marcar como vendido** en el producto: en la vitrina la imagen se ve en blanco y negro con el cartel "VENDIDO" centrado, y no se puede agregar al carrito.

## 21. Variaciones con foto
Al elegir una variación se muestra su foto. El producto principal pasa a ser una opción más (con su foto, precio y stock — el "Stock" del formulario es el del producto principal) y tocándolo se vuelve a él. Se quitó el enlace "Quitar variación" porque ya no hace falta.

## 22. Vercel (sitio estático)
`vercel.json` indica `outputDirectory: "."` y sin comando de build, porque el sitio es estático y `index.html` está en la raíz. Si el repositorio tiene un `package.json` con un script `build`, Vercel buscaba una carpeta `public`; con esta configuración ya no.

## 23. Checkout: datos del cliente y medio de pago
El formulario pide Nombre, **DNI**, **correo electrónico**, WhatsApp, calle, ciudad, **código postal** y provincia. Si hay medios de pago cargados, el cliente **debe elegir uno** (no hay ninguno preseleccionado). Todo se guarda en `pedidos.cliente` (`dni`, `email`, `codigoPostal`), aparece en la pestaña Pedidos y en el mensaje de WhatsApp.

## 24. Paleta de colores
Se eliminó el rosa: el sitio usa blanco, beige claro y taupe. Los colores están en las variables de `css/style.css` (`--cream*`, `--pink`/`--pink-dark` — nombres históricos que ahora son tonos arena/taupe) y `admin/css/admin.css`.

## 25. App instalable: ícono = logo
El manifest y los íconos se generan solos desde el **logo cargado en Configuración** (funciones `api/manifest.js` y `api/icon.js`; si no hay logo se usan los de `icons/`). Si cambiás el logo, el ícono nuevo se ve en instalaciones nuevas (quien ya instaló debe reinstalar). El botón de instalación espera al navegador, detecta navegadores internos (Instagram, Facebook, WhatsApp…) y muestra los pasos correctos para iPhone y Android.

## 26. Landing pages por producto (SEO + IAs)
- En **Productos → Crear landing page** (opcional) completás URL, título y descripción para Google, H1, introducción, beneficios, contenido, preguntas frecuentes y palabras clave.
- La página se publica en `https://www.zoeveos.com/p/tu-url` y se genera **en el servidor** (`api/landing.js`): el HTML llega completo a Google y a los rastreadores de IA (no depende de JavaScript). Incluye title/description/canonical, Open Graph, Twitter, `hreflang es-AR`, imágenes optimizadas con `alt`, migas de pan y datos estructurados JSON-LD (Organization, WebSite, BreadcrumbList, Product con precio/stock, FAQPage).
- `sitemap.xml` (dinámico), `robots.txt` (permite Google y buscadores de IA) y `llms.txt` (resumen del sitio para asistentes de IA) se actualizan solos.
- Después de publicar: en Google Search Console → Sitemaps, agregá `sitemap.xml`.
- La página normal del producto declara como canónica a la landing cuando existe.
- Requiere que Vercel despliegue la carpeta `api/` (funciones). `vercel.json` ya trae las reglas.

## 27. Descuentos: precio especial por cantidad y manejo de errores
- **Descuentos → tipo "💰 Precio especial por cantidad"**: cada unidad vale su precio normal, pero llevando N o más (de un producto, una categoría o todo el carrito) cada una sale al precio que definas. Se aplica **solo**, sin cupón. Nunca sube un precio. Para varias escalas (3 → $9.000, 6 → $8.000) creá una regla por escala; gana la que deja el precio más bajo.
- En la ficha del producto se muestran las escalas; en el carrito aparece "sumá N u. más y cada una sale $X" y, al cumplirse, el ahorro. El pedido guarda los precios ya con la escala aplicada (`precioLista` conserva el original).
- Los cupones en % se calculan sobre el subtotal ya con el precio por cantidad.
- Si algo falla en el cálculo de descuentos, el carrito sigue funcionando (el error queda en la consola). En el admin, un error al guardar un descuento ahora muestra el código de Firestore (por ejemplo `permission-denied` = faltan las reglas de la colección `descuentos`, ver sección 1.2).

## 28. Variaciones junto a la foto (celular)
En pantallas de hasta 900 px las opciones de variación se muestran justo debajo de la foto principal (antes del título y el precio), para cambiar de foto sin bajar la pantalla. En computadora no cambia: foto a la izquierda, opciones a la derecha. Es solo CSS (final de `css/style.css`).
