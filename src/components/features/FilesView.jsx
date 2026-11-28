"use client";

import { Download, FileText, Film, Image as ImageIcon, Link2, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { FILES, getUser } from "@/lib/data";

const icon = { file: FileText, image: ImageIcon, video: Film, link: Link2 };

export default function FilesView({ canManage }) {
  const [files, setFiles] = useState(FILES);
  const [tab, setTab] = useState("all");
  const shown = tab === "all" ? files : files.filter((f) => f.kind === tab);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-brand-border bg-white p-1">
          {["all", "file", "image", "video", "link"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition ${tab === t ? "bg-brand-primary text-white" : "text-brand-muted hover:bg-brand-lavender hover:text-brand-text"}`}>{t === "all" ? "All" : t + "s"}</button>
          ))}
        </div>
        <button className="btn-primary ml-auto" onClick={() => setFiles([{ id: `f${Date.now()}`, name: "new-upload.pdf", kind: "file", size: "310 KB", by: "u1", channel: "company-announcements", date: "Just now" }, ...files])}>
          <Upload size={16} /> Upload (demo)
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-brand-lavender text-xs uppercase text-brand-muted">
            <tr><th className="p-3">Name</th><th className="p-3">Shared by</th><th className="p-3">Channel</th><th className="p-3">Size</th><th className="p-3">Date</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {shown.map((f) => {
              const Icon = icon[f.kind];
              return (
                <tr key={f.id} className="border-t border-brand-border/60">
                  <td className="p-3"><span className="flex items-center gap-3 font-semibold text-brand-text"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-lavender text-brand-primary"><Icon size={16} /></span><span className="max-w-60 truncate">{f.name}</span></span></td>
                  <td className="p-3 text-brand-text">{getUser(f.by)?.name}</td>
                  <td className="p-3 text-brand-primary">#{f.channel}</td>
                  <td className="p-3 text-brand-muted">{f.size}</td>
                  <td className="p-3 text-brand-muted">{f.date}</td>
                  <td className="p-3"><div className="flex justify-end gap-1">
                    <button className="rounded-lg p-2 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary" aria-label="Download"><Download size={16} /></button>
                    {canManage && <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete" onClick={() => setFiles(files.filter((x) => x.id !== f.id))}><Trash2 size={16} /></button>}
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
