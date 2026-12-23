"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Notice, TextField } from "@/components/ui/primitives";
import { submitAdminMutation, useIdempotencyKey } from "./admin-form-utils";
import styles from "./forms.module.css";

function FormFeedback({ error, success }: { error: string | null; success: string | null }) {
  if (error) return <Notice tone="error">{error}</Notice>;
  if (success) return <Notice tone="success">{success}</Notice>;
  return null;
}

export function CustomerCreateForm() {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [type, setType] = useState<"individual" | "business">("individual");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      customerType: type,
      displayName: String(values.get("displayName") ?? ""),
      ...(type === "business" ? { businessName: String(values.get("businessName") ?? "") } : {}),
      ...(values.get("primaryPhone") ? { primaryPhone: String(values.get("primaryPhone")) } : {}),
      ...(values.get("email") ? { email: String(values.get("email")) } : {}),
    };
    try {
      await submitAdminMutation("/api/admin/customers", "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setType("individual"); setSuccess("Customer created.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Customer could not be created.");
    } finally { setBusy(false); }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.grid}>
        <label className={styles.field}>Customer type
          <select name="customerType" value={type} onChange={(event) => setType(event.target.value as "individual" | "business")}>
            <option value="individual">Individual</option><option value="business">Business</option>
          </select>
        </label>
        <TextField id="customer-name" name="displayName" label="Display name" required maxLength={120} />
        {type === "business" ? <TextField id="business-name" name="businessName" label="Business name" required maxLength={120} /> : null}
        <TextField id="customer-phone" name="primaryPhone" label="Primary phone" hint="Include country code if known." maxLength={32} />
        <TextField id="customer-email" name="email" label="Email" type="email" maxLength={254} />
      </div>
      <FormFeedback error={error} success={success} />
      <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Create customer"}</Button>
    </form>
  );
}

export function EnquiryCreateForm() {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const categories = values.getAll("productCategories").map(String);
    const contactName = String(values.get("contactName") ?? "").trim();
    const contactPhone = String(values.get("contactPhone") ?? "").trim();
    if (categories.length === 0) { setError("Select at least one product category."); setBusy(false); return; }
    if (!contactName && !contactPhone) { setError("Add a contact name or phone number."); setBusy(false); return; }
    const payload = {
      source: String(values.get("source") ?? ""),
      productCategories: categories,
      initialRequirements: String(values.get("initialRequirements") ?? ""),
      ...(contactName ? { contactName } : {}),
      ...(contactPhone ? { contactPhone } : {}),
    };
    try {
      await submitAdminMutation("/api/admin/enquiries", "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Enquiry recorded.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Enquiry could not be recorded.");
    } finally { setBusy(false); }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.grid}>
        <label className={styles.field}>Source
          <select name="source" defaultValue="whatsapp">
            <option value="whatsapp">WhatsApp</option><option value="phone">Phone</option>
            <option value="walk_in">Walk-in</option><option value="website">Website (recorded by admin)</option><option value="other">Other</option>
          </select>
        </label>
        <TextField id="enquiry-contact-name" name="contactName" label="Contact name" maxLength={120} />
        <TextField id="enquiry-contact-phone" name="contactPhone" label="Contact phone" maxLength={32} />
      </div>
      <fieldset className={styles.fieldset}>
        <legend>Product category</legend>
        <label><input type="checkbox" name="productCategories" value="stencils" /> GI-sheet stencils</label>
        <label><input type="checkbox" name="productCategories" value="motor_covers" /> Motor covers</label>
        <label><input type="checkbox" name="productCategories" value="chimneys" /> Custom chimneys</label>
      </fieldset>
      <label className={styles.field}>Initial requirements
        <textarea name="initialRequirements" rows={4} maxLength={3000} required />
      </label>
      <FormFeedback error={error} success={success} />
      <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Record enquiry"}</Button>
    </form>
  );
}

