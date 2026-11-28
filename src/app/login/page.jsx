"use client";

import { Eye, EyeOff, Lock, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";
import { homeFor, login } from "@/lib/auth";

const DEMOS = [
  { label: "Admin", id: "admin@mindcarve.com", pw: "admin123" },
  { label: "Employee", id: "employee@mindcarve.com", pw: "employee123" },
];

export default function LoginPage() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!id.trim() || !pw) return setError("Please enter your email/username and password.");
    const res = login(id, pw);
    if (!res.ok) return setError(res.error);
    router.replace(homeFor(res.user.role));
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to MindCarve Connect with your company account.">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email or username">
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input className="input !pl-10" placeholder="you@mindcarve.com" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" />
          </div>
        </Field>
        <Field label="Password">
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              className="input !px-10"
              type={show ? "text" : "password"}
              placeholder="Enter your password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary" aria-label="Toggle password visibility">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-semibold text-brand-primary underline decoration-brand-primary/50 decoration-2 underline-offset-4">
            Forgot password?
          </Link>
        </div>
        <button className="btn-primary w-full !py-3">Log in</button>
      </form>

      <div className="mt-8 rounded-2xl border border-brand-border bg-brand-lavender p-4">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-muted">Demo accounts (click to fill)</div>
        <div className="grid grid-cols-2 gap-2">
          {DEMOS.map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => {
                setId(d.id);
                setPw(d.pw);
                setError("");
              }}
              className="rounded-xl border border-brand-border bg-white px-3 py-2 text-sm font-semibold text-brand-text transition hover:border-brand-primary hover:bg-brand-lavender/50"
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-brand-muted">
        New employee?{" "}
        <Link href="/register" className="font-semibold text-brand-primary underline decoration-brand-primary/50 decoration-2 underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
