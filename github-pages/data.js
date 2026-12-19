/* ============================================================================
   NORMEDIA — файл контента (GitHub Pages)
   ----------------------------------------------------------------------------
   Весь сайт задаётся этим файлом. Чтобы добавить видео, канал или папку —
   просто добавьте объект в соответствующий массив и сохраните файл.
   Подробная инструкция — в CONTENT.md
   ============================================================================ */
(function () {
  /* Настройки сайта и субтитров */
  const site = {
    name: "Normedia",
    tagline: "Видео, которое стоит смотреть",
    description:
      "Normedia — видео-хостинг на GitHub Pages: видео, папки и каналы задаются в файле data.js.",
    /* Стеклянные субтитры: значения по умолчанию (зритель может изменить в плеере) */
    subtitles: {
      enabledByDefault: true, // false — субтитры выключены по умолчанию
      style: "glass", // "glass" | "aurora" | "cinema"
      size: "md", // "sm" | "md" | "lg"
      position: "bottom", // "bottom" | "top"
      language: "RU",
    },
  };

  /* Папки каталога. Чтобы добавить папку — добавьте объект в массив. */
  const folders = [
    {
      slug: "priroda", // уникальный, латиница и дефисы — попадёт в адрес #/folder/priroda
      name: "Природа",
      emoji: "🌿",
      description:
        "Лес, горы и вода: живые съёмки без монтажа и цветокоррекции. Спокойное видео для перезагрузки.",
      coverUrl:
        "https://images.pexels.com/photos/34033024/pexels-photo-34033024.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675",
      accent: "#34d399", // HEX-цвет акцента папки
      sortOrder: 1,
    },
  ];

  /* Каналы (авторы). Чтобы создать канал — добавьте объект в массив. */
  const authors = [
    {
      slug: "severniy-svet", // адрес #/author/severniy-svet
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

  /* Видео. Чтобы добавить видео — добавьте объект в массив.
     videoUrl должен быть ПРЯМОЙ ссылкой на MP4-файл. */
  const videos = [
    {
      slug: "voda-veter-i-tishina", // адрес #/video/voda-veter-i-tishina
      title: "Вода, ветер и тишина — съёмка у воды",
      description:
        "70 секунд без музыки и монтажа: только вода, ветер и свет. Снято на набережной ранним утром. #природа #озеро #безмонтажа",
      author: "severniy-svet", // slug канала из массива authors
      folder: "priroda", // slug папки из массива folders
      videoUrl:
        "https://videos.pexels.com/video-files/5289508/5289508-hd_1920_1080_24fps.mp4",
      thumbnailUrl:
        "https://images.pexels.com/videos/5289508/pexels-photo-5289508.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675",
      durationSeconds: 70,
      views: 128400,
      likes: 5400,
      publishedAt: "2026-11-02T09:00:00.000Z",
      /* Стартовые комментарии (показываются вместе с комментариями зрителей) */
      comments: [
        { name: "Роман Ким", body: "Поставил фоновой и работаю под такой звук. Идеально." },
        { name: "Алина Морозова", body: "Семьдесят секунд, за которые скролл наконец останавливается." },
      ],
      /* Стеклянные субтитры: start/end — секунды от начала видео */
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

  window.NORMEDIA = { site, folders, authors, videos };
})();
