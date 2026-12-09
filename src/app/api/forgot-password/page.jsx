"use client";

import { ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";
import { requestPasswordReset } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    const result = requestPasswordReset(email);
    if (!result.ok) return setError(result.error);
    setError("");
    setAdminEmail(result.admin.email);
    setSent(true);
  };

  return (
    <AuthShell title="Request a password change" subtitle="Your administrator must approve employee password changes.">
      {sent ? (
        <div className="card p-6 text-center">
          <MailCheck size={48} className="mx-auto text-brand-primary" />
          <p className="mt-4 text-sm text-brand-muted">Your request is ready for <b>{adminEmail}</b>. In this frontend demo, open your email app to send it; the request is also visible in the admin's employee management screen on this browser.</p>
          <a
            className="btn-primary mt-5 w-full"
            href={`mailto:${adminEmail}?subject=${encodeURIComponent("Employee password change request")}&body=${encodeURIComponent(`Please review the password change request for ${email}.`)}`}
          >
            Email my administrator
          </a>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Work email">
            <input className="input" type="email" placeholder="you@mindcarve.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full !py-3">Request approval</button>
        </form>
      )}
      <Link href="/api/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
        <ArrowLeft size={16} /> Back to login
      </Link>
    </AuthShell>
  );
}
