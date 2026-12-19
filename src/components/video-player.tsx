"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/format";
import type { SubtitleCue } from "@/content/videos";
import { CheckIcon, XIcon } from "./icons";

export type SubtitleDefaults = {
  enabledByDefault: boolean;
  style: "glass" | "aurora" | "cinema";
  size: "sm" | "md" | "lg";
  position: "bottom" | "top";
  language: string;
};

const STORAGE_KEY = "normedia:subtitles:v1";

const STYLE_OPTIONS: Array<{ key: SubtitleDefaults["style"]; label: string; hint: string }> = [
  { key: "glass", label: "Glass", hint: "Морозное стекло" },
  { key: "aurora", label: "Aurora", hint: "Неоновое сияние" },
  { key: "cinema", label: "Cinema", hint: "Сдержанный кинематограф" },
];

const SIZE_OPTIONS: Array<{ key: SubtitleDefaults["size"]; label: string }> = [
  { key: "sm", label: "Мелкий" },
  { key: "md", label: "Средний" },
  { key: "lg", label: "Крупный" },
];

type StoredState = {
  enabled?: boolean;
  style?: SubtitleDefaults["style"];
  size?: SubtitleDefaults["size"];
  position?: SubtitleDefaults["position"];
};

export function VideoPlayer({
  src,
  poster,
  title,
  subtitles,
  defaults,
}: {
  src: string;
  poster: string;
  title: string;
  subtitles: SubtitleCue[];
  defaults: SubtitleDefaults;
}) {
  const hasSubtitles = subtitles.length > 0;

  const [enabled, setEnabled] = useState(defaults.enabledByDefault);
  const [style, setStyle] = useState<SubtitleDefaults["style"]>(defaults.style);
  const [size, setSize] = useState<SubtitleDefaults["size"]>(defaults.size);
  const [position, setPosition] = useState<SubtitleDefaults["position"]>(defaults.position);
  const [panelOpen, setPanelOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);

  /* Восстановить настройки пользователя из localStorage после монтирования */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const stored = JSON.parse(raw) as StoredState;
      if (typeof stored.enabled === "boolean") setEnabled(stored.enabled);
      if (stored.style === "glass" || stored.style === "aurora" || stored.style === "cinema") setStyle(stored.style);
      if (stored.size === "sm" || stored.size === "md" || stored.size === "lg") setSize(stored.size);
      if (stored.position === "bottom" || stored.position === "top") setPosition(stored.position);
    } catch {
      /* повреждённые данные — оставляем настройки из site.ts */
    }
  }, []);

  /* Сохранить настройки */
  useEffect(() => {
    try {
      const payload: StoredState = { enabled, style, size, position };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* приватный режим — настройки просто не сохранятся */
    }
  }, [enabled, style, size, position]);

  const activeCue = useMemo(
    () => subtitles.find((cue) => currentTime >= cue.start && currentTime < cue.end) ?? null,
    [subtitles, currentTime],
  );

  const words = useMemo(
    () => (activeCue ? activeCue.text.split(/\s+/).filter(Boolean) : []),
    [activeCue],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key.toLowerCase() === "c") {
      event.preventDefault();
      setEnabled((value) => !value);
    } else if (event.key === "Escape" && panelOpen) {
      setPanelOpen(false);
    }
  }

  const surfaceClass = style === "aurora" ? "sub-aurora" : style === "cinema" ? "sub-cinema" : "";
  const overlayPosition = position === "top" ? "top-14 md:top-16" : "bottom-16 md:bottom-20";

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-line bg-black shadow-[0_40px_120px_-60px_rgba(0,0,0,1)] outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`Плеер: ${title}`}
    >
      <video
        ref={videoRef}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        className="aspect-video w-full bg-black"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      >
        <source src={src} type="video/mp4" />
        Ваш браузер не поддерживает видео.
      </video>

      {/* ---- Верхняя панель: язык + кнопки CC / настройки ---- */}
      {hasSubtitles && (
        <div className="pointer-events-none absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5 md:right-4 md:top-4">
          <span className="pointer-events-auto hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur-md sm:inline-flex">
            {defaults.language} · CC
          </span>
          <button
            type="button"
            onClick={() => setEnabled((value) => !value)}
            aria-pressed={enabled}
            title={enabled ? "Отключить субтитры (C)" : "Включить субтитры (C)"}
            className={cn(
              "pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-extrabold transition",
              enabled
                ? "border-white/30 bg-white text-ink-950 shadow-[0_0_24px_rgba(255,255,255,0.25)]"
                : "border-white/15 bg-black/55 text-white/75 backdrop-blur-md hover:text-white",
            )}
          >
            CC
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((value) => !value)}
            aria-expanded={panelOpen}
            title="Настройки субтитров"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/75 backdrop-blur-md transition hover:text-white"
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M4 8h10M18 8h2M4 16h4M12 16h8" />
              <circle cx="16" cy="8" r="2.1" />
              <circle cx="10" cy="16" r="2.1" />
            </svg>
          </button>
        </div>
      )}

      {/* ---- Панель настроек субтитров ---- */}
      {hasSubtitles && panelOpen && (
        <>
          <button
            type="button"
            aria-label="Закрыть настройки"
            className="absolute inset-0 z-20 cursor-default bg-black/25"
            onClick={() => setPanelOpen(false)}
          />
          <div className="animate-fade-in absolute right-2.5 top-14 z-30 w-[248px] rounded-2xl border border-line bg-ink-900/95 p-3.5 shadow-2xl backdrop-blur-xl md:right-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">
                Субтитры
              </p>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Закрыть"
                className="flex h-6 w-6 items-center justify-center rounded-md text-white/40 transition hover:bg-white/5 hover:text-white"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEnabled((value) => !value)}
              aria-pressed={enabled}
              className="mt-3 flex w-full items-center justify-between rounded-xl border border-line bg-ink-800/70 px-3 py-2 transition hover:border-white/20"
            >
              <span className="text-[12px] font-semibold text-white/80">Показывать</span>
              <span
                className={cn(
                  "flex h-5 w-9 items-center rounded-full border border-white/15 p-0.5 transition",
                  enabled ? "justify-end bg-violet-500" : "justify-start bg-white/10",
                )}
              >
                <span className="h-3.5 w-3.5 rounded-full bg-white shadow" />
              </span>
            </button>

            <p className="mt-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Стиль
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {STYLE_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setStyle(option.key)}
                  title={option.hint}
                  className={cn(
                    "rounded-xl border px-1 py-2 text-center transition",
                    style === option.key
                      ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                      : "border-line bg-ink-800/60 text-white/60 hover:text-white",
                  )}
                >
                  <span className="block text-[11px] font-bold">{option.label}</span>
                  <span className="mt-0.5 block text-[8px] leading-tight text-white/35">
                    {option.hint}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Размер
            </p>
            <div className="mt-1.5 flex gap-1.5">
              {SIZE_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setSize(option.key)}
                  className={cn(
                    "flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition",
                    size === option.key
                      ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                      : "border-line bg-ink-800/60 text-white/60 hover:text-white",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <p className="mt-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Позиция
            </p>
            <div className="mt-1.5 flex gap-1.5">
              {(
                [
                  { key: "bottom", label: "Снизу" },
                  { key: "top", label: "Сверху" },
                ] as Array<{ key: SubtitleDefaults["position"]; label: string }>
              ).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setPosition(option.key)}
                  className={cn(
                    "flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition",
                    position === option.key
                      ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                      : "border-line bg-ink-800/60 text-white/60 hover:text-white",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <p className="mt-3 flex items-center gap-1 text-[9px] text-white/30">
              <CheckIcon className="h-3 w-3 text-emerald-400" />
              Выбор сохраняется в этом браузере · клавиша C включает/отключает
            </p>
          </div>
        </>
      )}

      {/* ---- Стеклянные субтитры ---- */}
      {enabled && activeCue && words.length > 0 && (
        <div
          aria-live="off"
          className={cn(
            "pointer-events-none absolute inset-x-0 z-[5] flex justify-center px-4",
            overlayPosition,
          )}
        >
          <div
            key={activeCue.start}
            className={cn(
              "subtitle-line sub-surface sub-size-" + size,
              surfaceClass,
            )}
          >
            <p className="subtitle-text font-semibold leading-snug tracking-tight">
              {words.map((word, index) => (
                <span key={index}>
                  <span
                    className="sub-word"
                    style={{ animationDelay: `${Math.min(index * 85, 720)}ms` }}
                  >
                    {word}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
