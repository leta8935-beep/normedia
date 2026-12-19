import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Comments } from "@/components/comments";
import { SubscribeButton } from "@/components/subscribe-button";
import { ViewTracker } from "@/components/view-tracker";
import { VideoCard } from "@/components/video-card";
import { VideoPlayer } from "@/components/video-player";
import { WatchActions } from "@/components/watch-actions";
import { siteConfig } from "@/content/site";
import { videos as contentVideos } from "@/content/videos";
import {
  ChevronRightIcon,
  ClockIcon,
  EyeIcon,
  FolderIcon,
  PlayIcon,
} from "@/components/icons";
import { getCatalog, getCommentsForVideo } from "@/db/queries";
import { formatCount, formatDate, formatDuration } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { videos } = await getCatalog();
  const video = videos.find((item) => item.slug === slug);
  if (!video) return { title: "Видео не найдено" };
  return {
    title: video.title,
    description: video.description.slice(0, 170),
    openGraph: {
      title: video.title,
      description: video.description.slice(0, 170),
      images: [{ url: video.thumbnailUrl }],
    },
  };
}

export default async function WatchPage({ params }: PageProps) {
  const { slug } = await params;
  const { folders, videos } = await getCatalog();
  const video = videos.find((item) => item.slug === slug);

  if (!video) {
    notFound();
  }

  const contentVideo = contentVideos.find((item) => item.slug === video.slug);
  const [commentList] = await Promise.all([getCommentsForVideo(video.id)]);

  const pool = videos.filter(
    (item) =>
      item.id !== video.id &&
      (item.folder.slug === video.folder.slug || item.author.slug === video.author.slug),
  );
  const related = [...pool, ...videos.filter((item) => item.id !== video.id && !pool.includes(item))];
  const nextVideos = related.slice(0, 5);

  return (
    <div className="px-4 py-5 md:px-8">
      <ViewTracker videoId={video.id} />

      <nav className="mb-4 flex items-center gap-1.5 text-[11px] text-white/35">
        <Link href="/" className="transition hover:text-white/70">
          Главная
        </Link>
        <ChevronRightIcon className="h-3 w-3" />
        <Link href={`/folder/${video.folder.slug}`} className="transition hover:text-white/70">
          {video.folder.emoji} {video.folder.name}
        </Link>
        <ChevronRightIcon className="h-3 w-3" />
        <span className="max-w-[240px] truncate text-white/50">{video.title}</span>
      </nav>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="animate-fade-up">
            <VideoPlayer
              src={video.videoUrl}
              poster={video.thumbnailUrl}
              title={video.title}
              subtitles={contentVideo?.subtitles ?? []}
              defaults={siteConfig.subtitles}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <h1 className="min-w-0 flex-1 text-balance text-lg font-extrabold leading-snug tracking-tight text-white md:text-[22px]">
              {video.title}
            </h1>
            {contentVideo && contentVideo.subtitles.length > 0 && (
              <span className="shrink-0 rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold text-violet-200/90">
                CC · стеклянные субтитры — включите/отключите в плеере
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/author/${video.author.slug}`} className="shrink-0">
                <Avatar name={video.author.name} src={video.author.avatarUrl} size={40} />
              </Link>
              <div className="min-w-0">
                <Link
                  href={`/author/${video.author.slug}`}
                  className="block truncate text-sm font-semibold text-white transition hover:text-violet-200"
                >
                  {video.author.name}
                </Link>
                <p className="text-[11px] text-white/40">
                  {formatCount(video.author.subscribers)} подписчиков
                </p>
              </div>
              <SubscribeButton authorSlug={video.author.slug} />
            </div>

            <WatchActions
              videoId={video.id}
              initialLikes={video.likes}
              initialDislikes={video.dislikes}
              title={video.title}
            />
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-ink-900/70 p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-white/45">
              <span className="inline-flex items-center gap-1.5">
                <EyeIcon className="h-3.5 w-3.5" />
                {formatCount(video.views)} просмотров
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="h-3.5 w-3.5" />
                {formatDuration(video.durationSeconds)} · {formatDate(video.publishedAt)}
              </span>
              <Link
                href={`/folder/${video.folder.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70 transition hover:border-white/25 hover:text-white"
              >
                <FolderIcon className="h-3 w-3" />
                {video.folder.emoji} {video.folder.name}
              </Link>
            </div>
            <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-white/65">
              {video.description || "Описание не добавлено."}
            </p>
          </div>

          <Comments videoId={video.id} initialComments={commentList} />
        </div>

        <aside className="space-y-6">
          {nextVideos.length > 0 ? (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Далее</h2>
                <span className="text-[11px] text-white/30">{nextVideos.length} видео</span>
              </div>
              <div className="mt-3 space-y-3.5">
                {nextVideos.map((item) => (
                  <VideoCard key={item.id} video={item} variant="row" />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-gradient-to-br from-violet-500/15 via-ink-900 to-ink-900 p-4">
              <p className="text-[13px] font-semibold text-white">Это первое видео Normedia</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                Канал стартует с одного ролика. Новые видео разработчик добавит в файлы
                проекта — они появятся здесь автоматически.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-ink-900/70 p-4">
            <div className="flex items-center gap-2">
              <PlayIcon className="h-4 w-4 text-violet-300" />
              <h2 className="text-sm font-bold text-white">Папки Normedia</h2>
            </div>
            <div className="mt-3 grid gap-1">
              {folders.map((folder) => (
                <Link
                  key={folder.id}
                  href={`/folder/${folder.slug}`}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-white/55 transition hover:bg-white/5 hover:text-white"
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-[11px]"
                    style={{ backgroundColor: `${folder.accent}22` }}
                  >
                    {folder.emoji}
                  </span>
                  <span className="flex-1 truncate">{folder.name}</span>
                  <span className="text-[10px] text-white/25">{folder.videoCount}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
