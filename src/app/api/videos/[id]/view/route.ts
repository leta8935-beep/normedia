import { NextResponse } from "next/server";
import { registerView } from "@/db/queries";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId) || videoId <= 0) {
    return NextResponse.json({ error: "Некорректный id видео." }, { status: 400 });
  }

  await registerView(videoId);
  return NextResponse.json({ ok: true });
}
