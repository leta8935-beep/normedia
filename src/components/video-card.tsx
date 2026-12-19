import Link from "next/link";
import type { VideoDTO } from "@/db/queries";
import { formatCount, formatDate, formatDuration } from "@/lib/format";
import { Avatar } from "./avatar";
import { PlayIcon } from "./icons";

export function VideoCard({
  video,
  variant = "grid",
  priority = false,
}: {
  video: VideoDTO;
  variant?: "grid" | "row";
  priority?: boolean;
}) {
  if (variant === "row") {
    return (
      <article className="group flex gap-3">
        <Link
          href={`/watch/${video.slug}`}
          className="relative block w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-ink-800 sm:w-40"
        >
          <div className="aspect-video">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1 py-0.5 text-[10px] font-semibold tabular-nums text-white">
            {formatDuration(video.durationSeconds)}
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-white/90 group-hover:text-white">
            <Link href={`/watch/${video.slug}`}>{video.title}</Link>
          </h3>
          <p className="mt-1 truncate text-[11px] text-white/45">
            <Link href={`/author/${video.author.slug}`} className="hover:text-white/70">
              {video.author.name}
            </Link>{" "}
            · {formatCount(video.views)} просмотров
          </p>
          <p className="mt-0.5 text-[11px] text-white/35">
            {formatDate(video.publishedAt)} · {video.folder.emoji} {video.folder.name}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group animate-fade-up">
      <Link
        href={`/watch/${video.slug}`}
        className="card-glow relative block overflow-hidden rounded-2xl border border-line bg-ink-800"
      >
        <div className="aspect-video overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/20 opacity-70 transition group-hover:opacity-90" />

        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[10px] font-semibold text-white/90 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: video.folder.accent }} />
          {video.folder.emoji} {video.folder.name}
        </span>

        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
          {formatDuration(video.durationSeconds)}
        </span>

        <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-ink-950 shadow-xl backdrop-blur">
            <PlayIcon className="h-5 w-5 translate-x-[1px]" />
          </span>
        </span>
      </Link>

      <div className="mt-3 flex gap-2.5">
        <Link href={`/author/${video.author.slug}`} className="shrink-0">
          <Avatar name={video.author.name} src={video.author.avatarUrl} size={36} />
        </Link>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-white/95 transition group-hover:text-white">
            <Link href={`/watch/${video.slug}`}>{video.title}</Link>
          </h3>
          <Link
            href={`/author/${video.author.slug}`}
            className="mt-1 block truncate text-xs text-white/45 transition hover:text-white/75"
          >
            {video.author.name}
          </Link>
          <p className="mt-0.5 text-xs text-white/35">
            {formatCount(video.views)} просмотров · {formatDate(video.publishedAt)}
          </p>
        </div>
      </div>
    </article>
  );
}
