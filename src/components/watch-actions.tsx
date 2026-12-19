"use client";

import { useEffect, useState } from "react";
import { cn, formatCount } from "@/lib/format";
import { CheckIcon, ShareIcon, ThumbsUpIcon } from "./icons";

type Reaction = "like" | "dislike" | null;

export function WatchActions({
  videoId,
  initialLikes,
  initialDislikes,
  title,
}: {
  videoId: number;
  initialLikes: number;
  initialDislikes: number;
  title: string;
}) {
  const [reaction, setReaction] = useState<Reaction>(null);
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(`normedia:reaction:${videoId}`);
    if (stored === "like" || stored === "dislike") {
      setReaction(stored);
      setLikes(initialLikes + (stored === "like" ? 1 : 0));
      setDislikes(initialDislikes + (stored === "dislike" ? 1 : 0));
    }
  }, [videoId, initialLikes, initialDislikes]);

  async function sendDeltas(likeDelta: number, dislikeDelta: number) {
    setPending(true);
    try {
      const response = await fetch(`/api/videos/${videoId}/reaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ likeDelta, dislikeDelta }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { likes: number; dislikes: number };
      setLikes(data.likes);
      setDislikes(data.dislikes);
    } catch {
      /* сети нет — оставляем локальное состояние */
    } finally {
      setPending(false);
    }
  }

  function persist(next: Reaction, likeDelta: number, dislikeDelta: number) {
    setReaction(next);
    if (next) {
      window.localStorage.setItem(`normedia:reaction:${videoId}`, next);
    } else {
      window.localStorage.removeItem(`normedia:reaction:${videoId}`);
    }
    const nextLikes = Math.max(0, initialLikes + (next === "like" ? 1 : 0));
    const nextDislikes = Math.max(0, initialDislikes + (next === "dislike" ? 1 : 0));
    setLikes(nextLikes);
    setDislikes(nextDislikes);
    void sendDeltas(likeDelta, dislikeDelta);
  }

  function toggleLike() {
    if (pending) return;
    if (reaction === "like") {
      persist(null, -1, 0);
      return;
    }
    persist("like", reaction === "dislike" ? 1 : 1, reaction === "dislike" ? -1 : 0);
  }

  function toggleDislike() {
    if (pending) return;
    if (reaction === "dislike") {
      persist(null, 0, -1);
      return;
    }
    persist("dislike", reaction === "like" ? -1 : 0, reaction === "like" ? 1 : 1);
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard может быть запрещён */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center overflow-hidden rounded-full border border-line bg-ink-800">
        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={reaction === "like"}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition",
            reaction === "like"
              ? "bg-violet-500/25 text-violet-100"
              : "text-white/70 hover:bg-white/5 hover:text-white",
          )}
        >
          <ThumbsUpIcon className="h-4 w-4" />
          {formatCount(likes)}
        </button>
        <span className="h-4 w-px bg-white/10" />
        <button
          type="button"
          onClick={toggleDislike}
          aria-pressed={reaction === "dislike"}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition",
            reaction === "dislike"
              ? "bg-rose-500/25 text-rose-100"
              : "text-white/70 hover:bg-white/5 hover:text-white",
          )}
        >
          <ThumbsUpIcon className="h-4 w-4 rotate-180" />
          {formatCount(dislikes)}
        </button>
      </div>

      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-800 px-3.5 py-2 text-xs font-semibold text-white/70 transition hover:border-white/25 hover:text-white"
      >
        {copied ? <CheckIcon className="h-4 w-4 text-emerald-400" /> : <ShareIcon className="h-4 w-4" />}
        {copied ? "Ссылка скопирована" : "Поделиться"}
      </button>

      <span className="hidden text-[11px] text-white/25 sm:inline">{title.slice(0, 18)}…</span>
    </div>
  );
}
