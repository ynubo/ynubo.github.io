# ynubo.github.io

Личный сайт: [ynubo.github.io](https://ynubo.github.io/).

Гибрид референсов: аккуратные иконки и воздух от [yzewe.ru](https://yzewe.ru), карточки проектов от [jselyx.github.io](https://jselyx.github.io). Своя изюминка — молодой техно-стиль: крупный гротеск Unbounded, бетонный фон, Rust-оранжевый, бенто-сетка, терминалы и лёгкий соцсетевый глянец. Без сборщика, без фреймворков, без рекламы.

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
- Род деятельности: агент в боте, похожем на Айрис | Чат-менеджер. Бот — [@airis_cm_bot](https://t.me/airis_cm_bot), тег `#агент3`.
- Twitch и канал: [twitch.tv/ynuboq](https://twitch.tv/ynuboq) и [t.me/ynuboq](https://t.me/ynuboq).
- Проекты: Luma и этот сайт.
- Гостевая: giscus + GitHub Discussions.
- Статистика: GoatCounter, без cookies.

## Как добавить проект

Всё вручную, без сборки — в `projects/index.html`. Найди `<div class="cards-2">` и вставь новую карточку после последней (`#site`), перед закрывающим `</div>`:

```html
<article class="project" id="nova">
  <div class="project-top">
    <span class="ico"><svg class="ic" aria-hidden="true"><use href="#i-terminal"/></svg></span>
    <span class="num">003 / cli</span>
  </div>
  <span class="kind">CLI-утилита · Rust</span>
  <h3>Nova</h3>
  <p>Одно-два предложения: что делает проект и зачем он нужен.</p>
  <div class="term">
    <div class="term-bar"><i></i><i></i><i></i><em>nova ~ cli</em></div>
    <pre><span class="c">$</span> nova run
<span class="g">✓ готово</span></pre>
  </div>
  <div class="tags"><span class="chip">Rust</span><span class="chip">CLI</span></div>
  <div class="actions">
    <a class="btn solid" href="https://github.com/ynubo/nova" target="_blank" rel="noopener">
      <svg class="ic" aria-hidden="true"><use href="#i-github"/></svg>Репозиторий
    </a>
  </div>
</article>
```

- `id` — якорь для ссылки `/projects/#nova`.
- `num` — следующий номер (`003`, `004`, …).
- Иконки: `#i-terminal`, `#i-code`, `#i-computer`, `#i-crab`, `#i-palette`, полный список — в `js/layout.js`.
- Хочешь выделить карточку цветом — добавь класс `feature` к `<article class="project feature">` (как у Luma).
- Блок `.term` необязателен: без него карточка просто станет короче.
- Внешние ссылки — с `target="_blank" rel="noopener"`.
- На главной проект можно добавить строкой в список «Сейчас» в `index.html`.

После правок:

```sh
git add projects/index.html
git commit -m "projects: add Nova"
git push origin main
```

GitHub Pages обновится сам за минуту-две. Sitemap менять не нужно — это тот же адрес `/projects/`.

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
