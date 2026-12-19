/**
 * Глобальные настройки сайта Normedia.
 * Изменяются только разработчиком — файл загружается при сборке.
 */
export const siteConfig = {
  name: "Normedia",
  tagline: "Видео, которое стоит смотреть",
  description:
    "Normedia — видео-хостинг на файлах: видео, папки и каналы задаются разработчиком в коде.",
  /**
   * Стеклянные субтитры.
   * enabledByDefault — показывать субтитры сразу при открытии (зритель может отключить кнопкой CC).
   * style    — «glass» | «aurora» | «cinema»
   * size     — «sm» | «md» | «lg»
   * position — «bottom» | «top»
   */
  subtitles: {
    enabledByDefault: true,
    style: "glass" as "glass" | "aurora" | "cinema",
    size: "md" as "sm" | "md" | "lg",
    position: "bottom" as "bottom" | "top",
    language: "RU",
  },
};
