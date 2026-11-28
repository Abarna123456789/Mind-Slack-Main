"use client";

import { ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    setError("");
    setSent(true);
  };

  return (
    <AuthShell title="Forgot password" subtitle="Enter your work email and we will send a reset link.">
      {sent ? (
        <div className="card p-6 text-center">
          <MailCheck size={48} className="mx-auto text-brand-primary" />
          <p className="mt-4 text-sm text-brand-muted">If an account exists for <b>{email}</b>, a reset link has been sent. (Demo only)</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Work email">
            <input className="input" type="email" placeholder="you@mindcarve.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full !py-3">Send reset link</button>
        </form>
      )}
      <Link href="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
        <ArrowLeft size={16} /> Back to login
      </Link>
    </AuthShell>
  );
}
