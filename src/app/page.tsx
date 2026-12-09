import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import ambreImg from "@/assets/flacons/ambre-de-sel.jpg";
import atelierImg from "@/assets/flacons/atelier.jpg";
import coffretImg from "@/assets/flacons/coffret.jpg";
import frascoImg from "@/assets/flacons/frasco.jpg";
import heroImg from "@/assets/flacons/hero.jpg";
import irisImg from "@/assets/flacons/iris-de-craie.jpg";
import mineralesImg from "@/assets/flacons/minerales.jpg";
import taponImg from "@/assets/flacons/tapon.jpg";
import vetiverImg from "@/assets/flacons/vetiver-noir.jpg";
import { AppointmentForm } from "@/components/AppointmentForm";
import { BookLink } from "@/components/BookLink";
import { Carousel } from "@/components/Carousel";
import { Enhancements } from "@/components/Enhancements";
import { CalendarIcon, CoffretIcon, CompareIcon, FlaconIcon } from "@/components/icons";
import { MineralAccordion } from "@/components/MineralAccordion";
import { StoryTile } from "@/components/StoryTile";
import { capitalize, coffret, fragrances, type Fragrance } from "@/lib/fragrances";

const productShots: Record<string, StaticImageData> = {
  "ambre-de-sel": ambreImg,
  "vetiver-noir": vetiverImg,
  "iris-de-craie": irisImg,
};

const liquids = fragrances.map((f) => f.liquid);

const compareRows: [string, (f: Fragrance) => string][] = [
  ["Mineral", (f) => f.mineral],
  ["Origen", (f) => capitalize(f.origin)],
  ["Carácter", (f) => f.character],
  ["Intensidad", (f) => f.intensity],
  ["Salida", (f) => f.notes.top],
  ["Corazón", (f) => f.notes.heart],
  ["Fondo", (f) => f.notes.base],
];

function SectionHeading({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <div className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <h2 id={id} className="t-title max-w-[16ch]">
        {title}
      </h2>
      {aside}
    </div>
  );
}

function ChapterLink({ href, icon, label, note }: { href: string; icon: ReactNode; label: string; note?: string }) {
  return (
    <li className="shrink-0">
      <a href={href} className="flex w-24 flex-col items-center gap-2 py-1 text-center text-sm">
        {icon}
        <span>{label}</span>
        {note && <span className="-mt-1 bg-gold px-1.5 text-xs text-on-gold">{note}</span>}
      </a>
    </li>
  );
}

