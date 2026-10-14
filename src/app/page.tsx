import type { CSSProperties } from "react";
import { AppointmentForm } from "@/components/AppointmentForm";
import { ScentStory } from "@/components/ScentStory";
import { BottleStage } from "@/components/scene/BottleStage";
import { fragrances } from "@/lib/fragrances";

const steps = [
  {
    title: "Recoger",
    text: "Recogemos el mineral a mano: la sal en agosto, el esquisto tras las lluvias de otoño, la tiza en las canteras de Champaña.",
  },
  {
    title: "Macerar",
    text: "Cada mineral reposa seis semanas en alcohol de trigo. De esa tintura sale el acorde de piedra que firma cada perfume.",
  },
  {
    title: "Componer",
    text: "Ajustamos la fórmula en lotes pequeños hasta que el mineral se nota sin dominar. Cada perfume pasa por más de cincuenta versiones.",
  },
  {
    title: "Tallar",
    text: "Un maestro vidriero de Biot talla cada frasco en ocho caras. El tapón es una piedra distinta en cada pieza.",
  },
];

export default function Home() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only-focusable fixed top-3 left-3 z-50 bg-ardoise px-4 py-3 text-craie"
      >
        Saltar al contenido
      </a>

      <header className="relative z-20 flex items-center justify-between gap-4 bg-bruma px-5 py-3 sm:px-8 lg:absolute lg:inset-x-0 lg:top-0 lg:bg-transparent lg:px-12">
        <a href="#contenido" className="font-display py-1.5 text-[1.75rem] leading-none tracking-tight">
          Vauclère
        </a>
        <nav aria-label="Principal">
          <ul className="flex gap-4 text-[0.9375rem] sm:gap-8">
            <li>
              <a className="link-quiet inline-block py-3" href="#perfumes">
                Perfumes
              </a>
            </li>
            <li>
              <a className="link-quiet inline-block py-3" href="#atelier">
                Atelier
              </a>
            </li>
            <li>
              <a className="link-quiet inline-block py-3" href="#cita">
                Cita
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main id="contenido" tabIndex={-1} className="outline-none">
        <ScentStory className="relative px-5 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:px-12">
          {/* Stage first in the DOM so it can stick to the top on small screens */}
          <div
            data-intro-stage
            className="sticky top-0 z-10 -mx-5 h-[46svh] bg-bruma sm:-mx-8 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mx-0 lg:h-svh lg:self-start"
          >
            <BottleStage />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-full h-10 bg-gradient-to-b from-bruma to-transparent lg:hidden"
            />
          </div>

          <div className="relative lg:col-span-6 lg:col-start-1 lg:row-start-1">
            <section
              aria-labelledby="hero-title"
              data-scent="0"
              className="flex flex-col justify-center pt-6 pb-20 lg:min-h-svh lg:pt-24 lg:pb-24"
            >
              <h1 id="hero-title" className="t-display max-w-[11ch]">
                {["La piedra", "también tiene", "perfume."].map((line, i) => (
                  <span key={line} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                    <span data-intro-line className="block" style={{ "--i": i } as CSSProperties}>
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
              <p data-intro-fade className="t-lede mt-8 max-w-[42ch] text-liquen">
                En Vauclère, en Grasse, componemos perfumes a partir de minerales: sal de la Camarga, esquisto
                de los Alpes, tiza de Champaña. Tres fragancias, cada una en un frasco de cristal tallado a mano.
              </p>
              <div data-intro-fade style={{ "--i": 1 } as CSSProperties} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a href="#perfumes" className="facet inline-flex min-h-12 items-center px-7 text-craie">
                  Ver los tres perfumes
                </a>
                <a href="#cita" className="link-quiet inline-flex min-h-12 items-center">
                  Pedir cita en el atelier
                </a>
              </div>
            </section>

            <section id="perfumes" aria-labelledby="perfumes-title" className="scroll-mt-[48svh] lg:scroll-mt-0">
              <h2 id="perfumes-title" className="t-heading max-w-[20ch] border-t border-veta pt-8">
                Tres perfumes, tres minerales
              </h2>
              {fragrances.map((f, i) => (
                <article
                  key={f.slug}
                  id={f.slug}
                  data-scent={i}
                  aria-labelledby={`${f.slug}-title`}
                  className="flex min-h-[78svh] flex-col justify-center py-16 lg:min-h-svh"
                >
                  <h3 id={`${f.slug}-title`} className="t-title">
                    {f.name}
                  </h3>
                  <p className="t-lede mt-5 max-w-[30ch]">{f.line}</p>
                  <p className="mt-5 max-w-[50ch] text-liquen">{f.description}</p>
                  <dl className="mt-8 grid max-w-md grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 border-t border-veta pt-6">
                    <dt className="text-liquen">Salida</dt>
                    <dd>{f.notes.top}</dd>
                    <dt className="text-liquen">Corazón</dt>
                    <dd>{f.notes.heart}</dd>
                    <dt className="text-liquen">Fondo</dt>
                    <dd>{f.notes.base}</dd>
                    <dt className="text-liquen">Frasco</dt>
                    <dd>100 ml, {f.price}</dd>
                  </dl>
                  <a
                    href="#cita"
                    className="link-quiet mt-8 inline-flex min-h-11 items-center self-start"
                    aria-label={`Probar ${f.name} en el atelier`}
                  >
                    Probarlo en el atelier
                  </a>
                </article>
              ))}
            </section>
          </div>
        </ScentStory>

        <section
          id="atelier"
          aria-labelledby="atelier-title"
          className="relative z-20 bg-ardoise px-5 py-24 text-craie sm:px-8 lg:px-12 lg:py-32"
        >
          <div className="max-w-3xl">
            <h2 id="atelier-title" className="t-title">
              Del mineral al frasco
            </h2>
            <p className="t-lede mt-6 max-w-[48ch] text-craie/80">
              Cada perfume tarda alrededor de un año en salir del atelier. Estos son los cuatro pasos que no
              acortamos.
            </p>
          </div>
          <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-craie/25 pt-6">
                <span aria-hidden="true" className="font-display block text-5xl leading-none text-craie/55">
                  {i + 1}
                </span>
                <h3 className="t-heading mt-6">{step.title}</h3>
                <p className="mt-3 max-w-[38ch] text-craie/80">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="cita"
          aria-labelledby="cita-title"
          className="relative z-20 bg-bruma px-5 py-24 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:px-12 lg:py-32"
        >
          <div className="lg:col-span-5">
            <h2 id="cita-title" className="t-title max-w-[12ch]">
              Pruébalos en el atelier
            </h2>
            <p className="t-lede mt-6 max-w-[40ch] text-liquen">
              La cita dura 45 minutos. Probarás los tres perfumes sobre la piel y te llevarás muestras a casa.
            </p>
            <dl className="mt-10 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 border-t border-veta pt-6">
              <dt className="text-liquen">Dónde</dt>
              <dd>Grasse, Francia. Te enviamos la dirección al confirmar.</dd>
              <dt className="text-liquen">Cuándo</dt>
              <dd>De martes a sábado, de 10:00 a 18:00</dd>
              <dt className="text-liquen">Precio</dt>
              <dd>Gratuita</dd>
            </dl>
          </div>
          <div className="mt-12 lg:col-span-7 lg:mt-0">
            <AppointmentForm />
          </div>
        </section>
      </main>

      <footer className="relative z-20 border-t border-veta bg-bruma px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-2xl">Vauclère</p>
            <p className="t-small mt-2 max-w-[52ch] text-liquen">
              Vauclère es una marca ficticia creada como demostración. © 2026
            </p>
          </div>
          <a href="#contenido" className="link-quiet t-small inline-flex min-h-11 items-center self-start sm:self-auto">
            Volver arriba
          </a>
        </div>
      </footer>
    </>
  );
}
