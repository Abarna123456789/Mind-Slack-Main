"use client";

import { MessageSquare, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Badge } from "@/components/ui";
import { DEMO_USERS } from "@/lib/data";

export default function MembersGrid({ dmHref, showAll = false }) {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("All");
  const depts = ["All", ...Array.from(new Set(DEMO_USERS.map((u) => u.department)))];
  const list = DEMO_USERS.filter((u) => (showAll ? true : u.approved))
    .filter((u) => dept === "All" || u.department === dept)
    .filter((u) => (u.name + u.username + u.designation).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input className="input !pl-10" placeholder="Search by name, username or role" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input !w-auto" value={dept} onChange={(e) => setDept(e.target.value)}>{depts.map((d) => <option key={d}>{d}</option>)}</select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {list.map((u) => (
          <div key={u.id} className="card p-5 text-center">
            <div className="flex justify-center"><Avatar name={u.name} size={64} presence={u.presence} /></div>
            <div className="mt-3 font-bold text-brand-text">{u.name}</div>
            <div className="text-xs text-brand-muted">@{u.username}</div>
            <div className="mt-1 text-sm text-brand-muted">{u.designation}</div>
            <div className="mt-3 flex justify-center gap-2">
              <Badge tone="grey">{u.department}</Badge>
              <Badge tone={u.role === "admin" ? "purple" : u.role === "manager" ? "lavender" : "grey"}>{u.role}</Badge>
            </div>
            <Link href={dmHref} className="btn-ghost mt-4 w-full"><MessageSquare size={15} /> Message</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
