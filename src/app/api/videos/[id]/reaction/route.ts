import { NextResponse } from "next/server";
import { registerReaction } from "@/db/queries";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId) || videoId <= 0) {
    return NextResponse.json({ error: "Некорректный id видео." }, { status: 400 });
  }

  let body: { likeDelta?: unknown; dislikeDelta?: unknown };
  try {
    body = (await request.json()) as { likeDelta?: unknown; dislikeDelta?: unknown };
  } catch {
    return NextResponse.json({ error: "Некорректный формат запроса." }, { status: 400 });
  }

  const clamp = (value: unknown) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return Math.max(-1, Math.min(1, Math.round(number)));
  };

  const likeDelta = clamp(body.likeDelta);
  const dislikeDelta = clamp(body.dislikeDelta);

  const result = await registerReaction(videoId, likeDelta, dislikeDelta);
  if (!result) {
    return NextResponse.json({ error: "Видео не найдено." }, { status: 404 });
  }

  return NextResponse.json(result);
}
