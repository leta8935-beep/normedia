import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { VideoCard } from "@/components/video-card";
import { ChevronRightIcon, FolderIcon } from "@/components/icons";
import { getCatalog } from "@/db/queries";
import { formatCount } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { folders } = await getCatalog();
  const folder = folders.find((item) => item.slug === slug);
  if (!folder) return { title: "Папка не найдена" };
  return {
    title: `Папка «${folder.name}»`,
    description: folder.description,
    openGraph: { title: `Папка «${folder.name}» · Normedia`, images: [{ url: folder.coverUrl }] },
  };
}

export default async function FolderPage({ params }: PageProps) {
  const { slug } = await params;
  const { folders, authors, videos } = await getCatalog();
  const folder = folders.find((item) => item.slug === slug);

  if (!folder) {
    notFound();
  }

  const folderVideos = videos
    .filter((video) => video.folder.slug === folder.slug)
    .sort((a, b) => b.views - a.views);

  const authorIds = new Set(folderVideos.map((video) => video.author.id));
  const folderAuthors = authors.filter((author) => authorIds.has(author.id));

  const otherFolders = folders.filter((item) => item.id !== folder.id).slice(0, 4);

  return (
    <div className="px-4 py-5 md:px-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[11px] text-white/35">
        <Link href="/" className="transition hover:text-white/70">
          Главная
        </Link>
        <ChevronRightIcon className="h-3 w-3" />
        <span className="text-white/55">
          {folder.emoji} {folder.name}
        </span>
      </nav>

      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={folder.coverUrl}
          alt={folder.name}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-transparent" />
        <div className="relative p-6 md:p-10">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 text-2xl backdrop-blur"
              style={{ backgroundColor: `${folder.accent}33` }}
            >
              {folder.emoji}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                Папка каталога
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                {folder.name}
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60">
            {folder.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/45">
            <span className="inline-flex items-center gap-1.5">
              <FolderIcon className="h-3.5 w-3.5" />
              {folder.videoCount} видео
            </span>
            <span>{formatCount(folder.views)} просмотров</span>
            <span>{folderAuthors.length} авторов</span>
          </div>
        </div>
      </section>

      {folderAuthors.length > 0 && (
        <section className="mt-6">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
            Авторы папки
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {folderAuthors.map((author) => (
              <Link
                key={author.id}
                href={`/author/${author.slug}`}
                className="flex items-center gap-2 rounded-full border border-line bg-ink-900/70 py-1 pl-1 pr-3 text-xs text-white/70 transition hover:border-white/25 hover:text-white"
              >
                <Avatar name={author.name} src={author.avatarUrl} size={26} />
                {author.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-white">Видео в папке</h2>
            <p className="mt-1 text-xs text-white/40">
              {folderVideos.length} роликов · отсортированы по просмотрам
            </p>
          </div>
        </div>

        {folderVideos.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {folderVideos.map((video, index) => (
              <VideoCard key={video.id} video={video} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
            <p className="text-sm font-semibold text-white">Пока пусто</p>
            <p className="mt-1 text-xs text-white/40">
              Видео в этой папке добавит разработчик через файлы проекта.
            </p>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-bold text-white">Другие папки</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {otherFolders.map((item) => (
            <Link
              key={item.id}
              href={`/folder/${item.slug}`}
              className="group flex items-center gap-2 rounded-xl border border-line bg-ink-900/60 px-3 py-2.5 transition hover:border-white/25"
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[12px]"
                style={{ backgroundColor: `${item.accent}22` }}
              >
                {item.emoji}
              </span>
              <span className="min-w-0 flex-1 truncate text-xs text-white/65 group-hover:text-white">
                {item.name}
              </span>
              <ChevronRightIcon className="h-3.5 w-3.5 text-white/20" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
