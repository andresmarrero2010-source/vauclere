# Vauclère

Página de colección de una perfumería de lujo **ficticia** de Grasse. Sigue la arquitectura habitual de las páginas de "familia de producto" (barra de capítulos, destacados, carrusel de la colección, galería de fichas, vista de cerca, comparador e índice), con contenido, textos e imágenes propios de Vauclère.

> Vauclère es una marca inventada para esta demo. No representa a ninguna empresa real.

## Stack

- Next.js 16.4 (App Router, Cache Components) + TypeScript estricto
- Tailwind CSS 4
- Three.js 0.186 + React Three Fiber 9 + Drei 10 (`MeshTransmissionMaterial`, `Environment` con `Lightformer`; sin HDRI ni modelos externos)
- three-gpu-pathtracer 0.0.24 (solo desarrollo) para las fotos de producto
- Playwright para pruebas e2e

## Comandos

```bash
npm install
npm run dev          # desarrollo en http://localhost:3000
npm run check        # typecheck + lint + build
npm run test:e2e     # build + pruebas Playwright (escritorio y móvil)
npm run start        # sirve el build de producción
```

Las pruebas usan el Chrome instalado (`channel: "chrome"`). En CI ejecuta `npx playwright install chromium` y define `PW_CHANNEL=""`.

## Estructura

```
src/app/page.tsx              la página: capítulos, hero, destacados, colección, fichas, de cerca, comparar, cita
src/app/render/page.dev.tsx   estudio fotográfico (solo existe en `next dev`)
src/assets/flacons/           fotos de producto renderizadas desde la escena 3D
src/components/
  Carousel.tsx                carrusel accesible con scroll-snap y botones anterior/siguiente
  StoryTile.tsx               ficha con <dialog> nativo
  MineralAccordion.tsx        acordeón que cambia el color del frasco 3D
  BookLink.tsx                enlace a la cita que preselecciona el perfume
  scene/flacon.tsx            frasco, luces de estudio (compartido)
  scene/FlaconViewer.tsx      visor 3D (arrastre y flechas del teclado)
  scene/RenderStudio.tsx      encuadres de las fotos de producto
scripts/render-flacons.mjs    captura las fotos de producto
```

## Fotos de producto

Las imágenes no son fotos ni recursos externos: son renders del propio frasco 3D, calculados con trazado de rayos (`three-gpu-pathtracer`): refracción real en el cristal y el perfume, sombras suaves de ventana, luz que rebota en el mármol y profundidad de campo de una lente larga. La escena es un bodegón editorial: mármol blanco, interior desenfocado, el mineral de cada perfume como atrezo (sal, esquisto, tiza con pétalos de iris) y la caja negra de la marca. La etiqueta es negra con letras doradas y el tapón, piedra negra pulida. Todas las texturas (mármol, etiqueta, caja, fondo y el entorno HDR de estudio) se generan por código en `scene/textures.ts`, y el atrezo vive en `scene/props.tsx`. Cada foto acumula 400 muestras (unos 4–13 minutos por foto en una RTX 2060) y se guarda como JPEG de calidad 92.

Para regenerarlas tras cambiar la escena:

```bash
npm run dev
npm run render:flacons            # todas
npm run render:flacons tapon hero # solo algunas
SAMPLES=800 npm run render:flacons # menos ruido, más tiempo
```

## Versión HTML (sin Next.js)

`STATIC_EXPORT=1 npm run build:html` genera una versión de la web en HTML, CSS y JavaScript simples, sin React ni Next.js:

- `html/`: `index.html` más `assets/` (CSS, JS, imágenes). Se puede subir tal cual a cualquier alojamiento estático (Netlify, GitHub Pages, un hosting tradicional), en la raíz o en una subcarpeta.
- `artifact-html/index.html`: la misma página en un solo archivo, con CSS y JS incrustados, para publicarla como Artifact de Claude.

Reutiliza el HTML y el CSS que genera el build estático, así que se ve igual que la versión React. Las interacciones (carruseles, fichas, acordeón, formulario) están en `src/html/app.js` y el visor 3D en `src/html/viewer.js`, con Three.js 0.170 desde cdnjs.