export function ContactCreateForm({ customerId }: { customerId: string }) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget; const values = new FormData(form);
    const payload = {
      name: String(values.get("name") ?? ""), phone: String(values.get("phone") ?? ""),
      ...(values.get("email") ? { email: String(values.get("email")) } : {}),
      ...(values.get("roleOrRelationship") ? { roleOrRelationship: String(values.get("roleOrRelationship")) } : {}),
      isPrimary: values.get("isPrimary") === "on",
    };
    try {
      await submitAdminMutation(`/api/admin/customers/${encodeURIComponent(customerId)}/contacts`, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Contact added."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Contact could not be added."); }
    finally { setBusy(false); }
  }
  return <form className={styles.form} onSubmit={submit}>
    <div className={styles.grid}>
      <TextField id="contact-name" name="name" label="Contact name" required maxLength={120} />
      <TextField id="contact-phone" name="phone" label="Phone" required maxLength={32} />
      <TextField id="contact-email" name="email" label="Email" type="email" maxLength={254} />
      <TextField id="contact-role" name="roleOrRelationship" label="Role / relationship" maxLength={80} />
    </div>
    <label className={styles.checkbox}><input type="checkbox" name="isPrimary" /> Make primary contact</label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Add contact"}</Button>
  </form>;
}

export function LocationCreateForm({ customerId }: { customerId: string }) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget; const values = new FormData(form);
    const fields = ["addressLine1","addressLine2","area","city","state","postalCode","country","landmarkOrDirections","contactName","contactPhone","contactEmail"] as const;
    const optional = Object.fromEntries(fields.flatMap((key) => values.get(key) ? [[key, String(values.get(key))] as const] : []));
    if (!values.get("addressLine1") && !values.get("area") && !values.get("city")) {
      setError("Provide an address line, area or city."); setBusy(false); return;
    }
    const payload = {
      label: String(values.get("label") ?? ""), locationType: String(values.get("locationType") ?? "other"),
      ...optional, isDefault: values.get("isDefault") === "on",
    };
    try {
      await submitAdminMutation(`/api/admin/customers/${encodeURIComponent(customerId)}/locations`, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Location added."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Location could not be added."); }
    finally { setBusy(false); }
  }
  return <form className={styles.form} onSubmit={submit}>
    <div className={styles.grid}>
      <TextField id="location-label" name="label" label="Location label" required maxLength={80} />
      <label className={styles.field}>Location type
        <select name="locationType" defaultValue="site">
          <option value="home">Home</option><option value="shop">Shop</option><option value="factory">Factory</option><option value="site">Site</option><option value="other">Other</option>
        </select>
      </label>
      <TextField id="address-line-1" name="addressLine1" label="Address line 1" maxLength={160} />
      <TextField id="address-line-2" name="addressLine2" label="Address line 2" maxLength={160} />
      <TextField id="location-area" name="area" label="Area" maxLength={120} />
      <TextField id="location-city" name="city" label="City" maxLength={100} />
      <TextField id="location-state" name="state" label="State" maxLength={100} />
      <TextField id="location-postal" name="postalCode" label="PIN / postal code" maxLength={20} />
      <TextField id="location-country" name="country" label="Country" maxLength={80} />
      <TextField id="location-landmark" name="landmarkOrDirections" label="Landmark / directions" maxLength={300} />
      <TextField id="location-contact-name" name="contactName" label="Site contact person" maxLength={120} />
      <TextField id="location-contact-phone" name="contactPhone" label="Site contact phone" maxLength={32} />
      <TextField id="location-contact-email" name="contactEmail" label="Site contact email" type="email" maxLength={254} />
    </div>
    <label className={styles.checkbox}><input type="checkbox" name="isDefault" /> Make default location</label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Add location"}</Button>
  </form>;
}

type CommunicationFormProps = { enquiryId: string; customerId?: never } | { customerId: string; enquiryId?: never };

