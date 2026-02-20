import { NextResponse } from "next/server";

export async function POST() {
  await fetch("http://localhost:3000/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });

  return NextResponse.json({ ok: true });
}