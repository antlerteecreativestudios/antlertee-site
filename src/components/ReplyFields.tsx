"use client";

import { useState, type ReactNode } from "react";
import { contactFieldError } from "@/components/techpack/logic";

export type ReplyField = "whatsapp" | "email" | "name" | "brand";

/** A numbered part of a form ("1. What do you want made?"), so a long form reads as two short steps. */
export function FormStep({ n, title, need, note, noteId, children }: { n: number; title: string; need?: boolean; note?: ReactNode; noteId?: string; children: ReactNode }) {
  return (
    <fieldset className="form-step" aria-describedby={note ? noteId : undefined}>
      <legend className="form-step-h">
        <span className="form-step-n" aria-hidden="true">
          {n}
        </span>
        {title}
        {need && <span className="need">Needed</span>}
      </legend>
      {note && (
        <p className="form-step-note" id={noteId}>
          {note}
        </p>
      )}
      {children}
    </fieldset>
  );
}

/**
 * "Where should we reply?": WhatsApp first (where most buyers answer), then email; one of the two is needed, the
 * name and brand are optional. Uncontrolled inputs (the parent reads them with FormData). Once a visitor leaves the
 * number or email field, its format is checked while they type, so mistakes show before pressing send.
 */
export function ReplyFields({ idPrefix, n, errors }: { idPrefix: string; n: number; errors: Partial<Record<ReplyField, string>> }) {
  const [live, setLive] = useState<Partial<Record<"email" | "whatsapp", string | undefined>>>({});
  const [touched, setTouched] = useState<{ email?: boolean; whatsapp?: boolean }>({});
  const ruleId = `${idPrefix}-contact-rule`;
  const errorFor = (k: ReplyField) => errors[k] ?? (k === "email" || k === "whatsapp" ? live[k] : undefined);

  const check = (k: "email" | "whatsapp", value: string, force = false) => {
    if (!force && !touched[k]) return;
    setLive((l) => ({ ...l, [k]: contactFieldError(k, value) }));
  };

  const field = (k: ReplyField, label: ReactNode, input: (common: Record<string, unknown>) => ReactNode, hint?: string) => {
    const err = errorFor(k);
    const id = `${idPrefix}-${k}`;
    const common = {
      id,
      name: k,
      className: "input",
      "aria-invalid": err ? true : undefined,
      "aria-describedby":
        [k === "email" || k === "whatsapp" ? ruleId : "", hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined,
    };
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {input(common)}
        {hint && (
          <p className="hint" id={`${id}-hint`}>
            {hint}
          </p>
        )}
        {err && (
          <p className="error" id={`${id}-err`}>
            <span aria-hidden="true">!</span> {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <FormStep
      n={n}
      title="Where should we reply?"
      need
      noteId={ruleId}
      note={
        <>
          A WhatsApp number <b>or</b> an email is enough. Most brands get their answer fastest on WhatsApp.
        </>
      }
    >
      <div className="form-grid">
        {field(
          "whatsapp",
          "WhatsApp number",
          (c) => (
            <input
              {...c}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+92 300 1234567"
              onBlur={(e) => {
                setTouched((t) => ({ ...t, whatsapp: true }));
                check("whatsapp", e.currentTarget.value, true);
              }}
              onChange={(e) => check("whatsapp", e.currentTarget.value)}
            />
          ),
          "With your country code, like +92, +44 or +1.",
        )}
        {field("email", "Email", (c) => (
          <input
            {...c}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@brand.com"
            onBlur={(e) => {
              setTouched((t) => ({ ...t, email: true }));
              check("email", e.currentTarget.value, true);
            }}
            onChange={(e) => check("email", e.currentTarget.value)}
          />
        ))}
        {field(
          "name",
          <>
            Your name <span className="opt">Optional</span>
          </>,
          (c) => <input {...c} type="text" autoComplete="name" />,
        )}
        {field(
          "brand",
          <>
            Brand name <span className="opt">Optional</span>
          </>,
          (c) => <input {...c} type="text" autoComplete="organization" />,
        )}
      </div>
    </FormStep>
  );
}