## Publicar como Artifact de Claude

`STATIC_EXPORT=1 npm run export:artifact` genera una copia estática en `artifact/`, adaptada al visor de Artifacts: rutas calculadas en el navegador, fuentes incrustadas y recursos bajo `site/_next/`. Esa carpeta es la que se publica.

## Publicar en GitHub Pages

`.github/workflows/pages.yml` publica la web en cada push a `main`. Genera el export estático con `STATIC_EXPORT=1`, toma `BASE_PATH` (`/<repo>`) y `NEXT_PUBLIC_SITE_URL` de `actions/configure-pages`, y `scripts/pages-extras.mjs` añade `robots.txt` y `sitemap.xml`. En el repositorio, *Settings → Pages → Source* debe estar en **GitHub Actions**.

Prueba local bajo una subruta (en Git Bash, `MSYS_NO_PATHCONV=1` evita que `/vauclere` se convierta en ruta de Windows):

```bash
MSYS_NO_PATHCONV=1 STATIC_EXPORT=1 BASE_PATH=/vauclere NEXT_PUBLIC_SITE_URL=https://usuario.github.io/vauclere npx next build
```

## Decisiones de diseño

- **Paleta negro, dorado y blanco:** Negro `#0B0B0D`, Dorado `#C6A667`, Blanco `#F7F5F0`, Carbón `#343434`. Los componentes usan tokens semánticos (`paper`, `surface`, `ink`, `muted`, `line`, `gold`) y la clase `.theme-dark` los invierte para las secciones negras.
- **Tipografía:** Marcellus, con aire de inscripción en piedra, para titulares; Hanken Grotesk para el texto.
- **Una única coreografía de entrada**, en CSS puro: empieza en el primer pintado y no retrasa el LCP.
- **Movimiento con criterio (Emil Kowalski):** curvas propias (`--ease-out`, `--ease-in-out`), botones que ceden al pulsar (`scale(0.97)`), diálogos con transiciones interrumpibles que salen más rápido de lo que entran, y fotos que se descubren una sola vez al entrar en pantalla. El hover solo existe con puntero fino, y con movimiento reducido no hay desplazamientos.
- **Cabecera única translúcida** con indicador dorado de la sección que se está leyendo (scroll-spy con `aria-current`).
- **Un solo canvas WebGL** (el visor de cerca); el resto son imágenes optimizadas por `next/image`.
- **Botones con esquinas talladas**, como las caras del frasco. Se dibujan con gradientes y no con `clip-path`, para que el foco siga siendo visible.

## Accesibilidad y rendimiento

- **Movimiento reducido:** sin animación de entrada ni giro automático, desplazamiento instantáneo en los carruseles y render 3D bajo demanda. El color del líquido sí cambia, pero al instante.
- **Visor 3D accesible:** es un grupo enfocable con descripción; gira con arrastre (sin bloquear el scroll vertical en móvil) o con las flechas del teclado. Todo el contenido es HTML real.
- **Fichas en `<dialog>` nativo:** foco atrapado, Escape y devolución del foco los aporta el navegador.
- **El render se pausa fuera de pantalla** (IntersectionObserver).
- **Calidad adaptativa:** se reduce en móvil y cuando `PerformanceMonitor` detecta caídas de FPS.
- **Resultados medidos en local** (`.qa/`): LCP ≈ 0,1–0,3 s, CLS 0, sin errores de consola y sin desbordamiento horizontal a 390 px.

## Pendiente antes de publicar

1. **Reservas:** el formulario valida en el cliente, pero no envía datos. Conecta un backend en `AppointmentForm.tsx`, en el punto marcado.
2. **URL pública:** en GitHub Pages la define el workflow; en otro hosting, define `NEXT_PUBLIC_SITE_URL` para el canonical, el sitemap y Open Graph.
3. **Dispositivos reales:** prueba en iOS Safari y en GPUs modestas, porque headless usa WebGL por software.
4. **Aviso de consola conocido:** `THREE.Clock` obsoleto. Lo emite R3F 9.8 internamente y desaparecerá al actualizarlo.
