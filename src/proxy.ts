import { NextResponse, NextRequest } from "next/server";

const proxy = async (request: NextRequest) => {
  const token = await request.cookies.get("auth-token")?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname); // so you can send them back after login
    return NextResponse.redirect(loginUrl);
  };
  return NextResponse.next(); //move to next middleware
};

export const config = {
  matcher: ["/admin/:path*", "/tickets/:path*", "/dashboard/:path*"],
};

export default proxy;