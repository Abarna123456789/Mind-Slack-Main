import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/ui";

const points = [
  "Replace WhatsApp with one secure company workspace",
  "Channels, direct messages and group chats",
  "Tasks, critical alerts and deadline reminders",
  "Brainstorm space for every team idea",
];

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-brand-primary p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo dark size={44} />
        <div>
          <h2 className="text-5xl font-bold leading-tight tracking-tight">
            One workspace.
            <br />
            <span className="text-brand-lavender">Every conversation.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-white/90">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-lavender" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-brand-lavender/80">© {new Date().getFullYear()} MindCarve Communication</p>
      </div>
      <div className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-text">{title}</h1>
          <div className="mt-2 h-1 w-10 rounded-full bg-brand-primary" />
          <p className="mb-8 mt-3 text-sm text-brand-muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
