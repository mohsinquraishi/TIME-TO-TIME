import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import styles from "./primitives.module.css";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(" ");
  return <button {...props} className={classes} type={type} data-variant={variant} data-size={size} />;
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({
  id,
  label,
  hint,
  error,
  "aria-describedby": externalDescribedBy,
  "aria-invalid": externalInvalid,
  required = false,
  type = "text",
  className,
  ...inputProps
}: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [externalDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        <span>{label}</span>
        {" "}<span className={styles.requirement}>{required ? "Required" : "Optional"}</span>
      </label>
      <input
        {...inputProps}
        id={id}
        type={type}
        required={required}
        aria-invalid={error ? true : externalInvalid}
        aria-describedby={describedBy}
        className={[styles.input, error ? styles.invalid : "", className].filter(Boolean).join(" ")}
      />
      {hint ? <p className={styles.hint} id={hintId}>{hint}</p> : null}
      {error ? <p className={styles.error} id={errorId} aria-live="polite">{error}</p> : null}
    </div>
  );
}

export type CardProps = HTMLAttributes<HTMLDivElement> & { children: ReactNode };

export function Card({ className, children, ...props }: CardProps) {
  return <div {...props} className={[styles.card, className].filter(Boolean).join(" ")}>{children}</div>;
}

export type NoticeTone = "info" | "success" | "warning" | "error";
export type NoticeProps = Omit<HTMLAttributes<HTMLDivElement>, "role"> & {
  tone?: NoticeTone;
  children: ReactNode;
};

export function Notice({ tone = "info", className, children, ...props }: NoticeProps) {
  return (
    <div
      {...props}
      className={[styles.notice, styles[tone], className].filter(Boolean).join(" ")}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
    >
      {children}
    </div>
  );
}
