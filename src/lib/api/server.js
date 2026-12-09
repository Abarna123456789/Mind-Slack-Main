import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function proxyAuthRequest(request, backendPath) {
  if (!API_URL) {
    return NextResponse.json(
      { message: "NEXT_PUBLIC_API_URL is not configured in .env.local." },
      { status: 500 }
    );
  }

  const headers = { Accept: "application/json" };
  const contentType = request.headers.get("content-type");
  const authorization = request.headers.get("authorization");
  if (contentType) headers["Content-Type"] = contentType;
  if (authorization) headers.Authorization = authorization;

  try {
    const response = await fetch(`${API_URL}/${backendPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: request.method === "GET" ? undefined : await request.text(),
      cache: "no-store",
    });

    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Could not connect to the authentication service." },
      { status: 502 }
    );
  }
}
