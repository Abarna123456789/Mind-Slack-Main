import { proxyAuthRequest } from "@/lib/api/server";

export function GET(request) {
  return proxyAuthRequest(request, "/sanctum/csrf-cookie");
}