export function CommunicationCreateForm({ enquiryId, customerId }: CommunicationFormProps) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget; const values = new FormData(form);
    const payload = { channel: String(values.get("channel") ?? ""), summary: String(values.get("summary") ?? "") };
    try {
      const path = enquiryId
        ? `/api/admin/enquiries/${encodeURIComponent(enquiryId)}/communications`
        : `/api/admin/customers/${encodeURIComponent(customerId!)}/communications`;
      await submitAdminMutation(path, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Communication recorded."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Communication could not be recorded."); }
    finally { setBusy(false); }
  }
  return <form className={styles.form} onSubmit={submit}>
    <div className={styles.grid}>
      <label className={styles.field}>Channel
        <select name="channel" defaultValue="whatsapp">
          <option value="whatsapp">WhatsApp</option><option value="phone">Phone</option>
          <option value="walk_in">Walk-in</option><option value="website">Website</option><option value="other">Other</option>
        </select>
      </label>
    </div>
    <label className={styles.field}>Summary / notes<textarea name="summary" rows={3} maxLength={2000} required /></label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Record communication"}</Button>
  </form>;
}

function toBusinessIso(value: string): string {
  const parsed = new Date(`${value}:00+05:30`);
  if (!Number.isFinite(parsed.getTime())) throw new Error("Choose a valid follow-up date and time.");
  return parsed.toISOString();
}

export function FollowUpCreateForm({ enquiryId }: { enquiryId: string }) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget; const values = new FormData(form);
    try {
      const payload = {
        dueAt: toBusinessIso(String(values.get("dueAt") ?? "")),
        timeZone: "Asia/Kolkata" as const,
        ...(values.get("notes") ? { notes: String(values.get("notes")) } : {}),
      };
      await submitAdminMutation(`/api/admin/enquiries/${encodeURIComponent(enquiryId)}/follow-ups`, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Follow-up scheduled."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Follow-up could not be scheduled."); }
    finally { setBusy(false); }
  }
  return <form className={styles.form} onSubmit={submit}>
    <label className={styles.field}>Due date and time (India)
      <input type="datetime-local" name="dueAt" required />
    </label>
    <label className={styles.field}>Follow-up notes<textarea name="notes" rows={2} maxLength={1000} /></label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" disabled={busy}>{busy ? "Scheduling…" : "Schedule follow-up"}</Button>
  </form>;
}

export function FollowUpCompleteForm({ followUpId }: { followUpId: string }) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const values = new FormData(event.currentTarget);
    try {
      const payload = { ...(values.get("outcomeNotes") ? { outcomeNotes: String(values.get("outcomeNotes")) } : {}) };
      await submitAdminMutation(`/api/admin/follow-ups/${encodeURIComponent(followUpId)}/complete`, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      setSuccess("Follow-up completed."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Follow-up could not be completed."); }
    finally { setBusy(false); }
  }
  return <form className={styles.inlineForm} onSubmit={submit}>
    <label className={styles.field}>Outcome notes<input name="outcomeNotes" maxLength={1000} /></label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" size="sm" disabled={busy}>{busy ? "Saving…" : "Complete"}</Button>
  </form>;
}

export function FollowUpRescheduleForm({ followUpId }: { followUpId: string }) {
  const router = useRouter();
  const idempotency = useIdempotencyKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setSuccess(null);
    const form = event.currentTarget; const values = new FormData(form);
    try {
      const payload = {
        dueAt: toBusinessIso(String(values.get("dueAt") ?? "")),
        timeZone: "Asia/Kolkata" as const,
        ...(values.get("notes") ? { notes: String(values.get("notes")) } : {}),
      };
      await submitAdminMutation(`/api/admin/follow-ups/${encodeURIComponent(followUpId)}/reschedule`, "POST", payload, idempotency.forPayload(payload));
      idempotency.clear();
      form.reset(); setSuccess("Follow-up rescheduled. The previous record is retained."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Follow-up could not be rescheduled."); }
    finally { setBusy(false); }
  }
  return <form className={styles.inlineForm} onSubmit={submit}>
    <label className={styles.field}>New due date/time (India)<input type="datetime-local" name="dueAt" required /></label>
    <label className={styles.field}>Updated notes<input name="notes" maxLength={1000} /></label>
    <FormFeedback error={error} success={success} />
    <Button type="submit" size="sm" variant="secondary" disabled={busy}>{busy ? "Rescheduling…" : "Reschedule"}</Button>
  </form>;
}
