"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { CommentDTO } from "@/db/queries";
import { formatCount, relativeTime } from "@/lib/format";
import { Avatar } from "./avatar";
import { CommentIcon, SendIcon } from "./icons";

export function Comments({
  videoId,
  initialComments,
}: {
  videoId: number;
  initialComments: CommentDTO[];
}) {
  const [items, setItems] = useState<CommentDTO[]>(initialComments);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setName(window.localStorage.getItem("normedia:name") ?? "");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedBody = body.trim();

    if (!trimmedName || !trimmedBody) {
      setError("Заполните имя и текст комментария.");
      return;
    }

    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, body: trimmedBody }),
      });
      const data = (await response.json()) as {
        comment?: CommentDTO;
        error?: string;
      };
      if (!response.ok || !data.comment) {
        setError(data.error ?? "Не удалось отправить комментарий.");
        return;
      }
      setItems((prev) => [...prev, data.comment!]);
      setBody("");
      window.localStorage.setItem("normedia:name", trimmedName);
    } catch {
      setError("Нет соединения с сервером. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-8">
      <div className="flex items-center gap-2">
        <CommentIcon className="h-5 w-5 text-white/60" />
        <h2 className="text-base font-bold text-white">Комментарии</h2>
        <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-white/50">
          {formatCount(items.length)}
        </span>
      </div>

      <form
        onSubmit={submit}
        className="mt-4 rounded-2xl border border-line bg-ink-900/70 p-4"
      >
        <div className="flex items-start gap-3">
          <Avatar name={name.trim() || "Вы"} size={36} />
          <div className="min-w-0 flex-1">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ваше имя"
              maxLength={60}
              className="w-full rounded-lg border border-line bg-ink-800/80 px-3 py-2 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
            />
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Что думаете о видео?"
              rows={3}
              maxLength={800}
              className="mt-2 w-full resize-none rounded-lg border border-line bg-ink-800/80 px-3 py-2 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-[11px] text-white/30">
                Комментарии сохраняются в PostgreSQL
              </p>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SendIcon className="h-3.5 w-3.5" />
                {pending ? "Отправка…" : "Отправить"}
              </button>
            </div>
            {error && <p className="mt-2 text-[11px] text-rose-300">{error}</p>}
          </div>
        </div>
      </form>

      <div className="mt-5 space-y-5">
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-xs text-white/35">
            Комментариев пока нет — станьте первым.
          </p>
        )}
        {items.map((comment) => (
          <article key={comment.id} className="flex gap-3">
            <Avatar name={comment.name} size={36} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[13px] font-semibold text-white">{comment.name}</p>
                <span className="text-[11px] text-white/30">
                  {relativeTime(comment.createdAt)}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-white/65">
                {comment.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
