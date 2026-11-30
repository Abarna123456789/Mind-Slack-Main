"use client";

import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";
import { register } from "@/lib/auth";

const DEPARTMENTS = ["Management", "HR", "Design", "Development", "Content", "Marketing"];
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const userRe = /^[a-z0-9_.]{3,20}$/i;

export default function RegisterPage() {
  const [f, setF] = useState({ name: "", username: "", email: "", department: "Management", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Enter your full name.";
    if (!userRe.test(f.username)) er.username = "3–20 letters, numbers, dot or underscore.";
    if (!emailRe.test(f.email)) er.email = "Enter a valid email address.";
    if (f.password.length < 8) er.password = "Password must be at least 8 characters.";
    if (f.password !== f.confirm) er.confirm = "Passwords do not match.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const res = register(f);
    if (!res.ok) return setErrors({ form: res.error });
    setDone(true);
  };

  if (done)
    return (
      <AuthShell title="Request sent" subtitle="Your admin registration is waiting for approval.">
        <div className="card animate-scale-in p-6 text-center">
          <CheckCircle2 size={48} className="mx-auto text-brand-primary" />
          <p className="mt-4 text-sm text-brand-muted">You will be able to log in once an existing administrator approves your account.</p>
          <Link href="/login" className="btn-primary mt-6 w-full">Back to login</Link>
        </div>
      </AuthShell>
    );

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

  return (
    <AuthShell title="Create admin account" subtitle="Register as an administrator. An existing admin will approve your access. Employee accounts are created from the admin panel.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name">
          <input className="input" placeholder="Your full name" value={f.name} onChange={set("name")} />
          <Err k="name" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Username">
            <input className="input" placeholder="e.g. karthik" value={f.username} onChange={set("username")} />
            <Err k="username" />
          </Field>
          <Field label="Department">
            <select className="input" value={f.department} onChange={set("department")}>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Work email">
          <input className="input" type="email" placeholder="you@mindcarve.com" value={f.email} onChange={set("email")} />
          <Err k="email" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password">
            <div className="relative">
              <input className="input !pr-10" type={show ? "text" : "password"} value={f.password} onChange={set("password")} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary" aria-label="Toggle password visibility">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Err k="password" />
          </Field>
          <Field label="Confirm password">
            <input className="input" type={show ? "text" : "password"} value={f.confirm} onChange={set("confirm")} />
            <Err k="confirm" />
          </Field>
        </div>
        {errors.form && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</div>}
        <button className="btn-primary w-full !py-3">Request admin access</button>
      </form>
      <p className="mt-6 text-center text-sm text-brand-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-primary underline decoration-brand-primary/50 decoration-2 underline-offset-4">Log in</Link>
      </p>
    </AuthShell>
  );
}
