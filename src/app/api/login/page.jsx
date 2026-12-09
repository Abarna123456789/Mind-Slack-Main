"use client";

import { Briefcase, Eye, EyeOff, Info, Lock, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/ui";
import { homeFor, loginWithApiUser } from "@/lib/auth";

const TABS = [
  { key: "admin", label: "Admin", icon: ShieldCheck, demo: { id: "admin@mindcarve.com", pw: "admin123" } },
  { key: "employee", label: "Employee", icon: Briefcase, demo: { id: "employee@mindcarve.com", pw: "employee123" } },
];

async function readResponseData(response) {
  const responseText = await response.text();
  if (!responseText) return {};

  try {
    return JSON.parse(responseText);
  } catch {
    const isHtml =
      response.headers.get("content-type")?.includes("text/html") ||
      responseText.trimStart().toLowerCase().startsWith("<!doctype html");
    return {
      message: isHtml
        ? `The authentication service returned a web page (${response.status}). Check the API route configuration.`
        : responseText,
    };
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState("admin");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const current = TABS.find((t) => t.key === tab);
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  const submit = async (e) => {
    e.preventDefault();
    if (!id.trim() || !pw) return setError("Please enter your email/username and password.");
    setError("");

    try {
      const csrfResponse = await fetch(`${API_BASE_URL}/auth/csrf-cookie`, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "same-origin",
        cache: "no-store",
      });
      const csrfData = await readResponseData(csrfResponse);
      if (!csrfResponse.ok) {
        setError(csrfData.message || `Could not initialize secure login (${csrfResponse.status}).`);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          login_id: id.trim(),
          password: pw,
          role: tab,
        }),
      });
      const data = await readResponseData(response);

      if (!response.ok) {
        const validationError = data.errors && Object.values(data.errors).flat()[0];
        setError(data.message || validationError || `Login failed (${response.status}).`);
        return;
      }

      if (!data.access_token || !data.user) {
        setError("The login service returned an incomplete response.");
        return;
      }

      const result = loginWithApiUser(data.user, data.access_token);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.replace(homeFor(result.user.role));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not connect to the login service.");
    }
  };

  const switchTab = (key) => {
    setTab(key);
    setError("");
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to MindCarve Connect with your company account.">
      {/* Admin / Employee tabs — employees use credentials issued by their administrator. */}
      <div role="tablist" className="relative mb-6 grid grid-cols-2 rounded-2xl border border-brand-border bg-white/60 p-1 text-sm font-semibold">
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent shadow-glow transition-transform duration-300 ease-out"
          style={{ transform: tab === "employee" ? "translateX(100%)" : "translateX(0)" }}
        />
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => switchTab(t.key)}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-xl py-2.5 transition-colors duration-300 ${
                tab === t.key ? "text-white" : "text-brand-muted hover:text-brand-text"
              }`}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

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
        {error && <div className="animate-fade-up rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="flex justify-end">
          <Link href="/api/forgot-password" className="text-sm font-semibold text-brand-primary underline decoration-brand-primary/40 decoration-2 underline-offset-4 transition hover:decoration-brand-primary">
            Forgot password?
          </Link>
        </div>
        <button className="btn-primary w-full !py-3">Log in as {current.label}</button>
      </form>

      {/* key forces the fade animation to replay when switching tabs */}
      <div key={tab} className="mt-6 animate-fade-up text-center text-sm text-brand-muted">
        {tab === "admin" ? (
          <p>
            New admin?{" "}
            <Link href="/api/register" className="font-semibold text-brand-primary underline decoration-brand-primary/40 decoration-2 underline-offset-4 transition hover:decoration-brand-primary">
              Create an admin account
            </Link>
          </p>
        ) : (
          <p className="flex items-start justify-center gap-2 rounded-xl bg-white/60 px-3 py-2.5 text-left text-xs">
            <Info size={14} className="mt-0.5 shrink-0 text-brand-primary" />
            Employee accounts are created by your administrator. Contact your admin if you need access.
          </p>
        )}
      </div>
    </AuthShell>
  );
}
