"use client";

import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, Field } from "@/components/ui";
import { useCurrentUser } from "@/lib/auth";

export default function MyProfile() {
  const me = useCurrentUser();
  const [f, setF] = useState({ name: "", username: "", email: "", department: "", designation: "", bio: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (me) setF({ name: me.name, username: me.username, email: me.email, department: me.department, designation: me.designation, bio: "" });
  }, [me]);

  if (!me) return null;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card h-fit p-6 text-center">
        <div className="relative mx-auto w-fit"><Avatar name={f.name || me.name} size={96} presence="online" /><button className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-brand-primary text-white hover:bg-brand-deep" aria-label="Change photo"><Camera size={15} /></button></div>
        <h2 className="mt-4 text-xl font-bold text-brand-text">{f.name}</h2>
        <p className="text-sm text-brand-muted">@{f.username}</p>
        <p className="mt-2 text-sm text-brand-text">{f.designation} · {f.department}</p>
      </div>
      <form className="card space-y-4 p-6 lg:col-span-2" onSubmit={(e) => { e.preventDefault(); setSaved(true); setTimeout(() => setSaved(false), 1800); }}>
        <h3 className="font-bold text-brand-text">Personal information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Username"><input className="input" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
          <Field label="Email"><input className="input bg-brand-bg text-brand-muted" value={f.email} readOnly /></Field>
          <Field label="Department"><input className="input bg-brand-bg text-brand-muted" value={f.department} readOnly /></Field>
        </div>
        <Field label="Bio"><textarea className="input min-h-24" placeholder="Tell your team about yourself" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
        <button className="btn-primary">{saved ? "Saved ✓" : "Save profile"}</button>
      </form>
    </div>
  );
}
