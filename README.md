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

- The login flow is integrated with the Laravel backend. Set `NEXT_PUBLIC_API_URL` to its API base URL (for example, `https://api.example.com/api`).
- Login uses same-origin Next.js routes to fetch Laravel's `/sanctum/csrf-cookie` and submit `/login`; the proxy forwards session/XSRF cookies and the frontend origin. Browser CORS is therefore not needed for this login flow.
- Configure Laravel Sanctum's `SANCTUM_STATEFUL_DOMAINS` to include each frontend host, including local development and the deployed Vercel domain. If the browser calls Laravel directly elsewhere, configure Laravel CORS for the exact frontend origins with credentials enabled.
- Flow starts at `/login` and opens `/admin/dashboard` (for Admin / Manager) or `/employee/dashboard` (for Employee).
- Full role and module guide: `docs/MINDCARVE_CONNECT_GUIDE.md`.
- Admin area: `src/app/admin`, `src/components/admin`. Employee area: `src/app/employee`, `src/components/employee`.
- Shared, permission-driven features: `src/components/features`.
