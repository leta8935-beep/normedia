# Как опубликовать Normedia на GitHub Pages

Сайт публикуется **только на GitHub Pages** — без Vercel, Neon и других хостингов.
Готовая статическая версия лежит в папке [`github-pages/`](./github-pages):
`index.html`, `styles.css`, `data.js` (весь контент), `app.js` (логика).

> GitHub Pages отдаёт только статические файлы (HTML/CSS/JS), поэтому сайт собран
> без сервера и базы данных. Лайки, комментарии и настройки субтитров хранятся
> в браузере посетителя (localStorage) — это нормальное ограничение Pages.

---

## Шаг 1. Создайте репозиторий на GitHub

1. Откройте [github.com/new](https://github.com/new).
2. Название — например `normedia`.
3. Оставьте пустым: **без** README, `.gitignore` и лицензии.
4. Нажмите **Create repository**.

## Шаг 2. Загрузите проект в репозиторий

Откройте терминал в папке проекта и выполните:

```bash
git init
git add .
git commit -m "Normedia: видео-хостинг на GitHub Pages"
git branch -M main
git remote add origin https://github.com/<ваш-логин>/normedia.git
git push -u origin main
```

Где `<ваш-логин>` — ваш логин на GitHub.

> Если Git попросит логин/пароль: в качестве пароля используйте **Personal Access Token**
> (Settings → Developer settings → Personal access tokens) или выполните
> `gh auth login` из [GitHub CLI](https://cli.github.com/).

## Шаг 3. Включите GitHub Pages

1. Откройте репозиторий на GitHub → **Settings** → **Pages** (в меню слева,
   раздел *Code and automation*).
2. В секции **Build and deployment** → **Source** выберите **Deploy from a branch**.
3. В **Branch** выберите `main`, в **Folder** — **/github-pages** → кнопка **Save**.
4. Подождите 1–2 минуты: в разделе **Actions** появится deployment.

## Шаг 4. Откройте сайт по ссылке

```
https://<ваш-логин>.github.io/normedia/
```

(Для репозитория с именем `<ваш-логин>.github.io` ссылка будет `https://<ваш-логин>.github.io/`.)

После публикации просто откройте ссылку в браузере — сайт уже работает:
каталог, папки, каналы, плеер со стеклянными субтитрами, лайки и комментарии.

---

## Как обновить сайт

Меняете файлы в `github-pages/` (например, `data.js` — видео, каналы, субтитры,
см. [CONTENT.md](./CONTENT.md)), затем:

```bash
git add .
git commit -m "Обновление контента"
git push
```

GitHub Pages сам пересоберёт сайт за 1–2 минуты — и по ссылке будет обновлённая версия.

---

## Свой домен (по желанию)

**Settings → Pages → Custom domain**: укажите домен и добавьте DNS-записи
у регистратора (обычно `CNAME` на `<ваш-логин>.github.io`).

---

## Если сайт не открывается

| Проблема | Решение |
| --- | --- |
| GitHub Pages показывает «404» | Проверьте, что в **Settings → Pages → Source** выбран `main` и папка `/github-pages`; дождитесь завершения Actions. |
| Белый экран | Откройте консоль браузера (F12): чаще всего ошибка в `data.js` — проверьте запятые и кавычки. |
| Видео не играет | Нужен интернет: ролики и обложки подгружаются с Pexels. `videoUrl` должен быть прямой ссылкой на MP4. |
| Пустой каталог | Убедитесь, что в `data.js` массивы `folders`, `authors`, `videos` не пустые и slug в видео совпадают с папкой и каналом. |
