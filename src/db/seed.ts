import { eq, inArray, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { authors, comments, folders, videos } from "@/db/schema";
import { authors as authorContent } from "@/content/authors";
import { folders as folderContent } from "@/content/folders";
import { videos as videoContent } from "@/content/videos";

/**
 * Синхронизация базы данных с файлами контента (src/content/*.ts).
 *
 * Как это работает:
 *  1. Папки, каналы и видео из файлов добавляются в базу или обновляются (по slug).
 *  2. Всё, чего нет в файлах, удаляется из базы (комментарии к удаляемым видео удалятся каскадом).
 *  3. Счётчики views / likes / dislikes / subscribers в базе НЕ сбрасываются —
 *     файлы задают только стартовые значения при первом появлении записи.
 *
 * Правки в файлах подтягиваются автоматически при следующем запросе к сайту.
 * Подробности: CONTENT.md
 */

let syncPromise: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!syncPromise) {
    syncPromise = syncContent().catch((error) => {
      syncPromise = null;
      console.error("[normedia] content sync failed", error);
    });
  }
  return syncPromise;
}

export function resetContentCache() {
  syncPromise = null;
}

async function syncContent() {
  /* ---------- 1. Папки ---------- */
  for (const folder of folderContent) {
    await db
      .insert(folders)
      .values({
        slug: folder.slug,
        name: folder.name,
        emoji: folder.emoji,
        description: folder.description,
        coverUrl: folder.coverUrl,
        accent: folder.accent,
        sortOrder: folder.sortOrder,
      })
      .onConflictDoUpdate({
        target: folders.slug,
        set: {
          name: folder.name,
          emoji: folder.emoji,
          description: folder.description,
          coverUrl: folder.coverUrl,
          accent: folder.accent,
          sortOrder: folder.sortOrder,
        },
      });
  }

  /* ---------- 2. Каналы (авторы) ---------- */
  for (const author of authorContent) {
    await db
      .insert(authors)
      .values({
        slug: author.slug,
        name: author.name,
        handle: author.handle,
        bio: author.bio,
        avatarUrl: author.avatarUrl,
        coverUrl: author.coverUrl,
        subscribers: author.subscribers,
      })
      .onConflictDoUpdate({
        target: authors.slug,
        set: {
          name: author.name,
          handle: author.handle,
          bio: author.bio,
          avatarUrl: author.avatarUrl,
          coverUrl: author.coverUrl,
        },
      });
  }

  /* ---------- 3. Идентификаторы ---------- */
  const [folderRows, authorRows] = await Promise.all([
    db.select({ id: folders.id, slug: folders.slug }).from(folders),
    db.select({ id: authors.id, slug: authors.slug }).from(authors),
  ]);
  const folderIdBySlug = new Map(folderRows.map((row) => [row.slug, row.id]));
  const authorIdBySlug = new Map(authorRows.map((row) => [row.slug, row.id]));

  /* ---------- 4. Видео ---------- */
  const videoSlugs = videoContent.map((video) => video.slug);

  for (const video of videoContent) {
    const folderId = folderIdBySlug.get(video.folder);
    const authorId = authorIdBySlug.get(video.author);
    if (!folderId || !authorId) {
      console.warn(
        `[normedia] видео "${video.slug}" пропущено: нет папки "${video.folder}" или канала "${video.author}"`,
      );
      continue;
    }

    await db
      .insert(videos)
      .values({
        slug: video.slug,
        title: video.title,
        description: video.description,
        authorId,
        folderId,
        videoUrl: video.videoUrl,
        thumbnailUrl: video.thumbnailUrl,
        durationSeconds: video.durationSeconds,
        views: video.views,
        likes: video.likes,
        dislikes: 0,
        publishedAt: new Date(video.publishedAt),
      })
      .onConflictDoUpdate({
        target: videos.slug,
        set: {
          title: video.title,
          description: video.description,
          authorId,
          folderId,
          videoUrl: video.videoUrl,
          thumbnailUrl: video.thumbnailUrl,
          durationSeconds: video.durationSeconds,
          publishedAt: new Date(video.publishedAt),
        },
      });
  }

  /* ---------- 5. Удаляем то, чего нет в файлах ---------- */
  if (videoSlugs.length > 0) {
    await db.delete(videos).where(notInArray(videos.slug, videoSlugs));
  } else {
    await db.delete(videos);
  }

  const authorSlugs = authorContent.map((author) => author.slug);
  if (authorSlugs.length > 0) {
    await db.delete(authors).where(notInArray(authors.slug, authorSlugs));
  } else {
    await db.delete(authors);
  }

  const folderSlugs = folderContent.map((folder) => folder.slug);
  if (folderSlugs.length > 0) {
    await db.delete(folders).where(notInArray(folders.slug, folderSlugs));
  } else {
    await db.delete(folders);
  }

  /* ---------- 6. Стартовые комментарии ---------- */
  const videoRows = videoSlugs.length
    ? await db
        .select({ id: videos.id, slug: videos.slug })
        .from(videos)
        .where(inArray(videos.slug, videoSlugs))
    : [];

  for (const row of videoRows) {
    const content = videoContent.find((video) => video.slug === row.slug);
    const seedComments = content?.comments ?? [];
    if (seedComments.length === 0) continue;

    const existing = await db
      .select({ id: comments.id })
      .from(comments)
      .where(eq(comments.videoId, row.id))
      .limit(1);
    if (existing.length > 0) continue;

    await db.insert(comments).values(
      seedComments.map((comment) => ({
        videoId: row.id,
        name: comment.name,
        body: comment.body,
      })),
    );
  }

  console.log(
    `[normedia] контент синхронизирован: ${folderContent.length} папок, ${authorContent.length} каналов, ${videoContent.length} видео`,
  );
}
