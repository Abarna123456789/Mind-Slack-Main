"use client";

import { useState } from "react";
import { PageHeader, Toggle } from "@/components/ui";
import { PERMISSIONS, ROLE_PERMISSIONS } from "@/lib/data";

export default function RolesPermissions() {
  const [matrix, setMatrix] = useState(ROLE_PERMISSIONS);
  const [saved, setSaved] = useState(false);
  const roles = Object.keys(matrix);

  return (
    <div>
      <PageHeader title="Role & Permission Management" subtitle="Decide what each role can see and do." action={<button className="btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1800); }}>{saved ? "Saved ✓" : "Save changes"}</button>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-brand-primary text-white">
            <tr><th className="p-4">Permission</th>{roles.map((r) => <th key={r} className="p-4 text-center">{r}</th>)}</tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((p, i) => (
              <tr key={p} className="border-t border-brand-border/60">
                <td className="p-4 font-medium text-brand-text">{p}</td>
                {roles.map((r) => (
                  <td key={r} className="p-4"><div className="flex justify-center">
                    <Toggle checked={matrix[r][i]} onChange={(v) => r !== "Admin" && setMatrix({ ...matrix, [r]: matrix[r].map((x, j) => (j === i ? v : x)) })} />
                  </div></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-brand-muted">Admin permissions are locked and cannot be reduced.</p>
    </div>
  );
}
