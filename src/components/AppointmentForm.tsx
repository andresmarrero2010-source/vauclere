"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { setBookingScent, useBookingScent } from "@/lib/booking";
import { coffret, fragrances } from "@/lib/fragrances";

type Field = "name" | "email" | "date";
type Errors = Partial<Record<Field, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function tomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  // Local date (toISOString would use UTC and be off by one late at night).
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const date = String(data.get("date") ?? "");
  if (!name) errors.name = "Escribe tu nombre.";
  if (!EMAIL_RE.test(email)) errors.email = "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (!date) errors.date = "Elige el día que prefieres.";
  else if (date < tomorrowISO()) errors.date = "Elige un día a partir de mañana.";
  return errors;
}

const fieldClass =
  "mt-2 block min-h-12 w-full border border-veta bg-craie px-4 py-3 text-base text-ardoise placeholder:text-liquen/70 aria-[invalid=true]:border-granate";

export function AppointmentForm() {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sentTo, setSentTo] = useState<string | null>(null);
  const scent = useBookingScent();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = validate(data);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Demo build: there is no booking backend yet. Connect it here (see README).
    setSentTo(String(data.get("email")).trim());
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  function reset() {
    setSentTo(null);
    setErrors({});
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[name=name]")?.focus());
  }

  if (sentTo) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="bg-craie p-6 outline-none sm:p-10">
        <h3 className="t-heading">Cita solicitada</h3>
        <p className="mt-4 max-w-[46ch] text-liquen">
          Te escribiremos a <strong className="font-medium text-ardoise break-all">{sentTo}</strong> en las
          próximas 48 horas para confirmar la hora.
        </p>
        <button type="button" onClick={reset} className="link-quiet mt-8 min-h-11 text-ardoise">
          Pedir otra cita
        </button>
      </div>
    );
  }

  const describedBy = (f: Field) => (errors[f] ? `${id}-${f}-error` : undefined);
  const errorText = (f: Field) =>
    errors[f] ? (
      <p id={`${id}-${f}-error`} className="mt-2 text-sm text-granate">
        {errors[f]}
      </p>
    ) : null;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="bg-craie p-6 sm:p-10" aria-label="Pedir cita">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-name`}>Nombre</label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            className={fieldClass}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy("name")}
          />
          {errorText("name")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-email`}>Correo</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            className={fieldClass}
            aria-invalid={!!errors.email}
            aria-describedby={describedBy("email")}
          />
          {errorText("email")}
        </div>
        <div>
          <label htmlFor={`${id}-scent`}>Perfume que quieres probar</label>
          <select
            id={`${id}-scent`}
            name="scent"
            value={scent}
            onChange={(e) => setBookingScent(e.target.value)}
            className={fieldClass}
          >
            <option value="todos">Los tres</option>
            {fragrances.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
            <option value={coffret.slug}>{coffret.name}</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-date`}>Día que prefieres</label>
          <input
            id={`${id}-date`}
            name="date"
            type="date"
            className={fieldClass}
            aria-invalid={!!errors.date}
            aria-describedby={describedBy("date")}
          />
          {errorText("date")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-notes`}>
            Algo que debamos saber <span className="text-liquen">(opcional)</span>
          </label>
          <textarea id={`${id}-notes`} name="notes" rows={3} className={`${fieldClass} resize-y`} />
        </div>
      </div>
      <button
        type="submit"
        className="facet facet-accent mt-8 inline-flex min-h-12 items-center px-8 text-base text-craie"
      >
        Pedir cita
      </button>
    </form>
  );
}
