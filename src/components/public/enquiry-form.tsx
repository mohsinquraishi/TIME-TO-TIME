"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./enquiry-form.module.css";

type Category = "stencils" | "motor_covers" | "chimneys";
type Props = { initialCategory?: Category };

const categories: ReadonlyArray<{ value: Category; label: string }> = [
  { value: "stencils", label: "GI-sheet stencils" },
  { value: "motor_covers", label: "GI-sheet motor covers" },
  { value: "chimneys", label: "Custom GI-sheet chimneys" },
];

function createIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

export function EnquiryForm({ initialCategory }: Props) {
  const startedAt = useRef<number | null>(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const pending = useRef<{ payload: string; key: string } | null>(null);
  const [selected, setSelected] = useState<Category[]>(initialCategory ? [initialCategory] : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function toggleCategory(category: Category, checked: boolean) {
    setSelected((current) => checked
      ? [...current, category]
      : current.filter((value) => value !== category));
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    if (selected.length === 0) {
      setError("Choose at least one product category.");
      return;
    }

    const payload = {
      contactName: String(values.get("contactName") ?? ""),
      contactPhone: String(values.get("contactPhone") ?? ""),
      ...(values.get("contactEmail") ? { contactEmail: String(values.get("contactEmail")) } : {}),
      ...(values.get("contactLocation") ? { contactLocation: String(values.get("contactLocation")) } : {}),
      productCategories: selected,
      message: String(values.get("message") ?? ""),
      website: String(values.get("website") ?? ""),
      formStartedAt: startedAt.current ?? Date.now(),
    };
    const serialized = JSON.stringify(payload);

    setBusy(true);
    setError(null);
    setSuccess(false);
    try {
      if (!pending.current || pending.current.payload !== serialized) {
        pending.current = { payload: serialized, key: createIdempotencyKey() };
      }
      const response = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": pending.current.key,
        },
        body: serialized,
        cache: "no-store",
        credentials: "omit",
      });
      const body = await response.json() as {
        data?: { accepted?: boolean };
        error?: { message?: string };
      };
      if (!response.ok || body.data?.accepted !== true) {
        throw new Error(body.error?.message || "Your enquiry could not be sent. Please try again.");
      }
      form.reset();
      setSelected(initialCategory ? [initialCategory] : []);
      pending.current = null;
      startedAt.current = Date.now();
      setSuccess(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your enquiry could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} aria-busy={busy}>
      <p className={styles.requiredNote}>Fields marked required must be completed.</p>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span>Your name <span aria-hidden="true">*</span></span>
          <input name="contactName" type="text" autoComplete="name" maxLength={120} required />
        </label>
        <label className={styles.field}>
          <span>Phone number <span aria-hidden="true">*</span></span>
          <input name="contactPhone" type="tel" autoComplete="tel" maxLength={32} required />
        </label>
        <label className={styles.field}>
          <span>Email address <span className={styles.optional}>(optional)</span></span>
          <input name="contactEmail" type="email" autoComplete="email" maxLength={254} />
        </label>
        <label className={styles.field}>
          <span>City or area <span className={styles.optional}>(optional)</span></span>
          <input name="contactLocation" type="text" autoComplete="address-level2" maxLength={160} />
        </label>
      </div>

      <fieldset className={styles.fieldset} aria-describedby="product-categories-hint" aria-required="true">
        <legend>What would you like to enquire about? <span aria-hidden="true">*</span></legend>
        <p id="product-categories-hint" className={styles.hint}>Choose at least one product category.</p>
        <div className={styles.categoryList}>
          {categories.map((category) => (
            <label className={styles.category} key={category.value}>
              <input
                type="checkbox"
                name="productCategories"
                value={category.value}
                checked={selected.includes(category.value)}
                onChange={(event) => toggleCategory(category.value, event.target.checked)}
              />
              <span>{category.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor="enquiry-message">Tell us about your requirements <span aria-hidden="true">*</span></label>
        <textarea id="enquiry-message" name="message" rows={5} maxLength={3000} required aria-describedby="enquiry-message-hint" />
        <span id="enquiry-message-hint" className={styles.hint}>Include the size, quantity or other details you already know. You can discuss feasibility with the business.</span>
      </div>

      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {success ? <p className={styles.success} role="status" aria-live="polite">Thank you. Your enquiry has been received.</p> : null}
      <button className={styles.submit} type="submit" disabled={busy}>
        {busy ? "Sending enquiry…" : "Send enquiry"}
      </button>
      <p className={styles.privacyNote}>Your details are recorded as an enquiry for the Time To Time team to review and respond. Do not include payment details or sensitive identity information.</p>
    </form>
  );
}
