"use client";

import { useState } from "react";
import { Avatar, PageHeader } from "@/components/ui";
import { CHANNELS, DEMO_USERS } from "@/lib/data";

export default function ChannelAllocation() {
  const [alloc, setAlloc] = useState(Object.fromEntries(CHANNELS.map((c) => [c.id, c.members])));
  const [saved, setSaved] = useState(false);
  const people = DEMO_USERS.filter((u) => u.approved);

  const toggle = (cid, uid) =>
    setAlloc({ ...alloc, [cid]: alloc[cid].includes(uid) ? alloc[cid].filter((x) => x !== uid) : [...alloc[cid], uid] });

  const allFor = (uid, on) =>
    setAlloc(Object.fromEntries(CHANNELS.map((c) => [c.id, on ? Array.from(new Set([...alloc[c.id], uid])) : alloc[c.id].filter((x) => x !== uid)])));

  return (
    <div>
      <PageHeader title="Multiple Channel Allocation" subtitle="Assign employees to several channels in one go." action={<button className="btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1800); }}>{saved ? "Saved ✓" : "Save allocation"}</button>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-brand-lavender text-xs uppercase text-brand-muted">
            <tr>
              <th className="p-3">Employee</th>
              {CHANNELS.map((c) => <th key={c.id} className="p-3 text-center">#{c.name.replace("project-", "")}</th>)}
              <th className="p-3 text-center">Bulk</th>
            </tr>
          </thead>
          <tbody>
            {people.map((u) => (
              <tr key={u.id} className="border-t border-brand-border/60">
                <td className="p-3"><div className="flex items-center gap-3"><Avatar name={u.name} size={32} /><span className="font-semibold text-brand-text">{u.name}</span></div></td>
                {CHANNELS.map((c) => (
                  <td key={c.id} className="p-3 text-center">
                    <input type="checkbox" className="h-4 w-4 accent-brand-primary" checked={alloc[c.id].includes(u.id)} onChange={() => toggle(c.id, u.id)} aria-label={`${u.name} in ${c.name}`} />
                  </td>
                ))}
                <td className="p-3 text-center"><div className="flex justify-center gap-1">
                  <button className="rounded-lg bg-brand-primary px-2 py-1 text-xs font-semibold text-white hover:bg-brand-deep" onClick={() => allFor(u.id, true)}>All</button>
                  <button className="rounded-lg bg-brand-lavender px-2 py-1 text-xs font-semibold text-brand-deep hover:bg-brand-border/60" onClick={() => allFor(u.id, false)}>None</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
