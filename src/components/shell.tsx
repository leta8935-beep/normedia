"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { AuthorDTO, FolderDTO } from "@/db/queries";
import { cn, formatCount } from "@/lib/format";
import { Avatar } from "./avatar";
import {
  FolderIcon,
  HomeIcon,
  LogoMark,
  MenuIcon,
  SearchIcon,
  UserIcon,
  XIcon,
} from "./icons";

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[19px] font-extrabold tracking-tight text-white">Normedia</span>
        {!compact && (
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/35">
            видео-хостинг
          </span>
        )}
      </span>
    </Link>
  );
}

function NavItem({
  href,
  label,
  icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
        active
          ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          : "text-white/60 hover:bg-white/5 hover:text-white",
      )}
    >
      <span className={cn("transition", active ? "text-violet-300" : "text-white/40")}>{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarContent({
  folders,
  authors,
  onNavigate,
}: {
  folders: FolderDTO[];
  authors: AuthorDTO[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-full flex-col gap-6 px-3 py-5">
      <nav className="space-y-1">
        <NavItem
          href="/"
          label="Главная"
          icon={<HomeIcon className="h-[18px] w-[18px]" />}
          active={pathname === "/"}
          onNavigate={onNavigate}
        />
      </nav>

      <div>
        <div className="flex items-center justify-between px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Папки</p>
          <FolderIcon className="h-3.5 w-3.5 text-white/25" />
        </div>
        <div className="mt-2 space-y-0.5">
          {folders.map((folder) => {
            const active = pathname === `/folder/${folder.slug}`;
            return (
              <Link
                key={folder.id}
                href={`/folder/${folder.slug}`}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white",
                )}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[13px]"
                  style={{ backgroundColor: `${folder.accent}22` }}
                >
                  {folder.emoji}
                </span>
                <span className="min-w-0 flex-1 truncate">{folder.name}</span>
                <span className="text-[10px] tabular-nums text-white/30">
                  {folder.videoCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Авторы</p>
          <UserIcon className="h-3.5 w-3.5 text-white/25" />
        </div>
        <div className="mt-2 space-y-0.5">
          {authors.map((author) => {
            const active = pathname === `/author/${author.slug}`;
            return (
              <Link
                key={author.id}
                href={`/author/${author.slug}`}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white",
                )}
              >
                <Avatar name={author.name} src={author.avatarUrl} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{author.name}</span>
                </span>
                <span className="text-[10px] tabular-nums text-white/25">
                  {formatCount(author.subscribers)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-auto rounded-2xl border border-line bg-gradient-to-br from-violet-500/15 via-ink-900 to-ink-900 p-4">
        <p className="text-[13px] font-semibold text-white">Как добавить видео?</p>
        <p className="mt-1 text-[11px] leading-relaxed text-white/45">
          Видео и каналы добавляются разработчиком в файлы проекта. Подробности — в CONTENT.md.
        </p>
      </div>
    </div>
  );
}

export function Shell({
  folders,
  authors,
  children,
}: {
  folders: FolderDTO[];
  authors: AuthorDTO[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/?q=${encodeURIComponent(value)}` : "/");
  }

  return (
    <>
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="flex h-16 items-center gap-3 px-4 md:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Открыть меню"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-white/70 transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <Logo />

          <form onSubmit={submitSearch} className="relative hidden flex-1 md:block md:max-w-xl md:mx-auto">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск видео, авторов и папок"
              className="h-10 w-full rounded-full border border-line bg-ink-800/70 pl-10 pr-16 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-violet-500/60 focus:bg-ink-800 focus:ring-4 focus:ring-violet-500/10"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-line bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-white/40">
              ⌘K
            </kbd>
          </form>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Меню профиля"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-gradient-to-br from-ink-700 to-ink-600 text-white/80 transition hover:border-white/25"
              >
                <UserIcon className="h-4 w-4" />
              </button>

              {menuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Закрыть меню"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="animate-fade-in absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-ink-900 p-1.5 shadow-2xl">
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="text-[13px] font-semibold text-white">Normedia</p>
                      <p className="text-[11px] text-white/40">Видео, которое стоит смотреть</p>
                    </div>
                    <Link
                      href="/#folders"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-white/75 transition hover:bg-white/5 hover:text-white"
                    >
                      <FolderIcon className="h-4 w-4 text-white/40" /> Все папки
                    </Link>
                    <Link
                      href="/#authors"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-white/75 transition hover:bg-white/5 hover:text-white"
                    >
                      <UserIcon className="h-4 w-4 text-white/40" /> Авторы
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={submitSearch} className="relative px-4 pb-3 md:hidden">
          <SearchIcon className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-[70%] text-white/35" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск по Normedia"
            className="h-10 w-full rounded-full border border-line bg-ink-800/70 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-violet-500/60"
          />
        </form>
      </header>

      <aside className="no-scrollbar fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-[248px] overflow-y-auto border-r border-line bg-ink-950/50 lg:block">
        <SidebarContent folders={folders} authors={authors} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="animate-fade-in absolute inset-y-0 left-0 w-[290px] max-w-[86vw] overflow-y-auto border-r border-line bg-ink-900">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Logo compact />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Закрыть"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-white/70 hover:text-white"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent folders={folders} authors={authors} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <main className="relative z-10 min-h-[calc(100vh-4rem)] lg:pl-[248px]">
        <div className="mx-auto w-full max-w-[1560px]">{children}</div>

        <footer className="mt-14 border-t border-line px-4 py-8 md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <LogoMark className="h-8 w-8" />
                <span className="text-base font-extrabold tracking-tight text-white">Normedia</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-white/40">
                Видео-хостинг с папками, каналами и стеклянными субтитрами. Смотрите ролики и
                обсуждайте их в комментариях.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
              <div>
                <p className="font-semibold text-white/70">Папки</p>
                <div className="mt-2 space-y-1.5">
                  {folders.slice(0, 4).map((folder) => (
                    <Link
                      key={folder.id}
                      href={`/folder/${folder.slug}`}
                      className="block text-white/40 transition hover:text-white/80"
                    >
                      {folder.emoji} {folder.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-white/70">Авторы</p>
                <div className="mt-2 space-y-1.5">
                  {authors.slice(0, 4).map((author) => (
                    <Link
                      key={author.id}
                      href={`/author/${author.slug}`}
                      className="block text-white/40 transition hover:text-white/80"
                    >
                      {author.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-white/70">Normedia</p>
                <div className="mt-2 space-y-1.5">
                  <Link href="/" className="block text-white/40 transition hover:text-white/80">
                    Каталог
                  </Link>
                  <Link href="/#authors" className="block text-white/40 transition hover:text-white/80">
                    Каналы
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-line pt-5 text-[11px] text-white/30 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Normedia. Демонстрационный видео-хостинг.</p>
            <p>Next.js · PostgreSQL · Drizzle ORM</p>
          </div>
        </footer>
      </main>
    </>
  );
}
