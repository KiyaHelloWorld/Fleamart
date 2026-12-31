"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { CITIES, SLOT_LABELS, TYPE_LABELS } from "@/lib/events/options";
import type { Field, FormErrors, FormValues } from "@/lib/events/form";
import { SubmitButton } from "./submit-button";

export type EventFormState = {
  values: FormValues;
  errors?: FormErrors;
  message?: string;
  done?: boolean;
};

type Props = {
  action: (prev: EventFormState, formData: FormData) => Promise<EventFormState>;
  initial?: FormValues;
  submitLabel: string;
};

export function EventForm({ action, initial = {}, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, { values: initial });
  const form = useRef<HTMLFormElement>(null);
  const uid = useId(); // visited pages stay in the background, so ids must differ

  // After a failed send, jump to the first field that needs fixing
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state.done) return <p role="status" className="ok"><strong>{state.message}</strong></p>;

  const props = (name: Field) => ({
    id: `${uid}-${name}`,
    name,
    defaultValue: state.values[name] ?? "",
    "aria-invalid": state.errors?.[name] ? true : undefined,
    "aria-describedby": state.errors?.[name] ? `${uid}-${name}-error` : undefined,
  });
  // React clears selects after a send, so redraw them with the chosen value
  const select = (name: Field) => ({ ...props(name), key: `${name}-${state.values[name]}` });

  const field = (name: Field, label: string, input: React.ReactNode, full = false) => (
    <div className={full ? "field full" : "field"}>
      <label htmlFor={`${uid}-${name}`}>{label}</label>
      {input}
      {state.errors?.[name] && <p id={`${uid}-${name}-error`} className="error small">{state.errors[name]}</p>}
    </div>
  );

  const { key: typeKey, ...typeProps } = select("type");
  const { key: cityKey, ...cityProps } = select("city");
  const { key: slotKey, ...slotProps } = select("slotStatus");

  return (
    <form ref={form} action={formAction} className="form-grid" noValidate>
      {field("name", "Event name", <input {...props("name")} required />, true)}
      {field("organizer", "Organizer", <input {...props("organizer")} required autoComplete="organization" />)}
      {field("type", "Type", (
        <select key={typeKey} {...typeProps} required>
          <option value="">Choose one</option>
          {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ))}
      {field("city", "City", (
        <select key={cityKey} {...cityProps} required>
          <option value="">Choose one</option>
          {CITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      ))}
      {field("venue", "Venue", <input {...props("venue")} required />)}
      {field("startAt", "Starts", <input {...props("startAt")} type="datetime-local" required />)}
      {field("endAt", "Ends", <input {...props("endAt")} type="datetime-local" required />)}
      {field("dailyHours", "Daily hours (optional)", <input {...props("dailyHours")} placeholder="10 AM to 9 PM each day" />, true)}
      {field("feeMin", "Lowest booth fee in ₱ (optional)", <input {...props("feeMin")} inputMode="numeric" />)}
      {field("feeMax", "Highest booth fee in ₱ (optional)", <input {...props("feeMax")} inputMode="numeric" />)}
      {field("applyDeadline", "Apply by (optional)", <input {...props("applyDeadline")} type="date" />)}
      {field("slotStatus", "Booth slots", (
        <select key={slotKey} {...slotProps}>
          {Object.entries(SLOT_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ))}
      {field("requirements", "What sellers need, one per line (optional)", <textarea {...props("requirements")} placeholder={"DTI permit\nOwn table"} />, true)}
      {field("applyUrl", "Application form link (optional)", <input {...props("applyUrl")} type="url" placeholder="https://forms.gle/…" />, true)}
      {field("socialUrl", "Facebook or Instagram link (optional)", <input {...props("socialUrl")} type="url" placeholder="https://facebook.com/…" />, true)}
      {field("contactEmail", "Contact email (never shown publicly)", <input {...props("contactEmail")} type="email" required autoComplete="email" />, true)}

      {/* Hidden from people. Bots fill it in, which gives them away. */}
      <div className="trap" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="full stack">
        {state.message && <p role="alert" className="error">{state.message}</p>}
        <SubmitButton primary>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
