"use client";

import { X } from "lucide-react";
import { initials } from "@/lib/data";

export function Logo({ dark = false, size = 36 }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`grid place-items-center rounded-xl font-bold ${
          dark ? "bg-white text-brand-primary" : "bg-brand-primary text-white"
        }`}
        style={{ width: size, height: size, fontSize: size * 0.5 }}
      >
        M
      </div>
      <div className="leading-tight">
        <div className={`text-base font-bold tracking-tight ${dark ? "text-white" : "text-brand-text"}`}>MindCarve</div>
        <div className={`text-[11px] font-medium uppercase tracking-[0.18em] ${dark ? "text-brand-lavender" : "text-brand-primary"}`}>
          Connect
        </div>
      </div>
    </div>
  );
}

export function Avatar({ name, size = 36, presence }) {
  const dot = presence === "online" ? "bg-emerald-500" : presence === "away" ? "bg-brand-primary" : "bg-brand-muted/50";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="grid h-full w-full place-items-center rounded-full border border-brand-border bg-brand-lavender font-semibold text-brand-primary"
        style={{ fontSize: size * 0.38 }}
      >
        {initials(name)}
      </div>
      {presence && <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${dot}`} />}
    </div>
  );
}

const tones = {
  lavender: "bg-brand-lavender text-brand-primary",
  purple: "bg-brand-primary text-white",
  grey: "border border-brand-border bg-brand-bg text-brand-muted",
  red: "border border-red-200 bg-red-50 text-red-700",
  green: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  blue: "border border-brand-border bg-brand-lavender text-brand-deep",
};

export function Badge({ children, tone = "grey" }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone] || tones.grey}`}>{children}</span>;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-brand-muted">{subtitle}</p>}
        <div className="mt-2 h-1 w-10 rounded-full bg-brand-primary" />
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-brand-muted">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-lavender text-brand-primary">
          <Icon size={18} />
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold text-brand-text">{value}</div>
      {hint && <div className="mt-1 text-xs text-brand-muted">{hint}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-brand-deep/35 p-4" onClick={onClose}>
      <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-brand-text">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-lavender hover:text-brand-text" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export function ProgressBar({ value }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-brand-lavender">
      <div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Empty({ text }) {
  return <div className="grid place-items-center rounded-2xl border border-dashed border-brand-border bg-white p-10 text-sm text-brand-muted">{text}</div>;
}

export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-brand-primary" : "bg-brand-border"}`}
      aria-pressed={checked}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
