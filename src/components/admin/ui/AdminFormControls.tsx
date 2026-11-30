"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

type FieldVariant = "dark" | "light";

type FieldBaseProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  variant?: FieldVariant;
  id?: string;
  className?: string;
  labelClassName?: string;
  controlClassName?: string;
};

const controlClasses: Record<FieldVariant, string> = {
  dark: "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#007aff] focus:ring-4 focus:ring-[#007aff]/10",
  light: "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#007aff] focus:ring-2 focus:ring-[#007aff]/10",
};

const labelClasses: Record<FieldVariant, string> = {
  dark: "mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500",
  light: "mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500",
};

export function AdminInput({
  label,
  value,
  onChange,
  hint,
  variant = "dark",
  id,
  className = "",
  labelClassName = "",
  controlClassName = "",
  ...inputProps
}: FieldBaseProps & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const generatedId = useId();
  const controlId = id || generatedId;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={controlId} className={`${labelClasses[variant]} ${labelClassName}`}>
        {label}
      </label>
      <input
        {...inputProps}
        id={controlId}
        value={value}
        className={`${controlClasses[variant]} ${controlClassName}`}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <p className="mt-2 text-[11px] leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}

export function AdminTextarea({
  label,
  value,
  onChange,
  hint,
  variant = "dark",
  id,
  className = "",
  labelClassName = "",
  controlClassName = "",
  rows = 4,
  ...textareaProps
}: FieldBaseProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const generatedId = useId();
  const controlId = id || generatedId;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={controlId} className={`${labelClasses[variant]} ${labelClassName}`}>
        {label}
      </label>
      <textarea
        {...textareaProps}
        id={controlId}
        value={value}
        rows={rows}
        className={`${controlClasses[variant]} resize-y leading-6 ${controlClassName}`}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <p className="mt-2 text-[11px] leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}

export function AdminSwitch({
  label,
  description = "Control visibility on the public website",
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <p className="mt-1 text-[11px] text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-[#007aff]" : "bg-slate-100"}`}
      >
        <span className={`absolute top-1 size-4 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.14)] ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-slate-900">{title}</h2>
          {description && <p className="mt-1.5 text-xs leading-5 text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function AdminNotice({
  children,
  tone = "info",
  className = "",
}: {
  children: ReactNode;
  tone?: "error" | "success" | "info";
  className?: string;
}) {
  const tones = {
    error: "border-red-500/20 bg-red-500/[0.07] text-red-700",
    success: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
    info: "border-slate-200 bg-slate-50 text-slate-700",
  };
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border p-4 text-sm ${tones[tone]} ${className}`}>{children}</div>;
}
