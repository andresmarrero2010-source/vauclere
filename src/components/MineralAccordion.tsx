"use client";

import { useEffect, useId, useState } from "react";
import { fragrances } from "@/lib/fragrances";
import { setActiveFragrance } from "@/lib/scene-state";
import { BookLink } from "./BookLink";
import { ChevronIcon } from "./icons";
import { ViewerStage } from "./scene/ViewerStage";

const indexFromHash = () => fragrances.findIndex((f) => `#${f.slug}` === window.location.hash);

/**
 * One fragrance open at a time; the live 3D flacon beside it takes that fragrance's
 * colour. Links to #<slug> (from the collection cards) open the matching item.
 */
export function MineralAccordion() {
  const id = useId();
  const [open, setOpen] = useState(0);

  useEffect(() => {
    const sync = () => {
      const i = indexFromHash();
      if (i >= 0) {
        setOpen(i);
        setActiveFragrance(i);
      }
    };
    // Initial hash is handled by the first event loop turn to avoid a sync setState in the effect.
    const raf = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  function toggle(i: number) {
    setOpen(i);
    setActiveFragrance(i);
  }

  return (
    <div className="cut grid overflow-hidden bg-nieve lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="order-2 px-6 pt-2 pb-8 sm:px-10 lg:order-1 lg:py-12">
        {fragrances.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.slug} id={f.slug} className="scroll-mt-28 border-b border-veta/70 last:border-b-0">
              <h3>
                <button
                  type="button"
                  id={`${id}-${i}-button`}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${i}-panel`}
                  onClick={() => toggle(i)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="flex items-center gap-4">
                    <span aria-hidden="true" className="h-3 w-3 shrink-0" style={{ background: f.liquid }} />
                    <span className="t-heading">{f.name}</span>
                  </span>
                  <ChevronIcon
                    direction="down"
                    className={`h-4 w-4 shrink-0 text-liquen transition-transform duration-300 ${isOpen ? "-scale-y-100" : ""}`}
                  />
                </button>
              </h3>
              <div
                id={`${id}-${i}-panel`}
                role="region"
                aria-labelledby={`${id}-${i}-button`}
                className="accordion-panel"
                data-open={isOpen}
                inert={!isOpen}
              >
                <div>
                  <div className="pb-7 pl-7">
                    <p className="t-lede max-w-[34ch]">{f.line}</p>
                    <p className="mt-4 max-w-[46ch] text-liquen">{f.description}</p>
                    <dl className="mt-6 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 text-[0.9375rem]">
                      <dt className="text-liquen">Mineral</dt>
                      <dd>
                        {f.mineral}, {f.origin}
                      </dd>
                      <dt className="text-liquen">Salida</dt>
                      <dd>{f.notes.top}</dd>
                      <dt className="text-liquen">Corazón</dt>
                      <dd>{f.notes.heart}</dd>
                      <dt className="text-liquen">Fondo</dt>
                      <dd>{f.notes.base}</dd>
                    </dl>
                    <BookLink scent={f.slug} className="link-quiet mt-6 inline-flex min-h-11 items-center">
                      Probar {f.name} en el atelier
                    </BookLink>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="relative order-1 h-[min(110vw,520px)] lg:order-2 lg:h-auto lg:min-h-[640px]">
        <ViewerStage
          backdrop="#f5f6f3"
          label="Frasco de Vauclère en 3D. Arrástralo o usa las flechas izquierda y derecha para girarlo."
        />
        <p className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-sm text-liquen" aria-hidden="true">
          Arrastra para girar el frasco
        </p>
      </div>
    </div>
  );
}
