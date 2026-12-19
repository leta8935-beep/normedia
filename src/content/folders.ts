/**
 * Папки каталога Normedia (поле = папка для видео).
 * Чтобы добавить папку — добавьте объект в этот массив.
 * Подробнее: CONTENT.md
 */
export type FolderContent = {
  slug: string; // уникальный идентификатор (латиница, дефисы) — используется в адресах
  name: string;
  emoji: string;
  description: string;
  coverUrl: string;
  accent: string; // любой HEX-цвет для акцента
  sortOrder: number;
};

export const folders: FolderContent[] = [
  {
    slug: "priroda",
    name: "Природа",
    emoji: "🌿",
    description:
      "Лес, горы и вода: живые съёмки без монтажа и цветокоррекции. Спокойное видео для перезагрузки.",
    coverUrl:
      "https://images.pexels.com/photos/34033024/pexels-photo-34033024.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675",
    accent: "#34d399",
    sortOrder: 1,
  },
];
