/**
 * Видео Normedia.
 * Чтобы добавить видео — добавьте объект в этот массив (подробнее: CONTENT.md).
 *
 * Субтитры (subtitles):
 *   start и end — секунды от начала видео
 *   text — реплика на русском языке
 *   Субтитры рисуются стеклянным блоком поверх кадра,
 *   зритель может отключить их кнопкой CC или выбрать стиль/размер/позицию.
 */
export type SubtitleCue = {
  start: number;
  end: number;
  text: string;
};

export type CommentSeed = { name: string; body: string };

export type VideoContent = {
  slug: string; // уникальный идентификатор — используется в адресе /watch/<slug>
  title: string;
  description: string;
  author: string; // slug автора из authors.ts
  folder: string; // slug папки из folders.ts
  videoUrl: string; // прямая ссылка на MP4
  thumbnailUrl: string;
  durationSeconds: number;
  views: number; // стартовое число просмотров (вставляется в базу только при первом размещении)
  likes: number; // стартовое число лайков
  publishedAt: string; // ISO-дата
  subtitles: SubtitleCue[];
  comments?: CommentSeed[]; // стартовые комментарии (вставляются только если у видео их ещё нет)
};

export const videos: VideoContent[] = [
  {
    slug: "voda-veter-i-tishina",
    title: "Вода, ветер и тишина — съёмка у воды",
    description:
      "70 секунд без музыки и монтажа: только вода, ветер и свет. Снято на набережной ранним утром. #природа #озеро #безмонтажа",
    author: "severniy-svet",
    folder: "priroda",
    videoUrl:
      "https://videos.pexels.com/video-files/5289508/5289508-hd_1920_1080_24fps.mp4",
    thumbnailUrl:
      "https://images.pexels.com/videos/5289508/pexels-photo-5289508.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675",
    durationSeconds: 70,
    views: 128400,
    likes: 5400,
    publishedAt: "2026-11-02T09:00:00.000Z",
    comments: [
      { name: "Роман Ким", body: "Поставил фоновой и работаю под такой звук. Идеально." },
      { name: "Алина Морозова", body: "Семьдесят секунд, за которые скролл наконец останавливается." },
    ],
    subtitles: [
      { start: 0.2, end: 5.8, text: "Тишина у воды. Утро, раннее утро." },
      { start: 6.4, end: 12.2, text: "Ветер касается поверхности едва-едва." },
      { start: 13.0, end: 18.6, text: "Ни музыки, ни монтажа, ни голоса —" },
      { start: 19.2, end: 24.8, text: "только вода, ветер и свет." },
      { start: 25.6, end: 31.4, text: "Каждая волна набегает и уходит молча." },
      { start: 32.0, end: 37.5, text: "Камера не движется — движется время." },
      { start: 38.2, end: 43.6, text: "Так звучит тишина, если к ней прислушаться." },
      { start: 44.4, end: 50.0, text: "Свет меняется каждую секунду —" },
      { start: 50.6, end: 56.0, text: "вода возвращает небу ровно половину." },
      { start: 56.8, end: 62.4, text: "Оставайтесь столько, сколько захотите." },
      { start: 63.0, end: 69.5, text: "Normedia: видео, которое стоит смотреть." },
    ],
  },
];
