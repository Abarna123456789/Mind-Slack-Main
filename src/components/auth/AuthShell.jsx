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
    <div className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      {/* Floating color accents */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-brand-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-[28rem] w-[28rem] animate-float rounded-full bg-sky-300/30 blur-3xl [animation-delay:-6s]" />
        <div className="absolute right-1/3 top-1/3 h-72 w-72 animate-float rounded-full bg-blue-300/25 blur-3xl [animation-delay:-12s]" />
      </div>

      <div className="relative hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="animate-fade-up">
          <Logo size={44} />
        </div>
        <div className="animate-fade-up [animation-delay:80ms]">
          <h2 className="text-5xl font-bold leading-tight tracking-tight text-brand-text">
            One workspace.
            <br />
            <span className="bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent">Every conversation.</span>
          </h2>
          <ul className="mt-8 space-y-3">
            {points.map((p, i) => (
              <li
                key={p}
                className="glass flex w-fit animate-fade-up items-start gap-3 rounded-2xl px-4 py-2.5 text-brand-deep shadow-card"
                style={{ animationDelay: `${160 + i * 70}ms` }}
              >
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-primary" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-brand-muted">© {new Date().getFullYear()} MindCarve Communication</p>
      </div>

      <div className="relative flex items-center justify-center p-4 sm:p-12">
        <div className="glass-strong w-full max-w-md animate-scale-in rounded-3xl p-6 shadow-pop sm:p-8">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-text">{title}</h1>
          <div className="mt-2 h-1 w-10 rounded-full bg-gradient-to-r from-brand-primary to-brand-accent" />
          <p className="mb-6 mt-3 text-sm text-brand-muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
