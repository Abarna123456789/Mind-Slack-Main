// Base URL of the backend API. NEXT_PUBLIC_* values are baked in at build time,
// so a deployment built without the variable would otherwise call "undefined/login".
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.zetsap.in/api").replace(/\/$/, "");
