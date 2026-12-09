"use client";

import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const userRe = /^[a-z0-9_.]{3,20}$/i;

export default function RegisterPage() {
  const [f, setF] = useState({ name: "", username: "", email: "", workspace_name: "", phone: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Enter your full name.";
    if (!userRe.test(f.username)) er.username = "3–20 letters, numbers, dot or underscore.";
    if (!emailRe.test(f.email)) er.email = "Enter a valid email address.";
    if (f.workspace_name.trim().length < 2) er.workspace_name = "Enter the name of your workspace.";
    if (f.password.length < 8) er.password = "Password must be at least 8 characters.";
    const phoneDigits = f.phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) er.phone = "Enter a valid phone number.";
    if (f.password !== f.confirm) er.confirm = "Passwords do not match.";
    setErrors(er);
    if (Object.keys(er).length) return;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: f.name,
          username: f.username,
          email: f.email,
          workspace_name: f.workspace_name,
          phone: f.phone,
          password: f.password,
          password_confirmation: f.confirm,
        }),
      });
      if (response.status === 204) {
        setDone(true);
        return;
      }

      const responseText = await response.text();
      let data = {};
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          const isHtml =
            response.headers.get("content-type")?.includes("text/html") ||
            responseText.trimStart().toLowerCase().startsWith("<!doctype html");
          data = {
            message: isHtml
              ? `The authentication service returned a web page (${response.status}). Check the API route configuration.`
              : responseText,
          };
        }
      }

      if (!response.ok) {
        const validationError = data.errors && Object.values(data.errors).flat()[0];
        setErrors({ form: data.message || validationError || `Registration failed (${response.status}).` });
        return;
      }

      setDone(true);
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : "Could not connect to the registration service.",
      });
    }
  };

  if (done)
    return (
      <AuthShell title="Company account created" subtitle="Your company workspace is ready.">
        <div className="card animate-scale-in p-6 text-center">
          <CheckCircle2 size={48} className="mx-auto text-brand-primary" />
          <p className="mt-4 text-sm text-brand-muted">You are the administrator for {f.workspace_name}. Sign in to add employees to your company.</p>
          <Link href="/api/login" className="btn-primary mt-6 w-full">Back to login</Link>
        </div>
      </AuthShell>
    );

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

  return (
    <AuthShell title="Create your company account" subtitle="Register as an administrator. Your account is ready immediately, and you can invite employees from your admin workspace.">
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
          <Field label="Name of Workspace">
            <input className="input" placeholder="Name of your workspace" value={f.workspace_name} onChange={set("workspace_name")} />
            <Err k="workspace_name" />
          </Field>
        </div>
        <Field label="Work email">
          <input className="input" type="email" placeholder="you@mindcarve.com" value={f.email} onChange={set("email")} />
          <Err k="email" />
        </Field>
        <Field label="Phone Number">
          <input className="input" type="tel" placeholder="e.g. +1 (555) 123-4567" value={f.phone} onChange={set("phone")} />
          <Err k="phone" />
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
        <button className="btn-primary w-full !py-3">Create account</button>
      </form>
      <p className="mt-6 text-center text-sm text-brand-muted">
        Already have an account?{" "}
        <Link href="/api/login" className="font-semibold text-brand-primary underline decoration-brand-primary/50 decoration-2 underline-offset-4">Log in</Link>
      </p>
    </AuthShell>
  );
}