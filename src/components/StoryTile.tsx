"use client";

import { useId, useRef, type ReactNode } from "react";
import { PlusIcon } from "./icons";

type Props = {
  topic: string;
  title: string;
  /** Visual: fills the area below the text, or the whole tile with `cover`. */
  visual: ReactNode;
  /** Full story shown in the dialog. */
  children: ReactNode;
  /** The visual is a photograph covering the whole tile, with the text over its top. */
  cover?: boolean;
  /** Black-and-gold tile (used for the typographic ones). */
  dark?: boolean;
};

/**
 * Tall tile in the "how it is made" gallery. The + button opens a native modal
 * dialog (focus trap, Escape and focus return come from the platform).
 */
export function StoryTile({ topic, title, visual, children, cover = false, dark = false }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <li className="w-[min(78vw,340px)] shrink-0 snap-start">
      <article
        className={`cut relative flex h-[520px] flex-col overflow-hidden sm:h-[580px] ${dark ? "theme-dark" : "bg-surface text-ink"}`}
      >
        {cover && (
          <>
            <div className="absolute inset-0">{visual}</div>
            {/* Keeps the title legible over the bright wall at the top of the photo */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-paper/90 via-paper/45 to-transparent"
            />
          </>
        )}
        <div className="relative z-10 p-7 pr-8">
          <p className="text-muted">{topic}</p>
          <h3 className="t-heading mt-2 max-w-[14ch]">{title}</h3>
        </div>
        {!cover && <div className="relative min-h-0 flex-1">{visual}</div>}
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className={`icon-btn absolute right-5 bottom-5 z-10 ${cover ? "bg-paper/85 backdrop-blur-sm" : ""}`}
          aria-label={`Más sobre ${topic.toLowerCase()}: ${title}`}
          aria-haspopup="dialog"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </article>

      <dialog
        ref={dialog}
        className="story-dialog cut"
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="max-h-[calc(100dvh-48px)] overflow-y-auto p-7 sm:p-12">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-muted">{topic}</p>
              <h2 id={titleId} className="t-title mt-2 max-w-[16ch]">
                {title}
              </h2>
            </div>
            <form method="dialog">
              <button type="submit" className="icon-btn shrink-0" aria-label="Cerrar">
                <PlusIcon className="h-4 w-4 rotate-45" />
              </button>
            </form>
          </div>
          <div className="mt-8 max-w-[60ch] space-y-5 text-[1.0625rem] leading-relaxed text-ink/90">
            {children}
          </div>
        </div>
      </dialog>
    </li>
  );
}