export default function Home() {
  return (
    <>
      <a href="#contenido" className="sr-only-focusable fixed top-3 left-3 z-50 bg-ink px-4 py-3 text-paper">
        Saltar al contenido
      </a>

      {/* One translucent header: brand, the four sections (gold rule follows the one being read), booking */}
      <header className="theme-dark sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md backdrop-saturate-150">
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <a href="#contenido" className="font-display py-3 text-2xl leading-none tracking-tight">
            Vauclère
          </a>
          <nav aria-label="Principal" className="flex items-center gap-7">
            <ul data-scrollspy className="relative hidden gap-7 text-sm md:flex">
              <li>
                <a href="#coleccion" className="nav-link">
                  Colección
                </a>
              </li>
              <li>
                <a href="#descubre" className="nav-link">
                  La casa
                </a>
              </li>
              <li>
                <a href="#de-cerca" className="nav-link">
                  De cerca
                </a>
              </li>
              <li>
                <a href="#comparar" className="nav-link">
                  Comparar
                </a>
              </li>
              <li aria-hidden="true" className="nav-indicator" />
            </ul>
            <BookLink className="facet facet-accent inline-flex min-h-10 items-center px-5 text-sm">Pedir cita</BookLink>
          </nav>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="outline-none">
        {/* Chapter navigation: one icon per product */}
        <nav aria-label="Productos" className="bg-surface">
          <ul className="bleed-track flex gap-2 overflow-x-auto py-5 sm:justify-center">
            {fragrances.map((f) => (
              <ChapterLink
                key={f.slug}
                href={`#${f.slug}`}
                icon={<FlaconIcon liquid={f.liquid} className="h-11 w-8" />}
                label={f.name}
                note={f.isNew ? "Nuevo" : undefined}
              />
            ))}
            <ChapterLink href="#coleccion" icon={<CoffretIcon liquids={liquids} className="h-11 w-11" />} label="Coffret" />
            <ChapterLink href="#comparar" icon={<CompareIcon className="h-11 w-11" />} label="Comparar" />
            <ChapterLink href="#cita" icon={<CalendarIcon className="h-11 w-11" />} label="Cita" />
          </ul>
        </nav>

        {/* Hero: title first, then the photograph edge to edge at its own proportions */}
        <section aria-labelledby="hero-title">
          <div className="wrap pt-14 pb-10 text-center sm:pt-20 sm:pb-14">
            <h1 id="hero-title" className="t-display">
              <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                <span data-intro-line className="block">
                  Perfumes
                </span>
              </span>
            </h1>
            <p data-intro-fade className="t-heading mx-auto mt-4 max-w-[22ch] text-muted">
              La piedra también tiene perfume.
            </p>
            <div data-intro-fade style={{ "--i": 1 } as CSSProperties} className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <a href="#coleccion" className="facet inline-flex min-h-11 items-center px-6 text-paper">
                Ver la colección
              </a>
              <BookLink className="link-quiet inline-flex min-h-11 items-center">Pedir cita en el atelier</BookLink>
            </div>
          </div>
          {/* The clip keeps the intro's settling zoom from widening the page */}
          <div className="overflow-hidden">
            <div data-intro-stage>
              <Image
                src={heroImg}
                alt="Los tres frascos de Vauclère sobre mármol blanco junto a una ventana: Ambre de sel, Vétiver noir e Iris de craie"
                preload
                placeholder="blur"
                sizes="100vw"
                className="h-auto w-full"
              />
            </div>
          </div>
          {/* The three flacons, named in the order they stand */}
          <ul className="wrap grid grid-cols-3 gap-2 border-b border-line py-6 text-center sm:gap-4">
            {fragrances.map((f) => (
              <li key={f.slug}>
                <a href={`#${f.slug}`} className="inline-flex flex-col items-center gap-1 py-1">
                  <span className="font-display text-base leading-tight whitespace-nowrap sm:text-2xl">{f.name}</span>
                  <span className="tabular text-sm text-muted">100 ml, {f.price}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Manifesto */}
        <section aria-labelledby="manifiesto-title" className="theme-dark py-24 sm:py-32">
          <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-x-10">
            <div aria-hidden="true" className="h-px w-16 bg-gold lg:col-span-12" />
            <h2 id="manifiesto-title" className="t-title max-w-[20ch] lg:col-span-9">
              Componemos perfumes a partir de minerales recogidos a mano.
            </h2>
            <p className="t-lede max-w-[46ch] text-muted lg:col-span-6 lg:col-start-4">
              Sal de la Camarga, esquisto de los Alpes Marítimos y tiza de Champaña. Cada mineral reposa seis
              semanas antes de entrar en la fórmula, y cada frasco se talla en ocho caras en Biot.
            </p>
            <a href="#descubre" className="link-quiet inline-flex min-h-11 items-center self-start lg:col-span-6 lg:col-start-4">
              Así se hace un Vauclère
            </a>
          </div>
        </section>

        {/* Featured */}
        <section aria-label="Destacados" className="pt-14 pb-20 sm:pt-20 sm:pb-28">
          <Carousel label="Destacados" gapClass="gap-4">
            <li className="w-[min(88vw,1120px)] shrink-0 snap-start">
              <article className="theme-dark cut grid h-full overflow-hidden md:grid-cols-2">
                <div className="self-center p-8 sm:p-12">
                  <p className="inline-block bg-gold px-2 py-0.5 text-sm text-on-gold">Nuevo</p>
                  <h2 className="t-title mt-2">Iris de craie</h2>
                  <p className="t-lede mt-4 max-w-[30ch] text-muted">{fragrances[2].line}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <a
                      href="#iris-de-craie"
                      className="facet inline-flex min-h-11 items-center px-6 text-paper"
                    >
                      Verlo de cerca
                    </a>
                    <BookLink scent="iris-de-craie" className="link-quiet inline-flex min-h-11 items-center">
                      Pedir cita para probarlo
                    </BookLink>
                  </div>
                </div>
                <div data-reveal className="overflow-hidden">
                  <Image
                    src={irisImg}
                    alt="Frasco de Iris de craie junto a un bloque de tiza y pétalos de iris"
                    placeholder="blur"
                    sizes="(min-width: 768px) 560px, 88vw"
                    className="aspect-[4/5] h-full w-full object-cover md:aspect-auto"
                  />
                </div>
              </article>
            </li>
            <li className="w-[min(88vw,1120px)] shrink-0 snap-start">
              <article className="cut grid h-full overflow-hidden bg-surface md:grid-cols-2">
                <div className="self-center p-8 sm:p-12">
                  <h2 className="t-title">{coffret.name}</h2>
                  <p className="t-lede mt-4 max-w-[30ch] text-muted">{coffret.line}</p>
                  <p className="mt-4">
                    {coffret.contents}, {coffret.price}
                  </p>
                  <BookLink scent="coffret" className="facet mt-8 inline-flex min-h-11 items-center px-6 text-paper">
                    Reservarlo para tu cita
                  </BookLink>
                </div>
                <div data-reveal className="overflow-hidden">
                  <Image
                    src={coffretImg}
                    alt="Los tres frascos en formato pequeño delante de la caja de Vauclère"
                    placeholder="blur"
                    sizes="(min-width: 768px) 560px, 88vw"
                    className="aspect-square h-full w-full object-cover md:aspect-auto"
                  />
                </div>
              </article>
            </li>
          </Carousel>
        </section>

        {/* Collection */}
        <section id="coleccion" aria-labelledby="coleccion-title" className="theme-dark scroll-mt-16 py-20 sm:py-28">
          <SectionHeading
            id="coleccion-title"
            title="Elige tu mineral."
            aside={
              <a href="#comparar" className="link-quiet inline-flex min-h-11 items-center">
                Comparar los perfumes
              </a>
            }
          />
          <div className="mt-10">
            <Carousel label="Perfumes de la colección">
              {fragrances.map((f) => (
                <li key={f.slug} className="w-[min(78vw,320px)] shrink-0 snap-start">
                  <article data-card className="cut flex h-full flex-col items-center bg-surface pb-8 text-center">
                    <div data-reveal className="w-full overflow-hidden">
                      <Image
                        src={productShots[f.slug]}
                        alt={`Frasco de ${f.name} sobre mármol, con ${f.mineral.toLowerCase()}`}
                        placeholder="blur"
                        sizes="(min-width: 640px) 320px, 78vw"
                        className="aspect-[4/5] w-full object-cover"
                      />
                    </div>
                    <p className="mt-5 flex min-h-6 items-center px-6">
                      {f.isNew && <span className="bg-gold px-2 py-0.5 text-sm text-on-gold">Nuevo</span>}
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                      <span aria-hidden="true" className="h-3 w-3" style={{ background: f.liquid }} />
                      {f.mineral}
                    </p>
                    <h3 className="t-heading mt-2 px-6">{f.name}</h3>
                    <p className="mt-3 max-w-[26ch] px-6 text-muted">{f.line}</p>
                    <p className="tabular mt-auto pt-6">100 ml, {f.price}</p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6">
                      <BookLink
                        scent={f.slug}
                        className="facet inline-flex min-h-11 items-center px-5 text-paper"
                        ariaLabel={`Pedir cita para probar ${f.name}`}
                      >
                        Pedir cita
                      </BookLink>
                      <a
                        href={`#${f.slug}`}
                        className="link-quiet inline-flex min-h-11 items-center"
                        aria-label={`Ver ${f.name} de cerca`}
                      >
                        Ver de cerca
                      </a>
                    </div>
                  </article>
                </li>
              ))}
              <li className="w-[min(78vw,320px)] shrink-0 snap-start">
                <article data-card className="cut flex h-full flex-col items-center bg-surface pb-8 text-center">
                  <div data-reveal className="w-full overflow-hidden">
                    <Image
                      src={coffretImg}
                      alt={`${coffret.name}: los tres frascos pequeños y la caja`}
                      placeholder="blur"
                      sizes="(min-width: 640px) 320px, 78vw"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  <p className="mt-5 min-h-6" />
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                    {liquids.map((l) => (
                      <span key={l} aria-hidden="true" className="h-3 w-3" style={{ background: l }} />
                    ))}
                    <span className="ml-1">Los tres minerales</span>
                  </p>
                  <h3 className="t-heading mt-2 px-6">{coffret.name}</h3>
                  <p className="mt-3 max-w-[26ch] px-6 text-muted">{coffret.line}</p>
                  <p className="mt-auto pt-6">
                    {coffret.contents}, {coffret.price}
                  </p>
                  <BookLink scent="coffret" className="facet mt-5 inline-flex min-h-11 items-center px-5 text-paper">
                    Reservarlo para tu cita
                  </BookLink>
                </article>
              </li>
            </Carousel>
          </div>
        </section>

        {/* How it is made */}
        <section id="descubre" aria-labelledby="descubre-title" className="scroll-mt-16 py-20 sm:py-28">
          <SectionHeading id="descubre-title" title="Así se hace un Vauclère." />
          <div className="mt-10">
            <Carousel label="Cómo hacemos los perfumes">
              <StoryTile
                topic="Minerales"
                title="Sal, esquisto y tiza."
                cover
                visual={<Image src={mineralesImg} alt="" placeholder="blur" sizes="340px" className="h-full w-full object-cover" />}
              >
                <p>
                  Recogemos el mineral a mano y en su momento: la sal en agosto, cuando cristaliza en las salinas de
                  la Camarga; el esquisto tras las lluvias de otoño en los Alpes Marítimos; la tiza en las canteras de
                  Champaña.
                </p>
                <ul className="space-y-2 border-t border-line pt-5">
                  {fragrances.map((f) => (
                    <li key={f.slug}>
                      <strong className="font-medium">{f.mineral}</strong> ({f.origin}) para {f.name}.
                    </li>
                  ))}
                </ul>
              </StoryTile>
              <StoryTile
                topic="El frasco"
                cover
                title="Ocho caras talladas a mano."
                visual={
                  <Image src={frascoImg} alt="" placeholder="blur" sizes="340px" className="h-full w-full object-cover" />
                }
              >
                <p>
                  Un maestro vidriero de Biot talla cada frasco en ocho caras y bisela sus aristas. Las aristas son lo
                  que atrapa la luz: al girar el frasco, cada cara se enciende y se apaga.
                </p>
                <p>
                  La base es de cristal macizo, así que el perfume parece flotar. Cada frasco contiene 100 ml y se
                  puede rellenar en el atelier.
                </p>
              </StoryTile>
              <StoryTile
                dark
                topic="Maceración"
                title="Seis semanas en reposo."
                visual={
                  <p aria-hidden="true" className="font-display absolute bottom-0 left-6 text-[13rem] leading-none text-gold">
                    6
                  </p>
                }
              >
                <p>
                  Cada mineral reposa seis semanas en alcohol de trigo. De esa tintura sale el acorde de piedra que
                  firma cada perfume: salino en Ambre de sel, húmedo en Vétiver noir, empolvado en Iris de craie.
                </p>
              </StoryTile>
              <StoryTile
                topic="El tapón"
                cover
                title="Una piedra distinta en cada pieza."
                visual={<Image src={taponImg} alt="" placeholder="blur" sizes="340px" className="h-full w-full object-cover" />}
              >
                <p>
                  El tapón no es de vidrio: es una piedra tallada en facetas irregulares. Por eso no hay dos iguales, y
                  su peso es lo primero que notas al abrir el frasco.
                </p>
              </StoryTile>
              <StoryTile
                dark
                topic="Composición"
                title="Más de cincuenta versiones."
                visual={
                  <p aria-hidden="true" className="font-display absolute bottom-0 left-6 text-[11rem] leading-none text-gold">
                    50
                  </p>
                }
              >
                <p>
                  Ajustamos la fórmula en lotes pequeños hasta que el mineral se nota sin dominar. Cada perfume pasa por
                  más de cincuenta versiones, y en total tarda alrededor de un año en salir del atelier.
                </p>
              </StoryTile>
              <StoryTile
                topic="El atelier"
                cover
                title="Pruébalos sobre la piel."
                visual={
                  <Image src={atelierImg} alt="" placeholder="blur" sizes="340px" className="h-full w-full object-cover" />
                }
              >
                <p>
                  En Grasse te recibimos durante 45 minutos para probar los tres perfumes sobre la piel, sin prisa. La
                  cita es gratuita y te llevas muestras a casa.
                </p>
                <p>Abrimos de martes a sábado, de 10:00 a 18:00.</p>
              </StoryTile>
            </Carousel>
          </div>
        </section>

        {/* Close up */}
        <section id="de-cerca" aria-labelledby="de-cerca-title" className="theme-dark scroll-mt-16 py-20 sm:py-28">
          <SectionHeading id="de-cerca-title" title="Cada perfume, de cerca." />
          <div className="wrap mt-10">
            <MineralAccordion />
          </div>
        </section>

        {/* Compare */}
        <section id="comparar" aria-labelledby="comparar-title" className="scroll-mt-16 py-20 sm:py-28">
          <SectionHeading id="comparar-title" title="Los tres, lado a lado." />
          <div className="wrap mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
              <caption className="sr-only-focusable">Comparativa de los tres perfumes</caption>
              <thead>
                <tr>
                  <td className="w-[7.5rem] sm:w-[9rem]" />
                  {fragrances.map((f) => (
                    <th key={f.slug} scope="col" className="px-4 pb-6 align-bottom font-normal">
                      <span className="cut mb-4 block w-28 bg-surface [--cut:10px] sm:w-36">
                        <Image src={productShots[f.slug]} alt="" sizes="160px" className="aspect-[4/5] w-full object-cover" />
                      </span>
                      <span className="t-heading block">{f.name}</span>
                      <span className="mt-1 block text-muted">100 ml, {f.price}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map(([label, value]) => (
                  <tr key={label} className="border-t border-line">
                    <th scope="row" className="py-4 pr-4 align-top font-normal text-muted">
                      {label}
                    </th>
                    {fragrances.map((f) => (
                      <td key={f.slug} className="px-4 py-4 align-top">
                        {value(f)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Booking */}
        <section id="cita" aria-labelledby="cita-title" className="theme-dark scroll-mt-16 py-20 sm:py-28">
          <div className="wrap lg:grid lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-5">
              <h2 id="cita-title" className="t-title max-w-[12ch]">
                Pruébalos en el atelier.
              </h2>
              <p className="t-lede mt-6 max-w-[40ch] text-muted">
                La cita dura 45 minutos. Probarás los tres perfumes sobre la piel y te llevarás muestras a casa.
              </p>
              <dl className="mt-10 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 border-t border-line pt-6">
                <dt className="text-muted">Dónde</dt>
                <dd>Grasse, Francia. Te enviamos la dirección al confirmar.</dd>
                <dt className="text-muted">Cuándo</dt>
                <dd>De martes a sábado, de 10:00 a 18:00</dd>
                <dt className="text-muted">Precio</dt>
                <dd>Gratuita</dd>
              </dl>
            </div>
            <div className="mt-12 lg:col-span-7 lg:mt-0">
              <AppointmentForm />
            </div>
          </div>
        </section>

      </main>

      <footer className="theme-dark border-t border-gold/40">
        <div className="wrap grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <p className="font-display text-5xl leading-none tracking-tight">Vauclère</p>
            <p className="mt-5 max-w-[34ch] text-muted">Perfumería mineral en Grasse. Tres perfumes, tres minerales, un frasco tallado a mano.</p>
            <BookLink className="facet facet-accent mt-8 inline-flex min-h-11 items-center px-6">Pedir cita</BookLink>
          </div>
          <nav aria-labelledby="indice-title" className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
            <h2 id="indice-title" className="sr-only-focusable">
              Explora Vauclère
            </h2>
            <div>
              <h3 className="text-sm text-gold">Los perfumes</h3>
              <ul className="mt-3">
                {fragrances.map((f) => (
                  <li key={f.slug}>
                    <a href={`#${f.slug}`} className="link-quiet inline-flex min-h-11 items-center">
                      {f.name}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#coleccion" className="link-quiet inline-flex min-h-11 items-center">
                    {coffret.name}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-gold">La casa</h3>
              <ul className="mt-3">
                <li>
                  <a href="#descubre" className="link-quiet inline-flex min-h-11 items-center">
                    Cómo los hacemos
                  </a>
                </li>
                <li>
                  <a href="#de-cerca" className="link-quiet inline-flex min-h-11 items-center">
                    El frasco en 3D
                  </a>
                </li>
                <li>
                  <a href="#comparar" className="link-quiet inline-flex min-h-11 items-center">
                    Comparar
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-gold">Atelier</h3>
              <address className="mt-4 space-y-2 not-italic text-muted">
                <p>Grasse, Francia</p>
                <p>De martes a sábado, de 10:00 a 18:00</p>
                <p>
                  <a href="#cita" className="link-quiet inline-flex min-h-11 items-center text-ink">
                    Pedir cita en el atelier
                  </a>
                </p>
              </address>
            </div>
          </nav>
        </div>
        <div className="wrap flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:justify-between">
          <p>Vauclère es una marca ficticia creada como demostración. No vende productos reales.</p>
          <p>Precios con IVA incluido. © 2026 Vauclère</p>
        </div>
      </footer>
      <Enhancements />
    </>
  );
}
