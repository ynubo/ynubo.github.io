# ynubo.github.io

Личный сайт: [ynubo.github.io](https://ynubo.github.io/).

Гибрид референсов: аккуратные иконки и воздух от [yzewe.ru](https://yzewe.ru), карточки проектов от [jselyx.github.io](https://jselyx.github.io). Своя изюминка — молодой техно-стиль: крупный гротеск Unbounded, бетонный фон, Rust-оранжевый, бенто-сетка, терминалы и лёгкий соцсетевый глянец. Без сборщика, без фреймворков, без рекламы.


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
js/layout.js          общий каркас: спрайт иконок, верхняя полоса
js/site.js            тема, discord, копирование, реакции
favicon.svg           иконка
site.webmanifest      PWA-манифест
robots.txt            robots
sitemap.xml           карта сайта
```
