import { NextResponse, NextRequest } from "next/server";

const proxy = async (request: NextRequest) => {
  const token = await request.cookies.get("auth-token");

  if (!token) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  };
  return NextResponse.next(); //move to next middleware
};

export const config = {
  match:["admin/:path*"],
}