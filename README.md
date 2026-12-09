# MindCarve Connect (Frontend)

Internal communication and team collaboration platform for MindCarve Communication.
Next.js 14 + React (JSX) + TypeScript + Tailwind CSS + Lucide Icons. Font: Outfit. Theme: White, Black, Yellow.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@mindcarve.com | admin123 |
| Manager | manager@mindcarve.com | manager123 |
| Employee | employee@mindcarve.com | employee123 |

New registrations (`/register`) are saved in the browser and stay "pending" until approved by Admin at `/admin/employees`.
Note: demo accounts such as Vignesh S are already pending approval.

## Notes

- This folder is **frontend only** (no backend or API layer is included; backend will be built separately in **Laravel**).
- Flow starts at `/login` and opens `/admin/dashboard` (for Admin / Manager) or `/employee/dashboard` (for Employee) using demo UI data from `src/lib/data.ts`.
- Full role and module guide: `docs/MINDCARVE_CONNECT_GUIDE.md`.
- Admin area: `src/app/admin`, `src/components/admin`. Employee area: `src/app/employee`, `src/components/employee`.
- Shared, permission-driven features: `src/components/features`.
