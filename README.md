# Vauclère

Landing de una perfumería de lujo **ficticia** de Grasse que compone perfumes a partir de minerales. La pieza central es un frasco 3D de cristal tallado, con tapón de piedra, que se queda fijo mientras lees. El líquido cambia de color según el perfume que tengas en pantalla: ámbar, oliva o lila.

> Vauclère es una marca inventada para esta demo. No representa a ninguna empresa real.

## Stack

- Next.js 16.4 (App Router, Cache Components) + TypeScript estricto
- Tailwind CSS 4
- Three.js 0.186 + React Three Fiber 9 + Drei 10 (`MeshTransmissionMaterial`, `Environment` con `Lightformer`; sin HDRI ni modelos externos)
- GSAP 3 + `@gsap/react` (ScrollTrigger)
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
src/app/                 layout (fuentes, metadatos, JSON-LD), página, icon, OG image, sitemap, robots
src/components/
  ScentStory.tsx         ScrollTrigger: perfume activo y progreso de scroll → escena 3D
  AppointmentForm.tsx    formulario de cita con validación accesible
  scene/BottleStage.tsx  carga diferida del canvas, póster de reserva, pausa fuera de pantalla
  scene/BottleScene.tsx  frasco, líquido, tapón de piedra, luces y cámara
  scene/BottlePoster.tsx SVG estático (carga y navegadores sin WebGL)
src/lib/                 datos de perfumes, estado compartido DOM↔3D, hooks de media queries
e2e/                     pruebas Playwright
```

## Decisiones de diseño

- **Paleta mineral** (bruma, pizarra, granate) en lugar del clásico negro y dorado.
- **Tipografía:** Marcellus, con aire de inscripción en piedra, para titulares; Hanken Grotesk para el texto.
- **Una única coreografía de entrada**, en CSS puro: empieza en el primer pintado y no retrasa el LCP.
- **Botones con esquinas talladas**, como las caras del frasco. Se dibujan con gradientes y no con `clip-path`, para que el foco siga siendo visible.

## Accesibilidad y rendimiento

- **Movimiento reducido:** sin animación de entrada, sin giro ni parallax, y render 3D bajo demanda. El color del líquido sí cambia, pero al instante.
- **Canvas decorativo:** tiene `role="img"` con una descripción. Todo el contenido es HTML real.
- **El render se pausa fuera de pantalla** (IntersectionObserver).
- **Calidad adaptativa:** se reduce en móvil y cuando `PerformanceMonitor` detecta caídas de FPS.
- **Resultados medidos en local** (`.qa/`): LCP ≈ 0,1–0,3 s, CLS 0, sin errores de consola y sin desbordamiento horizontal a 390 px.

## Pendiente antes de publicar

1. **Reservas:** el formulario valida en el cliente, pero no envía datos. Conecta un backend en `AppointmentForm.tsx`, en el punto marcado.
2. **URL pública:** define `NEXT_PUBLIC_SITE_URL` para el canonical, el sitemap y Open Graph.
3. **Dispositivos reales:** prueba en iOS Safari y en GPUs modestas, porque headless usa WebGL por software.
4. **Aviso de consola conocido:** `THREE.Clock` obsoleto. Lo emite R3F 9.8 internamente y desaparecerá al actualizarlo.
