# ynubo.github.io

Личный сайт: [ynubo.github.io](https://ynubo.github.io/).

Гибрид референсов: M3-строки и аккуратные иконки от [yzewe.ru](https://yzewe.ru), воздух и карточки проектов от [jselyx.github.io](https://jselyx.github.io). Своя изюминка — молодой техно-стиль: крупный гротеск Unbounded, бетонный фон, Rust-оранжевый, бенто-сетка, терминалы и лёгкий соцсетевый глянец. Без сборщика, без фреймворков, без рекламы.

## Страницы

| путь | что |
| --- | --- |
| `/` | главная: профиль, Twitch, контакты, ссылки, гостевая |
| `/projects/` | проекты: Luma и этот сайт |
| `/about/` | обо мне, стек, ссылки, приватность |
| `/404.html` | запасной ответ GitHub Pages на неизвестный адрес |

Лишние страницы (`/now`, `/links`, `/stack`, `/contact`, `/privacy`, `/projects/luma`) удалены — их содержимое перенесено на главную, в «Проекты» и «Обо мне».

## Что зафиксировано

- Только 3 страницы: главная, проекты, обо мне.
- Только русский язык.
- Тёмная и светлая темы, по умолчанию — системная; выбор запоминается.
- Из личного — только ISTP-T. Без города, возраста, настоящего имени и Telegram ID.
- Twitch и канал: [twitch.tv/ynuboq](https://twitch.tv/ynuboq) и [t.me/ynuboq](https://t.me/ynuboq).
- Проекты: Luma и этот сайт.
- Гостевая: giscus + GitHub Discussions.
- Статистика: GoatCounter, без cookies.

## Гостевая (giscus)

В `index.html` у `#giscus` уже указан `data-category-id`, но giscus работает только при включённых **Discussions**. Если виджет пишет об ошибке:

1. В настройках репозитория включить **Discussions**.
2. Создать категорию с названием **Гостевая** (тип Announcements или Open).
3. Открыть [giscus.app](https://giscus.app/ru), указать репозиторий `ynubo/ynubo.github.io`, категорию «Гостевая» и скопировать актуальный `data-category-id`.
4. Обновить ID в `index.html`:

```html
data-category-id="DIC_kwDOSVIKWc4..."
```

Пока ID пустой, `js/site.js` не грузит виджет и оставляет ссылку на Telegram.

## Статистика (GoatCounter)

Код сайта задаётся атрибутом на `<html>`:

```html
<html ... data-analytics="ynubo">
```

Это включает `https://ynubo.goatcounter.com/count`. Если аккаунт ещё не создан — зарегистрируйся на [goatcounter.com](https://www.goatcounter.com/) с кодом `ynubo` (или поменяй атрибут на свой код). Чтобы отключить статистику совсем, убери атрибут или поставь `data-analytics=""`.

GoatCounter не использует cookies и не собирает персональные данные.

## Локальный запуск

```sh
python3 -m http.server 8000
```

Открыть `http://localhost:8000/`. Все пути абсолютные (`/css/site.css`), поэтому открывать файл напрямую через `file://` не стоит.

## Структура

```
index.html            главная
projects/index.html   проекты
about/index.html      обо мне + приватность
404.html              страница 404
css/site.css          токены, типографика, карточки, адаптив
js/layout.js          общий каркас: спрайт иконок, верхняя полоса, GoatCounter
js/site.js            тема, появление секций, копирование, giscus
favicon.svg           иконка
site.webmanifest      PWA-манифест
robots.txt            robots
sitemap.xml           карта сайта
```
