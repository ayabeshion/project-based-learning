import { NextResponse } from "next/server";
import { Topic, TopicInput } from "@/types/topic";

const BASE = process.env.JAVA_API_BASE ?? "http://localhost:8080";

// GET /api/topic/{id}
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const res = await fetch(`${BASE}/api/topic/${params.id}`);
  const data: Topic = await res.json();
  return NextResponse.json(data);
}

// PUT /api/topic/{id}
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body: TopicInput = await req.json();

  const res = await fetch(`${BASE}/api/topic/${params.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data: Topic = await res.json();
  return NextResponse.json(data);
}

// DELETE /api/topic/{id}
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  await fetch(`${BASE}/api/topic/${params.id}`, { method: "DELETE" });
  return NextResponse.json({ ok: true });
}
