import { NextResponse } from "next/server";
import { addComment, getCommentsForVideo } from "@/db/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId) || videoId <= 0) {
    return NextResponse.json({ error: "Некорректный id видео." }, { status: 400 });
  }

  const comments = await getCommentsForVideo(videoId);
  return NextResponse.json({ comments });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId) || videoId <= 0) {
    return NextResponse.json({ error: "Некорректный id видео." }, { status: 400 });
  }

  let body: { name?: unknown; body?: unknown };
  try {
    body = (await request.json()) as { name?: unknown; body?: unknown };
  } catch {
    return NextResponse.json({ error: "Некорректный формат запроса." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const text = typeof body.body === "string" ? body.body.trim() : "";

  if (name.length < 2) {
    return NextResponse.json({ error: "Укажите имя (минимум 2 символа)." }, { status: 400 });
  }
  if (name.length > 60) {
    return NextResponse.json({ error: "Имя слишком длинное (максимум 60)." }, { status: 400 });
  }
  if (text.length < 1) {
    return NextResponse.json({ error: "Комментарий не может быть пустым." }, { status: 400 });
  }
  if (text.length > 800) {
    return NextResponse.json({ error: "Комментарий слишком длинный (максимум 800)." }, { status: 400 });
  }

  const comment = await addComment({ videoId, name, body: text });
  if (!comment) {
    return NextResponse.json(
      { error: "Не удалось сохранить комментарий." },
      { status: 500 },
    );
  }

  return NextResponse.json({ comment }, { status: 201 });
}
