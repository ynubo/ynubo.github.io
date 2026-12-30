#!/usr/bin/env python3
"""Собирает assets/search-index.js из готовых глав (chapters/*.html).

Запуск из корня проекта:
    python3 tools/build_index.py

Скрипт не нужен для работы сайта — он лишь обновляет поисковый индекс.
Запускайте его после добавления новой главы или правки текста.
"""
import glob
import html
import json
import os
import re
from datetime import date
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS_DIR = os.path.join(ROOT, "chapters")
OUT_FILE = os.path.join(ROOT, "assets", "search-index.js")
MAX_TEXT = 2600

BLOCK_TAGS = {
    "p", "div", "li", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6",
    "tr", "td", "th", "table", "blockquote", "details", "summary", "br", "hr",
}


class TextExtractor(HTMLParser):
    """Превращает HTML в плоский текст; пропускает <pre>, <script>, <style>."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip_depth = 0
        self.skip_tags = {"pre", "script", "style", "nav"}

    def handle_starttag(self, tag, attrs):
        if tag in self.skip_tags:
            self.skip_depth += 1
        elif self.skip_depth == 0 and tag in BLOCK_TAGS:
            self.parts.append(" ")

    def handle_endtag(self, tag):
        if tag in self.skip_tags:
            self.skip_depth = max(0, self.skip_depth - 1)
        elif self.skip_depth == 0 and tag in BLOCK_TAGS:
            self.parts.append(" ")

    def handle_data(self, data):
        if self.skip_depth == 0:
            self.parts.append(data)

    def text(self):
        raw = "".join(self.parts)
        return re.sub(r"\s+", " ", raw).strip()


def html_to_text(fragment: str) -> str:
    p = TextExtractor()
    p.feed(fragment)
    p.close()
    return p.text()


def strip_tags(fragment: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def parse_chapter(path: str):
    src = open(path, encoding="utf-8").read()
    m = re.search(r"<title>\s*Глава\s+(\d+)\.\s*(.*?)\s+—", src)
    if not m:
        raise SystemExit(f"Не найден заголовок главы в {path}")
    num, chapter_title = m.group(1), html.unescape(m.group(2)).strip()
    page = "chapters/" + os.path.basename(path)

    h2_re = re.compile(r'<h2\s+id="([^"]+)"([^>]*)>(.*?)</h2>', re.S)
    matches = list(h2_re.finditer(src))
    entries = []
    for i, m in enumerate(matches):
        sec_id = m.group(1)
        attrs = m.group(2)
        inner = m.group(3)
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(src)
        # останавливаемся на блоке «Что запомнить» и на конце статьи
        for stop in ("<div class=\"keypoints\"", "</article>"):
            pos = src.find(stop, start, end)
            if pos != -1:
                end = pos
        segment = src[start:end]

        km = re.search(r'data-keywords="([^"]*)"', attrs)
        keywords = html.unescape(km.group(1)) if km else ""

        # «<span class="h-num">3.1</span> Переменные...» -> «3.1. Переменные...»
        nm = re.match(r'\s*<span class="h-num">([^<]+)</span>\s*(.*)', inner, re.S)
        if nm:
            section_title = f"{nm.group(1).strip()}. {strip_tags(nm.group(2))}"
        else:
            section_title = strip_tags(inner)

        text = html_to_text(segment)
        if len(text) > MAX_TEXT:
            cut = text[:MAX_TEXT]
            cut = cut[: cut.rfind(" ")] if " " in cut else cut
            text = cut + "…"

        entries.append({
            "chapterId": os.path.splitext(os.path.basename(path))[0],
            "chapterNum": num,
            "chapterTitle": chapter_title,
            "page": page,
            "section": sec_id,
            "sectionTitle": section_title,
            "keywords": keywords,
            "text": text,
        })
    return entries


def main():
    files = sorted(glob.glob(os.path.join(CHAPTERS_DIR, "*.html")))
    entries = []
    for path in files:
        entries.extend(parse_chapter(path))
    data = {
        "generated": date.today().isoformat(),
        "entries": entries,
    }
    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("/* Файл сгенерирован tools/build_index.py — не редактируйте вручную. */\n")
        f.write("window.SEARCH_INDEX = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    size = os.path.getsize(OUT_FILE) / 1024
    print(f"Глав: {len(files)}, разделов: {len(entries)}, размер индекса: {size:.1f} КБ -> {os.path.relpath(OUT_FILE, ROOT)}")


if __name__ == "__main__":
    main()
