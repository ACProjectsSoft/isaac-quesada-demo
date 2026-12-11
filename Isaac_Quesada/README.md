# Sitio web · Isaac Quesada, Abogado

Proyecto de **Wozz Software**. Sitio estático en HTML, CSS y JavaScript, sin framework ni base de datos, así que se puede alojar en cualquier hosting (Netlify, Cloudflare Pages, Hostinger, etc.).

## Estructura

```
index.html            Inicio: hero con balanza 3D, áreas, cómo trabajo, sobre mí, preguntas, contacto
laboral.html          Derecho laboral
corporativo.html      Derecho corporativo
sector-publico.html   Laboral en el sector público y empresas del Estado
sitemap.xml / robots.txt
scss/                    Fuente de los estilos: _variables.scss (marca), _funciones.scss (mixins), estilos.scss
assets/css/estilos.css   CSS compilado desde SCSS (no editar a mano)
assets/js/main.js        CONFIG (WhatsApp y correo), menú, formulario y animaciones
assets/js/escena3d.js    Balanza 3D (Three.js)
assets/vendor/           GSAP, ScrollTrigger, SplitText, Lenis y Three.js (copias locales)
assets/img/              Favicon y, más adelante, la foto del cliente
```

## Tecnología

- **SCSS** con variables, funciones y mixins. Compilar con:
  `npx sass scss/estilos.scss assets/css/estilos.css --no-source-map --style=compressed`
  (o la extensión Live Sass Compiler de VS Code).
- **Componentes** inspirados en el proyecto Essenza Perfumería, hechos sin Bootstrap: contadores animados, filtros de preguntas por área, ventana modal por servicio con WhatsApp prellenado, botón volver arriba con anillo de progreso y latido en el botón de WhatsApp.

- **GSAP 3.13** + **ScrollTrigger** + **SplitText**: animación de títulos y entrada de elementos.
- **Lenis**: scroll suave.
- **Three.js r170**: balanza 3D que se equilibra al hacer scroll. Solo se dibuja mientras está en pantalla.
- Si alguien tiene activado "reducir movimiento", o una librería no carga, el sitio sigue funcionando con animaciones simples.
- SEO: título y descripción por página, canonical, Open Graph, datos estructurados (LegalService, FAQPage, Service) y sitemap.

## Pendiente: datos del cliente

Esta versión es un **demo**: teléfono, correo, oficina y biografía son genéricos. Busque `EDITAR` en los archivos para reemplazarlos.

1. **Cifras de los contadores** (sección Sobre mí, en index.html) — son de demostración.
2. **assets/js/main.js** → `CONFIG.whatsapp` y `CONFIG.correo`.
2. **index.html** → número visible, oficina, horario, biografía, título universitario, carné, especialidad y los tres datos bajo el hero.
3. **Foto**: guardar como `assets/img/isaac.jpg` y reemplazar el bloque `<div class="portrait">` (instrucción en el comentario).
4. **Dominio**: cambie `https://www.isaacquesada.com` en los `<link rel="canonical">`, `og:url`, `sitemap.xml` y `robots.txt`.
5. **JSON-LD** en index.html: dirección y teléfono.
6. Pie de página: enlace de "Wozz Software" (hoy apunta a `#`).

## Fotos

Las 7 imágenes actuales se generaron con IA para el demo (originales en `assets/img/originales/`). **El retrato no es Isaac**: hay que reemplazar `assets/img/isaac.webp` por su foto real antes de publicar.

### Fotos que hay que pedirle a Isaac

| Foto | Dónde va | Formato |
|---|---|---|
| Retrato profesional | `assets/img/isaac.webp` (sección Sobre mí) | Vertical 4:5, mínimo 1200 × 1500 px |
| 3 fotos para las tarjetas de áreas | `assets/img/areas/laboral.webp`, `corporativo.webp`, `sector-publico.webp` | Horizontal 4:3, mínimo 1200 × 900 px |
| 3 fotos de portada | `assets/img/portadas/laboral.webp`, `corporativo.webp`, `sector-publico.webp` | Horizontal 16:9, mínimo 1920 × 1080 px |

Ideas: su oficina, escritorio con documentos, la fachada del edificio, una sala de reuniones, él trabajando. Si llegan en JPG o PNG se convierten a WebP. Las tarjetas y portadas aparecen solas cuando el archivo existe con ese nombre.

Las tarjetas de áreas (fondo azul, franja que se llena de dorado) y las portadas con foto, capa oscura y línea dorada están inspiradas en lnlegalgroup.com.

## Probarlo en la computadora

La balanza 3D usa módulos de JavaScript, que **no cargan abriendo el archivo con doble clic**. En ese caso se ve un dibujo plano en su lugar. Para verla:

- VS Code → extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*, o
- en esta carpeta: `npx serve` o `python -m http.server 8080` y abrir http://localhost:8080

## Publicar

Arrastre la carpeta completa a **Netlify Drop** (app.netlify.com/drop) o a Cloudflare Pages. No necesita build.
