import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { SubscribeButton } from "@/components/subscribe-button";
import { VideoCard } from "@/components/video-card";
import { ChevronRightIcon, UsersIcon } from "@/components/icons";
import { getCatalog } from "@/db/queries";
import { formatCount } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { authors } = await getCatalog();
  const author = authors.find((item) => item.slug === slug);
  if (!author) return { title: "Автор не найден" };
  return {
    title: `${author.name} (${author.handle})`,
    description: author.bio,
    openGraph: { title: `${author.name} · Normedia`, images: [{ url: author.coverUrl }] },
  };
}

export default async function AuthorPage({ params }: PageProps) {
  const { slug } = await params;
  const { authors, videos } = await getCatalog();
  const author = authors.find((item) => item.slug === slug);

  if (!author) {
    notFound();
  }

  const authorVideos = videos
    .filter((video) => video.author.id === author.id)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  const folders = Array.from(
    new Map(authorVideos.map((video) => [video.folder.id, video.folder])).values(),
  );

  return (
    <div className="px-4 py-5 md:px-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[11px] text-white/35">
        <Link href="/" className="transition hover:text-white/70">
          Главная
        </Link>
        <ChevronRightIcon className="h-3 w-3" />
        <span className="text-white/55">{author.name}</span>
      </nav>

      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-line bg-ink-900">
        {author.coverUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={author.coverUrl}
              alt={author.name}
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-transparent to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/25 via-ink-900 to-cyan-500/10" />
        )}

        <div className="relative p-6 md:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar
              name={author.name}
              src={author.avatarUrl}
              size={84}
              className="ring-2 ring-white/20"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                Автор Normedia
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                {author.name}
              </h1>
              <p className="mt-1 text-sm text-white/45">{author.handle}</p>
            </div>
            <SubscribeButton authorSlug={author.slug} />
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/60">{author.bio}</p>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {[
              { label: "видео", value: formatCount(author.videoCount) },
              { label: "подписчиков", value: formatCount(author.subscribers) },
              { label: "просмотров", value: formatCount(author.views) },
              { label: "папок", value: formatCount(folders.length) },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 text-lg font-extrabold tabular-nums text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {folders.length > 0 && (
        <section className="mt-6">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
            Папки автора
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {folders.map((folder) => (
              <Link
                key={folder.id}
                href={`/folder/${folder.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-900/70 px-3 py-1.5 text-xs text-white/65 transition hover:border-white/25 hover:text-white"
              >
                <span style={{ color: folder.accent }}>{folder.emoji}</span>
                {folder.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
              <UsersIcon className="h-4 w-4 text-violet-300" />
              Видео автора
            </h2>
            <p className="mt-1 text-xs text-white/40">
              {authorVideos.length} роликов, отсортированы по дате
            </p>
          </div>
        </div>

        {authorVideos.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {authorVideos.map((video, index) => (
              <VideoCard key={video.id} video={video} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
            <p className="text-sm font-semibold text-white">Видео пока не добавлены</p>
            <p className="mt-1 text-xs text-white/40">
              Этот автор ещё не опубликовал ролики.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
