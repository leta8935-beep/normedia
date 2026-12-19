-- Normedia: схема базы данных (PostgreSQL 14+)
-- Применить можно через `npx drizzle-kit push` или выполнив этот файл
-- в SQL-редакторе Neon / Supabase / любой другой PostgreSQL.

CREATE TABLE IF NOT EXISTS authors (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  handle      TEXT NOT NULL,
  bio         TEXT NOT NULL DEFAULT '',
  avatar_url  TEXT NOT NULL DEFAULT '',
  cover_url   TEXT NOT NULL DEFAULT '',
  subscribers INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS folders (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  emoji       TEXT NOT NULL DEFAULT '📁',
  description TEXT NOT NULL DEFAULT '',
  cover_url   TEXT NOT NULL DEFAULT '',
  accent      TEXT NOT NULL DEFAULT '#8b5cf6',
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS videos (
  id              SERIAL PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  author_id       INTEGER NOT NULL REFERENCES authors (id) ON DELETE CASCADE,
  folder_id       INTEGER NOT NULL REFERENCES folders (id) ON DELETE CASCADE,
  video_url       TEXT NOT NULL,
  thumbnail_url   TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  views           INTEGER NOT NULL DEFAULT 0,
  likes           INTEGER NOT NULL DEFAULT 0,
  dislikes        INTEGER NOT NULL DEFAULT 0,
  published_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comments (
  id         SERIAL PRIMARY KEY,
  video_id   INTEGER NOT NULL REFERENCES videos (id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS videos_author_id_idx ON videos (author_id);
CREATE INDEX IF NOT EXISTS videos_folder_id_idx ON videos (folder_id);
CREATE INDEX IF NOT EXISTS comments_video_id_idx ON comments (video_id);

-- Начальные данные (папки, авторы, видео) появятся автоматически
-- при первом открытии сайта: приложение наполняет базу через src/db/seed.ts.
