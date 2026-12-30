/*
 * Оглавление книги. Данные используются для бокового меню, оглавления на
 * главной странице, ссылок «назад/вперёд», поиска и списка прочитанного.
 *
 * Статусы глав:
 *   "ready"   — глава переведена и доступна;
 *   "planned" — глава ещё не готова (в оглавлении показана серым).
 *
 * Чтобы добавить новую готовую главу: создайте chapters/NN-slug.html,
 * поменяйте status на "ready", укажите href и id разделов (совпадают с id
 * заголовков <h2> в главе) и пересоберите поисковый индекс:
 *   python3 tools/build_index.py
 */
window.BOOK_TOC = {
  edition: "3-е издание (2026)",
  updated: "30 декабря 2026",
  chapters: [
    {
      id: "01-start", num: "1", title: "Начало работы", short: "Начало работы",
      desc: "Установка Rust, первая программа «Hello, world!» и знакомство с Cargo.",
      status: "ready", href: "chapters/01-start.html",
      sections: [
        { id: "ustanovka", title: "1.1. Установка" },
        { id: "hello-world", title: "1.2. Hello, world!" },
        { id: "cargo", title: "1.3. Cargo: сборка и запуск" }
      ]
    },
    {
      id: "02-guessing-game", num: "2", title: "Игра «Угадай число»", short: "Угадай число",
      desc: "Первая настоящая программа: ввод с клавиатуры, случайное число, цикл и сравнение.",
      status: "ready", href: "chapters/02-guessing-game.html",
      sections: [
        { id: "zagadka", title: "2.1. Как устроена игра" },
        { id: "vvod", title: "2.2. Читаем догадку" },
        { id: "sluchaynoe-chislo", title: "2.3. Случайное число" },
        { id: "sravnenie", title: "2.4. Сравниваем с секретом" },
        { id: "cikl", title: "2.5. Цикл и выход из игры" },
        { id: "itog", title: "2.6. Итоговый код" }
      ]
    },
    {
      id: "03-concepts", num: "3", title: "Основные концепции", short: "Основы языка",
      desc: "Переменные, типы данных, функции, комментарии, условия и циклы.",
      status: "ready", href: "chapters/03-concepts.html",
      sections: [
        { id: "peremennye", title: "3.1. Переменные и изменяемость" },
        { id: "tipy-dannyh", title: "3.2. Типы данных" },
        { id: "funkcii", title: "3.3. Функции" },
        { id: "kommentarii", title: "3.4. Комментарии" },
        { id: "upravlenie", title: "3.5. Условия и циклы" }
      ]
    },
    {
      id: "04-ownership", num: "4", title: "Владение (ownership)", short: "Владение",
      desc: "Как Rust управляет памятью без сборщика мусора: владение, заимствование и срезы.",
      status: "ready", href: "chapters/04-ownership.html",
      sections: [
        { id: "chto-takoe-vladenie", title: "4.1. Что такое владение" },
        { id: "ssylki", title: "4.2. Ссылки и заимствование" },
        { id: "srezy", title: "4.3. Срезы" }
      ]
    },
    {
      id: "05-structs", num: "5", title: "Структуры", short: "Структуры",
      desc: "Свои типы данных: структуры, поля, методы и пример программы.",
      status: "ready", href: "chapters/05-structs.html",
      sections: [
        { id: "opredelenie-struktur", title: "5.1. Определение структур" },
        { id: "primer-struktur", title: "5.2. Пример со структурами" },
        { id: "metody", title: "5.3. Методы" }
      ]
    },
    {
      id: "06-enums", num: "6", title: "Перечисления и match", short: "Перечисления",
      desc: "Перечисления, сопоставление с образцом и конструкции match, if let, let...else.",
      status: "ready", href: "chapters/06-enums.html",
      sections: [
        { id: "perechisleniya", title: "6.1. Перечисления" },
        { id: "match", title: "6.2. Конструкция match" },
        { id: "if-let", title: "6.3. if let и let...else" }
      ]
    },
    {
      id: "07-modules", num: "7", title: "Пакеты, крейты и модули", short: "Пакеты и модули",
      desc: "Как устроены большие проекты: пакеты, крейты, модули, пути и use.",
      status: "ready", href: "chapters/07-modules.html",
      sections: [
        { id: "pakety-i-kreity", title: "7.1. Пакеты и крейты" },
        { id: "moduli", title: "7.2. Модули" },
        { id: "puti", title: "7.3. Пути" },
        { id: "use", title: "7.4. Ключевое слово use" },
        { id: "fajly", title: "7.5. Модули в отдельных файлах" }
      ]
    },
    {
      id: "08-collections", num: "8", title: "Коллекции", short: "Коллекции",
      desc: "Векторы, строки и хеш-таблицы — три главные коллекции стандартной библиотеки.",
      status: "ready", href: "chapters/08-collections.html",
      sections: [
        { id: "vektory", title: "8.1. Векторы" },
        { id: "stroki", title: "8.2. Строки" },
        { id: "hesh-tablicy", title: "8.3. Хеш-таблицы" }
      ]
    },
    {
      id: "09-errors", num: "9", title: "Обработка ошибок", short: "Ошибки",
      desc: "panic!, Result и осознанный выбор между «упасть» и «обработать».",
      status: "ready", href: "chapters/09-errors.html",
      sections: [
        { id: "panic", title: "9.1. panic!" },
        { id: "result", title: "9.2. Result" },
        { id: "kogda-panic", title: "9.3. Когда panic!, а когда Result" }
      ]
    },
    {
      id: "10-generics", num: "10", title: "Обобщённые типы, трейты и времена жизни", short: "Generics и трейты",
      desc: "Код, который работает с разными типами: обобщения, трейты и времена жизни.",
      status: "ready", href: "chapters/10-generics.html",
      sections: [
        { id: "obobshennye-tipy", title: "10.1. Обобщённые типы" },
        { id: "trejty", title: "10.2. Трейты" },
        { id: "vremena-zhizni", title: "10.3. Времена жизни" }
      ]
    },
    {
      id: "11-tests", num: "11", title: "Автоматические тесты", short: "Тесты",
      desc: "Пишем тесты, управляем их запуском и организуем в проекте.",
      status: "ready", href: "chapters/11-tests.html",
      sections: [
        { id: "kak-pisat-testy", title: "11.1. Как писать тесты" },
        { id: "kak-zapuskat-testy", title: "11.2. Как запускать тесты" },
        { id: "organizaciya-testov", title: "11.3. Организация тестов" }
      ]
    },
    {
      id: "12-grep", num: "12", title: "Проект: консольная утилита", short: "Проект grep",
      desc: "Собираем мини-grep: аргументы, файлы, ошибки, TDD и переменные окружения.",
      status: "ready", href: "chapters/12-grep.html",
      sections: [
        { id: "argumenty", title: "12.1. Аргументы командной строки" },
        { id: "chtenie-fajla", title: "12.2. Чтение файла" },
        { id: "refaktoring-i-oshibki", title: "12.3. Рефакторинг и ошибки" },
        { id: "tdd", title: "12.4. Разработка через тестирование" },
        { id: "peremennaya-okruzheniya", title: "12.5. Переменные окружения" },
        { id: "stderr", title: "12.6. Вывод ошибок в stderr" }
      ]
    },
    {
      id: "13-iterators", num: "13", title: "Итераторы и замыкания", short: "Итераторы",
      desc: "Функциональный стиль в Rust: замыкания, итераторы и их производительность.",
      status: "ready", href: "chapters/13-iterators.html",
      sections: [
        { id: "zamykaniya", title: "13.1. Замыкания" },
        { id: "iteratory", title: "13.2. Итераторы" },
        { id: "uluchshenie-proekta", title: "13.3. Улучшаем проект" },
        { id: "proizvoditelnost", title: "13.4. Производительность" }
      ]
    },
    {
      id: "14-cargo", num: "14", title: "Cargo и crates.io", short: "Cargo",
      desc: "Профили сборки, публикация крейтов, рабочие пространства и расширения Cargo.",
      status: "ready", href: "chapters/14-cargo.html",
      sections: [
        { id: "profili-sborki", title: "14.1. Профили сборки" },
        { id: "publikaciya", title: "14.2. Публикация крейта" },
        { id: "rabochie-prostranstva", title: "14.3. Рабочие пространства" },
        { id: "ustanovka", title: "14.4. Установка программ" },
        { id: "svoi-komandy", title: "14.5. Свои команды Cargo" }
      ]
    },
    {
      id: "15-smart-pointers", num: "15", title: "Умные указатели", short: "Умные указатели",
      desc: "Box, Deref, Drop, Rc, RefCell и борьба с циклами ссылок.",
      status: "ready", href: "chapters/15-smart-pointers.html",
      sections: [
        { id: "box", title: "15.1. Box<T>" },
        { id: "deref", title: "15.2. Deref" },
        { id: "drop", title: "15.3. Drop" },
        { id: "rc", title: "15.4. Rc<T>" },
        { id: "refcell", title: "15.5. RefCell<T>" },
        { id: "cikly-ssylok", title: "15.6. Циклы ссылок" }
      ]
    },
    {
      id: "16-concurrency", num: "16", title: "Многопоточность без страха", short: "Многопоточность",
      desc: "Потоки, каналы, разделяемая память и трейты Send и Sync.",
      status: "ready", href: "chapters/16-concurrency.html",
      sections: [
        { id: "potoki", title: "16.1. Потоки" },
        { id: "kanaly", title: "16.2. Каналы" },
        { id: "obshee-sostoyanie", title: "16.3. Общее состояние" },
        { id: "send-i-sync", title: "16.4. Send и Sync" }
      ]
    },
    {
      id: "17-async", num: "17", title: "Асинхронность: async и await", short: "Async/await",
      desc: "async, await, futures и streams: конкурентность без лишних потоков.",
      status: "ready", href: "chapters/17-async.html",
      sections: [
        { id: "futures-i-async", title: "17.1. Futures и синтаксис async" },
        { id: "konkurentnost-s-async", title: "17.2. Конкурентность с async" },
        { id: "neskolko-futures", title: "17.3. Несколько futures" },
        { id: "streams", title: "17.4. Streams" },
        { id: "trejty-dlya-async", title: "17.5. Трейты для async" },
        { id: "futures-zadachi-potoki", title: "17.6. Futures, задачи и потоки" }
      ]
    },
    {
      id: "18-oop", num: "18", title: "Объектно-ориентированные возможности", short: "ООП в Rust",
      desc: "Что общего у Rust с ООП: трейт-объекты и паттерны проектирования.",
      status: "ready", href: "chapters/18-oop.html",
      sections: [
        { id: "priznaki-oop", title: "18.1. Признаки ООП" },
        { id: "trejt-obekty", title: "18.2. Трейт-объекты" },
        { id: "oop-patterny", title: "18.3. ООП-паттерны" }
      ]
    },
    {
      id: "19-patterns", num: "19", title: "Шаблоны и сопоставление с образцом", short: "Шаблоны",
      desc: "Все места, где работают шаблоны, и их синтаксис.",
      status: "ready", href: "chapters/19-patterns.html",
      sections: [
        { id: "gde-shablony", title: "19.1. Где можно использовать шаблоны" },
        { id: "operezhimye", title: "19.2. Опровержимые и неопровержимые шаблоны" },
        { id: "sintaksis-shablonov", title: "19.3. Синтаксис шаблонов" }
      ]
    },
    {
      id: "20-advanced", num: "20", title: "Продвинутые возможности", short: "Продвинутое",
      desc: "unsafe, продвинутые трейты, типы, функции и макросы.",
      status: "ready", href: "chapters/20-advanced.html",
      sections: [
        { id: "unsafe-rust", title: "20.1. Unsafe Rust" },
        { id: "prodvinutye-trejty", title: "20.2. Продвинутые трейты" },
        { id: "prodvinutye-tipy", title: "20.3. Продвинутые типы" },
        { id: "funkcii-i-zamykaniya", title: "20.4. Функции и замыкания" },
        { id: "makrosy", title: "20.5. Макросы" }
      ]
    },
    {
      id: "21-web-server", num: "21", title: "Финальный проект: многопоточный веб-сервер", short: "Веб-сервер",
      desc: "Пишем многопоточный веб-сервер с пулом потоков и аккуратным завершением.",
      status: "planned", href: null,
      sections: [
        { id: null, title: "21.1. Однопоточный сервер" },
        { id: null, title: "21.2. Многопоточный сервер" },
        { id: null, title: "21.3. Корректное завершение" }
      ]
    },
    {
      id: "22-appendix", num: "22", title: "Приложения", short: "Приложения",
      desc: "Ключевые слова, операторы, выводимые трейты, инструменты, издания и другое.",
      status: "planned", href: null,
      sections: [
        { id: null, title: "22.1. Ключевые слова" },
        { id: null, title: "22.2. Операторы и символы" },
        { id: null, title: "22.3. Выводимые трейты" },
        { id: null, title: "22.4. Полезные инструменты" },
        { id: null, title: "22.5. Издания (editions)" },
        { id: null, title: "22.6. Переводы книги" },
        { id: null, title: "22.7. Как устроен nightly Rust" }
      ]
    }
  ]
};
