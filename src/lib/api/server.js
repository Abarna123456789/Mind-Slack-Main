import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getCookieValue(cookieHeader, name) {
  const cookie = cookieHeader
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${name}=`));

  return cookie ? cookie.slice(name.length + 1) : null;
}

function getSetCookieHeaders(headers) {
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const combinedHeader = headers.get("set-cookie");
  return combinedHeader ? combinedHeader.split(/,(?=\s*[^;,\s]+=)/g) : [];
}

export async function proxyAuthRequest(request, backendPath) {
  if (!API_URL) {
    return NextResponse.json(
      { message: "NEXT_PUBLIC_API_URL is not configured in .env.local." },
      { status: 500 }
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  for (const name of ["content-type", "authorization", "cookie", "origin", "referer", "x-requested-with"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const xsrfHeader = request.headers.get("x-xsrf-token");
  const xsrfCookie = getCookieValue(request.headers.get("cookie"), "XSRF-TOKEN");
  if (xsrfHeader) {
    headers.set("X-XSRF-TOKEN", xsrfHeader);
  } else if (xsrfCookie) {
    try {
      headers.set("X-XSRF-TOKEN", decodeURIComponent(xsrfCookie));
    } catch {
      return NextResponse.json(
        { message: "The XSRF token cookie is malformed. Refresh the page and try again." },
        { status: 400 }
      );
    }
  }

  let targetUrl;
  try {
    const baseUrl = new URL(API_URL.endsWith("/") ? API_URL : `${API_URL}/`);
    targetUrl = new URL(backendPath, baseUrl);
  } catch {
    return NextResponse.json(
      { message: "NEXT_PUBLIC_API_URL must be a valid absolute URL." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.text(),
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
      "Content-Type": response.headers.get("content-type") || "application/json",
    });
    const location = response.headers.get("location");
    if (location) responseHeaders.set("Location", location);

    for (const cookie of getSetCookieHeaders(response.headers)) {
      responseHeaders.append("Set-Cookie", cookie.replace(/;\s*domain=[^;]*/i, ""));
    }

    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Authentication proxy request failed:", error);
    return NextResponse.json(
      { message: "Could not connect to the authentication service." },
      { status: 502 }
    );
  }
}
