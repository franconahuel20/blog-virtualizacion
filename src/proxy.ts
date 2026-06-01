import { NextResponse, NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method;
  const timestamp = new Date().toLocaleTimeString();

  console.log(`[${timestamp}] ${method} ${pathname}`);
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
