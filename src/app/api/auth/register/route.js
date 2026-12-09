import { proxyAuthRequest } from "@/lib/api/server";

export function POST(request) {
  return proxyAuthRequest(request, "register-admin");
}
