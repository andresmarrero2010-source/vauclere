# Vauclère

Página de colección de una perfumería de lujo **ficticia** de Grasse. Sigue la arquitectura habitual de las páginas de "familia de producto" (barra de capítulos, destacados, carrusel de la colección, galería de fichas, vista de cerca, comparador e índice), con contenido, textos e imágenes propios de Vauclère.

> Vauclère es una marca inventada para esta demo. No representa a ninguna empresa real.

## Stack

- Next.js 16.4 (App Router, Cache Components) + TypeScript estricto
- Tailwind CSS 4
- Three.js 0.186 + React Three Fiber 9 + Drei 10 (`MeshTransmissionMaterial`, `Environment` con `Lightformer`; sin HDRI ni modelos externos)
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

Las imágenes no son fotos ni recursos externos: son renders del propio frasco 3D, compuestos como bodegones editoriales: luz de ventana, mármol blanco, interior desenfocado y el mineral de cada perfume como atrezo (sal, esquisto, tiza con pétalos de iris), además de la caja de la marca. Todas las texturas (mármol, etiqueta, caja, fondo) se generan por código en `scene/textures.ts`, y el atrezo vive en `scene/props.tsx`. Las capturas se guardan como JPEG de calidad 90.

Para regenerarlas tras cambiar la escena:

```bash
npm run dev
npm run render:flacons            # todas
npm run render:flacons tapon trio # solo algunas
```

## Publicar como Artifact de Claude

`STATIC_EXPORT=1 npm run export:artifact` genera una copia estática en `artifact/`, adaptada al visor de Artifacts: rutas calculadas en el navegador, fuentes incrustadas y recursos bajo `site/_next/`. Esa carpeta es la que se publica.

## Decisiones de diseño

- **Paleta mineral** (bruma, pizarra, granate) en lugar del clásico negro y dorado.
- **Tipografía:** Marcellus, con aire de inscripción en piedra, para titulares; Hanken Grotesk para el texto.
- **Una única coreografía de entrada**, en CSS puro: empieza en el primer pintado y no retrasa el LCP.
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
2. **URL pública:** define `NEXT_PUBLIC_SITE_URL` para el canonical, el sitemap y Open Graph.
3. **Dispositivos reales:** prueba en iOS Safari y en GPUs modestas, porque headless usa WebGL por software.
4. **Aviso de consola conocido:** `THREE.Clock` obsoleto. Lo emite R3F 9.8 internamente y desaparecerá al actualizarlo.
