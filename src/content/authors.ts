/**
 * Каналы (авторы) Normedia.
 * Чтобы создать новый канал — добавьте объект в этот массив.
 * Подробная инструкция: CONTENT.md
 */
export type AuthorContent = {
  slug: string; // уникальный идентификатор (латиница, дефисы) — используется в адресах
  name: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  subscribers: number; // стартовое число подписчиков (дальше растёт в базе)
};

export const authors: AuthorContent[] = [
  {
    slug: "severniy-svet",
    name: "Северный свет",
    handle: "@northlight",
    bio: "Снимаю природу и путешествия с подвеса. Только живые кадры: без монтажа и цветокоррекции.",
    avatarUrl:
      "https://images.pexels.com/photos/39283772/pexels-photo-39283772.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=200&h=200",
    coverUrl:
      "https://images.pexels.com/photos/41667004/pexels-photo-41667004.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675",
    subscribers: 48200,
  },
];
