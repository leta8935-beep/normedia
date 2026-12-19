import Link from "next/link";
import type { VideoDTO } from "@/db/queries";
import { getCatalog } from "@/db/queries";
import { Avatar } from "@/components/avatar";
import { VideoCard } from "@/components/video-card";
import {
  ChevronRightIcon,
  PlayIcon,
  SearchIcon,
  SparklesIcon,
  TrendingIcon,
} from "@/components/icons";
import { cn, formatCount } from "@/lib/format";

export const dynamic = "force-dynamic";

const HERO_IMAGE =
  "https://images.pexels.com/photos/38445733/pexels-photo-38445733.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=900";

const SORTS = [
  { key: "popular", label: "Популярное", icon: TrendingIcon },
  { key: "new", label: "Новые", icon: SparklesIcon },
  { key: "likes", label: "По лайкам", icon: PlayIcon },
];

type SortKey = "popular" | "new" | "likes";

function sortVideos(videos: VideoDTO[], sort: SortKey): VideoDTO[] {
  const copy = [...videos];
  if (sort === "new") {
    return copy.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  }
  if (sort === "likes") {
    return copy.sort((a, b) => b.likes - a.likes);
  }
  return copy.sort((a, b) => b.views - a.views);
}

function matchesQuery(video: VideoDTO, query: string): boolean {
  const q = query.toLowerCase();
  return (
    video.title.toLowerCase().includes(q) ||
    video.description.toLowerCase().includes(q) ||
    video.author.name.toLowerCase().includes(q) ||
    video.author.handle.toLowerCase().includes(q) ||
    video.folder.name.toLowerCase().includes(q)
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const sort: SortKey =
    params.sort === "new" || params.sort === "likes" ? params.sort : "popular";

  const { folders, authors, videos } = await getCatalog();
  const featured = videos[0];

  const filtered = query ? videos.filter((video) => matchesQuery(video, query)) : videos;
  const sorted = sortVideos(filtered, sort);

  const totalViews = videos.reduce((sum, video) => sum + video.views, 0);

  return (
    <div>
      {/* ---------------------------------------------------------- */}
      {/* Hero                                                       */}
      {/* ---------------------------------------------------------- */}
      <section className="animate-fade-up px-4 pt-4 md:px-8 md:pt-6">
        <div className="relative overflow-hidden rounded-[26px] border border-line bg-ink-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="Горный пейзаж Normedia"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />

          <div className="relative grid gap-8 p-6 md:grid-cols-[1.05fr_0.95fr] md:items-end md:p-10">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Нормедиа · каталог видео
              </span>

              <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl md:text-[44px]">
                Ваши истории.
                <br />
                <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                  Ваши папки. Ваш звук.
                </span>
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
                Normedia — видео с папками и каналами. Смотрите ролики со стеклянными
                субтитрами и обсуждайте их в комментариях.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {featured && (
                  <Link
                    href={`/watch/${featured.slug}`}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 px-5 text-sm font-semibold text-white shadow-[0_16px_40px_-16px_rgba(139,92,246,0.95)] transition hover:brightness-110"
                  >
                    <PlayIcon className="h-4 w-4" />
                    Смотреть видео
                  </Link>
                )}
              </div>

              <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
                {[
                  { label: "видео", value: formatCount(videos.length) },
                  { label: "папок", value: formatCount(folders.length) },
                  { label: "авторов", value: formatCount(authors.length) },
                  { label: "просмотров", value: formatCount(totalViews) },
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

            {featured && (
              <Link
                href={`/watch/${featured.slug}`}
                className="group relative block overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl backdrop-blur transition hover:border-white/30"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featured.thumbnailUrl}
                  alt={featured.title}
                  className="aspect-video h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-ink-950 shadow-xl transition group-hover:scale-110">
                    <PlayIcon className="h-6 w-6 translate-x-[2px]" />
                  </span>
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">
                    Сейчас в тренде
                  </p>
                  <p className="mt-1 line-clamp-1 text-sm font-semibold text-white">
                    {featured.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/50">
                    {featured.author.name} · {formatCount(featured.views)} просмотров
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Папки                                                      */}
      {/* ---------------------------------------------------------- */}
      {!query && (
        <section id="folders" className="mt-10 px-4 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/80">
                Структура каталога
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white md:text-2xl">
                Папки с видео
              </h2>
              <p className="mt-1 text-xs text-white/40">
                Каждый ролик лежит в своей папке — выберите тему и смотрите подряд.
              </p>
            </div>
            <span className="hidden rounded-full border border-line px-3 py-1 text-[11px] text-white/40 sm:inline-block">
              {folders.length} папок
            </span>
          </div>

          <div className="no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
            {folders.map((folder) => (
              <Link
                key={folder.id}
                href={`/folder/${folder.slug}`}
                className="group relative w-[210px] shrink-0 overflow-hidden rounded-2xl border border-line bg-ink-900 transition hover:border-white/25 sm:w-[250px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={folder.coverUrl}
                  alt={folder.name}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-sm backdrop-blur"
                      style={{ backgroundColor: `${folder.accent}33` }}
                    >
                      {folder.emoji}
                    </span>
                    <p className="text-sm font-semibold text-white">{folder.name}</p>
                  </div>
                  <p className="mt-1.5 text-[11px] text-white/55">
                    {folder.videoCount} видео · {formatCount(folder.views)} просмотров
                  </p>
                </div>
                <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                  <ChevronRightIcon className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- */}
      {/* Видео                                                      */}
      {/* ---------------------------------------------------------- */}
      <section className="mt-10 px-4 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/80">
              {query ? "Поиск" : "Каталог"}
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white md:text-2xl">
              {query ? (
                <>
                  Результаты: <span className="text-violet-200">«{query}»</span>
                </>
              ) : (
                "Рекомендуем прямо сейчас"
              )}
            </h2>
            <p className="mt-1 text-xs text-white/40">
              {sorted.length} видео{" "}
              {query && (
                <>
                  ·{" "}
                  <Link href="/" className="text-violet-300/80 underline-offset-2 hover:underline">
                    сбросить поиск
                  </Link>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SORTS.map((item) => {
              const Icon = item.icon;
              const active = sort === item.key;
              const href = query
                ? `/?q=${encodeURIComponent(query)}&sort=${item.key}`
                : `/?sort=${item.key}`;
              return (
                <Link
                  key={item.key}
                  href={href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                    active
                      ? "border-violet-400/50 bg-violet-500/20 text-violet-100"
                      : "border-line bg-white/5 text-white/50 hover:border-white/20 hover:text-white/80",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {sorted.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {sorted.map((video, index) => (
              <VideoCard key={video.id} video={video} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-ink-900/60 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/40">
              <SearchIcon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-white">Ничего не нашлось</p>
            <p className="mt-1 max-w-sm text-xs text-white/40">
              Попробуйте другое слово: название видео, автора или папки. Например «природа»
              или «код».
            </p>
            <Link
              href="/"
              className="mt-5 rounded-full border border-line px-4 py-2 text-xs font-semibold text-white/70 transition hover:bg-white/5 hover:text-white"
            >
              Показать всё
            </Link>
          </div>
        )}
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Авторы                                                     */}
      {/* ---------------------------------------------------------- */}
      {!query && authors.length > 0 && (
        <section id="authors" className="mt-12 px-4 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/80">
                Люди за кадрами
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white md:text-2xl">
                Авторы Normedia
              </h2>
            </div>
            <span className="hidden text-[11px] text-white/40 sm:inline-block">
              {authors.length} каналов
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {authors.map((author) => (
              <Link
                key={author.id}
                href={`/author/${author.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-ink-900/70 p-4 transition hover:border-white/25 hover:bg-ink-850"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={author.name} src={author.avatarUrl} size={48} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{author.name}</p>
                    <p className="truncate text-[11px] text-white/40">{author.handle}</p>
                  </div>
                  <span className="ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/5 text-white/40 transition group-hover:bg-violet-500/20 group-hover:text-violet-200">
                    <ChevronRightIcon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-[11px] leading-relaxed text-white/45">
                  {author.bio}
                </p>
                <div className="mt-3 flex items-center gap-4 text-[11px] text-white/40">
                  <span>{author.videoCount} видео</span>
                  <span className="h-1 w-1 rounded-full bg-white/20" />
                  <span>{formatCount(author.subscribers)} подписчиков</span>
                  <span className="ml-auto">{formatCount(author.views)} просмотров</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- */}
      {/* Про субтитры                                               */}
      {/* ---------------------------------------------------------- */}
      <section className="mt-12 px-4 md:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-violet-600/25 via-ink-900 to-cyan-500/10 p-6 md:p-10">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-violet-500/30 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-200/90">
              CC · новые субтитры
            </span>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Стеклянные субтитры
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              Каждый ролик в Normedia сопровождается субтитрами с эффектом стекла: матовое
              стекло, мягкое свечение и анимация слов. Переключайте стиль, размер и положение
              прямо в плеере или отключайте полностью — выбор сохранится.
            </p>
            {featured && (
              <Link
                href={`/watch/${featured.slug}`}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
              >
                Смотреть со субтитрами
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
