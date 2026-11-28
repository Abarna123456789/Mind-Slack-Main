"use client";

import { Briefcase, Building2, Megaphone, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Badge, Field, Modal, PageHeader } from "@/components/ui";
import { CHANNELS } from "@/lib/data";

const typeIcon = { announcement: Megaphone, department: Building2, project: Briefcase };

export default function ChannelManagement() {
  const [channels, setChannels] = useState(CHANNELS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", type: "department", writeAccess: "everyone" });

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setChannels([...channels, { id: `c${Date.now()}`, name: form.name.toLowerCase().replace(/\s+/g, "-"), description: form.description, type: form.type, members: ["u1"], unread: 0 }]);
    setOpen(false);
    setForm({ ...form, name: "", description: "" });
  };

  return (
    <div>
      <PageHeader title="Channel Management" subtitle="Create department, project and announcement channels." action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New channel</button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {channels.map((c) => {
          const Icon = typeIcon[c.type];
          return (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-lavender text-brand-primary"><Icon size={20} /></span>
                <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete channel" onClick={() => setChannels(channels.filter((x) => x.id !== c.id))}><Trash2 size={16} /></button>
              </div>
              <h3 className="mt-4 font-bold text-brand-text">#{c.name}</h3>
              <p className="mt-1 text-sm text-brand-muted">{c.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <Badge tone={c.type === "announcement" ? "lavender" : "grey"}>{c.type}</Badge>
                <span className="flex items-center gap-1.5 text-sm text-brand-muted"><Users size={15} /> {c.members.length} members</span>
              </div>
            </div>
          );
        })}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Create channel">
        <form onSubmit={add} className="space-y-4">
          <Field label="Channel name"><input className="input" placeholder="e.g. sales-team" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><textarea className="input min-h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type"><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="department">Department</option><option value="project">Project</option><option value="announcement">Announcement</option></select></Field>
            <Field label="Who can post"><select className="input" value={form.writeAccess} onChange={(e) => setForm({ ...form, writeAccess: e.target.value })}><option value="everyone">Everyone</option><option value="admins">Admins only</option></select></Field>
          </div>
          <button className="btn-primary w-full">Create channel</button>
        </form>
      </Modal>
    </div>
  );
}
