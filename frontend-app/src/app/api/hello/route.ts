import { NextResponse } from "next/server";
import { Topic, TopicInput } from "@/types/topic";


const BASE = process.env.JAVA_API_BASE ?? "http://localhost:8080";

// GET /api/topic
export async function GET() {
  const res = await fetch(`${BASE}/api/topic/list`, { cache: "no-store" });
  const data: Topic[] = await res.json();
  return NextResponse.json(data);
}

// POST /api/topic
export async function POST(req: Request) {
  const body: TopicInput = await req.json();

  const res = await fetch(`${BASE}/api/topic`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data: Topic = await res.json();
  return NextResponse.json(data);
}
