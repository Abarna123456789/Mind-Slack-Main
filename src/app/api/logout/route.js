import { NextResponse } from "next/server";

export async function POST(request) {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  const authorization = request.headers.get("authorization");

  if (!apiUrl) {
    return NextResponse.json(
      { message: "API_URL is not configured on the server." },
      { status: 500 }
    );
  }

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return NextResponse.json({ message: "A bearer token is required to log out." }, { status: 401 });
  }

  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/logout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: authorization,
      },
    });

    const text = await response.text();
    let data = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Logout proxy request failed." },
      { status: 502 }
    );
  }
}
