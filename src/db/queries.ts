import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  authors,
  comments,
  folders,
  videos,
  type AuthorRow,
  type CommentRow,
  type FolderRow,
  type VideoRow,
} from "@/db/schema";
import { ensureSeed } from "@/db/seed";

/* ------------------------------------------------------------------ */
/*  DTO                                                                */
/* ------------------------------------------------------------------ */
export type AuthorSummary = {
  id: number;
  slug: string;
  name: string;
  handle: string;
  avatarUrl: string;
  subscribers: number;
};

export type FolderSummary = {
  id: number;
  slug: string;
  name: string;
  emoji: string;
  accent: string;
};

export type FolderDTO = FolderSummary & {
  description: string;
  coverUrl: string;
  videoCount: number;
  views: number;
};

export type AuthorDTO = AuthorSummary & {
  bio: string;
  coverUrl: string;
  videoCount: number;
  views: number;
};

export type VideoDTO = {
  id: number;
  slug: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationSeconds: number;
  views: number;
  likes: number;
  dislikes: number;
  publishedAt: string;
  author: AuthorSummary;
  folder: FolderSummary;
};

export type CommentDTO = {
  id: number;
  videoId: number;
  name: string;
  body: string;
  createdAt: string;
};

export type Catalog = {
  folders: FolderDTO[];
  authors: AuthorDTO[];
  videos: VideoDTO[];
};

const emptyCatalog: Catalog = { folders: [], authors: [], videos: [] };

/* ------------------------------------------------------------------ */
/*  Загрузка каталога (папки + авторы + видео)                         */
/* ------------------------------------------------------------------ */
async function loadCatalog(): Promise<Catalog> {
  await ensureSeed();

  const [videoRows, authorRows, folderRows] = await Promise.all([
    db
      .select({ video: videos, author: authors, folder: folders })
      .from(videos)
      .innerJoin(authors, eq(videos.authorId, authors.id))
      .innerJoin(folders, eq(videos.folderId, folders.id)),
    db.select().from(authors),
    db.select().from(folders),
  ]);

  const folderStats = new Map<number, { count: number; views: number }>();
  const authorStats = new Map<number, { count: number; views: number }>();

  for (const row of videoRows) {
    const folderStat = folderStats.get(row.video.folderId) ?? { count: 0, views: 0 };
    folderStat.count += 1;
    folderStat.views += row.video.views;
    folderStats.set(row.video.folderId, folderStat);

    const authorStat = authorStats.get(row.video.authorId) ?? { count: 0, views: 0 };
    authorStat.count += 1;
    authorStat.views += row.video.views;
    authorStats.set(row.video.authorId, authorStat);
  }

  const folderList: FolderDTO[] = [...folderRows]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((folder: FolderRow) => ({
      id: folder.id,
      slug: folder.slug,
      name: folder.name,
      emoji: folder.emoji,
      accent: folder.accent,
      description: folder.description,
      coverUrl: folder.coverUrl,
      videoCount: folderStats.get(folder.id)?.count ?? 0,
      views: folderStats.get(folder.id)?.views ?? 0,
    }));

  const authorList: AuthorDTO[] = authorRows.map((author: AuthorRow) => ({
    id: author.id,
    slug: author.slug,
    name: author.name,
    handle: author.handle,
    avatarUrl: author.avatarUrl,
    subscribers: author.subscribers,
    bio: author.bio,
    coverUrl: author.coverUrl,
    videoCount: authorStats.get(author.id)?.count ?? 0,
    views: authorStats.get(author.id)?.views ?? 0,
  }));

  const authorSummary = new Map<number, AuthorSummary>(
    authorList.map((author) => [
      author.id,
      {
        id: author.id,
        slug: author.slug,
        name: author.name,
        handle: author.handle,
        avatarUrl: author.avatarUrl,
        subscribers: author.subscribers,
      },
    ]),
  );

  const folderSummary = new Map<number, FolderSummary>(
    folderList.map((folder) => [
      folder.id,
      {
        id: folder.id,
        slug: folder.slug,
        name: folder.name,
        emoji: folder.emoji,
        accent: folder.accent,
      },
    ]),
  );

  const videoList: VideoDTO[] = videoRows
    .map(({ video, author, folder }: { video: VideoRow; author: AuthorRow; folder: FolderRow }) => ({
      id: video.id,
      slug: video.slug,
      title: video.title,
      description: video.description,
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      durationSeconds: video.durationSeconds,
      views: video.views,
      likes: video.likes,
      dislikes: video.dislikes,
      publishedAt: video.publishedAt.toISOString(),
      author: authorSummary.get(author.id)!,
      folder: folderSummary.get(folder.id)!,
    }))
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  return { folders: folderList, authors: authorList, videos: videoList };
}

let cache: { at: number; value: Catalog } | null = null;

export function invalidateCatalog() {
  cache = null;
}

export async function getCatalog(): Promise<Catalog> {
  if (cache && Date.now() - cache.at < 4000) return cache.value;
  try {
    const value = await loadCatalog();
    cache = { at: Date.now(), value };
    return value;
  } catch (error) {
    console.error("[normedia] catalog load failed", error);
    return emptyCatalog;
  }
}

/* ------------------------------------------------------------------ */
/*  Комментарии                                                        */
/* ------------------------------------------------------------------ */
export async function getCommentsForVideo(videoId: number): Promise<CommentDTO[]> {
  try {
    const rows = await db
      .select()
      .from(comments)
      .where(eq(comments.videoId, videoId))
      .orderBy(comments.createdAt);
    return rows.map(toCommentDTO);
  } catch (error) {
    console.error("[normedia] comments load failed", error);
    return [];
  }
}

function toCommentDTO(row: CommentRow): CommentDTO {
  return {
    id: row.id,
    videoId: row.videoId,
    name: row.name,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function addComment(input: {
  videoId: number;
  name: string;
  body: string;
}): Promise<CommentDTO | null> {
  try {
    const inserted = await db
      .insert(comments)
      .values({ videoId: input.videoId, name: input.name, body: input.body })
      .returning();
    return inserted[0] ? toCommentDTO(inserted[0]) : null;
  } catch (error) {
    console.error("[normedia] comment create failed", error);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Просмотры и реакции                                                */
/* ------------------------------------------------------------------ */
export async function registerView(videoId: number): Promise<void> {
  try {
    const rows = await db
      .select({ views: videos.views })
      .from(videos)
      .where(eq(videos.id, videoId))
      .limit(1);
    const row = rows[0];
    if (!row) return;

    await db.update(videos).set({ views: row.views + 1 }).where(eq(videos.id, videoId));
    invalidateCatalog();
  } catch (error) {
    console.error("[normedia] view update failed", error);
  }
}

export async function registerReaction(
  videoId: number,
  likeDelta: number,
  dislikeDelta: number,
): Promise<{ likes: number; dislikes: number } | null> {
  try {
    const rows = await db
      .select({ likes: videos.likes, dislikes: videos.dislikes })
      .from(videos)
      .where(eq(videos.id, videoId))
      .limit(1);
    const row = rows[0];
    if (!row) return null;

    const updated = await db
      .update(videos)
      .set({
        likes: Math.max(0, row.likes + likeDelta),
        dislikes: Math.max(0, row.dislikes + dislikeDelta),
      })
      .where(eq(videos.id, videoId))
      .returning({ likes: videos.likes, dislikes: videos.dislikes });

    invalidateCatalog();
    return updated[0] ?? null;
  } catch (error) {
    console.error("[normedia] reaction update failed", error);
    return null;
  }
}

