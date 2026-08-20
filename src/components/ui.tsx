"use client";

import { useId, useState } from "react";

/* ------------------------------------------------------------------ layout */

export function PageHeader({
  title,
  count,
  description,
  children,
}: {
  title: string;
  count?: number;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-[1.65rem] font-semibold tracking-tight text-stone-900">
            {title}
          </h1>
          {count !== undefined && (
            <span className="rounded-full bg-stone-200/80 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-stone-600">
              {count}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1 text-sm text-stone-500">{description}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] ${className}`}
    >
      {title && (
        <header className="border-b border-stone-100 px-5 py-3.5">
          <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.09em] text-stone-500">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-stone-500">{description}</p>
          )}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
      <p className="text-sm font-medium text-stone-700">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ button */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

const VARIANTS: Record<string, string> = {
  primary:
    "bg-stone-900 text-white hover:bg-stone-800 disabled:hover:bg-stone-900",
  secondary:
    "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50",
  ghost: "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
        size === "sm" ? "px-2.5 py-1.5 text-[0.8rem]" : "px-3.5 py-2 text-sm"
      } ${VARIANTS[variant]} ${className}`}
    />
  );
}

/* ------------------------------------------------------------------- badge */

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "gold" | "green" | "muted";
}) {
  const tones = {
    neutral: "bg-stone-100 text-stone-600",
    gold: "bg-amber-100 text-amber-800",
    green: "bg-emerald-100 text-emerald-700",
    muted: "bg-stone-100 text-stone-400",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ fields */

const INPUT =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-600/15 disabled:bg-stone-50";

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-[0.8rem] font-medium text-stone-700"
      >
        {label}
      </label>
      {hint && <p className="mt-0.5 text-xs text-stone-500">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({
  label,
  hint,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <input id={id} {...props} className={INPUT} />
    </Field>
  );
}

export function Textarea({
  label,
  hint,
  error,
  rows = 4,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <textarea id={id} rows={rows} {...props} className={`${INPUT} resize-y`} />
    </Field>
  );
}

export function Select({
  label,
  hint,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <select id={id} {...props} className={INPUT}>
        {children}
      </select>
    </Field>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-amber-600" : "bg-stone-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-[1.125rem]" : "left-0.5"
          }`}
        />
      </button>
      <span>
        <span className="block text-sm font-medium text-stone-800">{label}</span>
        {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------- list-of-strings ---
   For work[], sizes[] and other free-form tag arrays.                      */

export function StringList({
  label,
  hint,
  values,
  onChange,
  placeholder = "Add and press Enter",
}: {
  label: string;
  hint?: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const id = useId();

  function commit() {
    const v = draft.trim();
    if (!v || values.includes(v)) return setDraft("");
    onChange([...values, v]);
    setDraft("");
  }

  return (
    <Field label={label} hint={hint} htmlFor={id}>
      {values.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {values.map((v, i) => (
            <li
              key={`${v}-${i}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 py-1 pl-2.5 pr-1 text-sm text-stone-700"
            >
              {v}
              <button
                type="button"
                aria-label={`Remove ${v}`}
                onClick={() => onChange(values.filter((_, n) => n !== i))}
                className="grid h-5 w-5 place-items-center rounded text-stone-400 transition-colors hover:bg-stone-200 hover:text-stone-700"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        onBlur={commit}
        className={INPUT}
      />
    </Field>
  );
}

/* ---------------------------------------------------------------- save bar */

export function SaveBar({
  dirty,
  busy,
  error,
  notice,
  onSave,
  onCancel,
  children,
}: {
  dirty: boolean;
  busy: boolean;
  error?: string | null;
  notice?: string | null;
  onSave: () => void;
  onCancel?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-20 -mx-6 mt-8 border-t border-stone-200 bg-white/85 px-6 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={onSave} disabled={busy || !dirty}>
          {busy ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
        {children}
        <div className="ml-auto min-w-0">
          {error && (
            <p role="alert" className="truncate text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          {!error && notice && (
            <p className="truncate text-sm text-amber-700">{notice}</p>
          )}
        </div>
      </div>
    </div>
  );
}
