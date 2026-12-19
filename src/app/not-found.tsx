import Link from "next/link";
import { LogoMark } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <LogoMark className="h-12 w-12" />
      <p className="mt-6 bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-6xl font-extrabold text-transparent">
        404
      </p>
      <h1 className="mt-2 text-lg font-bold text-white">Страница не найдена</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">
        Возможно, видео было удалено, папка переименована или ссылка устарела.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-violet-100"
      >
        На главную
      </Link>
    </div>
  );
}
