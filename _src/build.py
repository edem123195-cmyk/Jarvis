"""Сборка сайта: страницы из _src/pages + документы из «Магазины/Документы» → готовые HTML в корне «Сайт».

Запуск:  python _src/build.py   (из папки «Сайт»)
Папка _src на GitHub Pages не публикуется (Jekyll пропускает папки с подчёркиванием).
"""
import html
import os
import re

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(SITE, "_src", "pages")
DOCS = os.path.join(os.path.dirname(SITE), "Магазины", "Документы")
# Адрес сайта на GitHub Pages — для превью ссылок в мессенджерах
SITE_URL = "https://edem123195-cmyk.github.io/Jarvis/"

NAV = [("features.html", "Возможности"), ("download.html", "Скачать"), ("license.html", "Лицензия"), ("faq.html", "Вопросы")]

RING = ('<svg viewBox="0 0 108 108" aria-hidden="true"><path d="M65,34.95 A22,22 0 1,1 43,34.95" fill="none" '
        'stroke="#2EE6E6" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="54" r="6.5" fill="#2EE6E6"/></svg>')


def layout(title, desc, body, current="", root="", scripts=""):
    nav = "".join(
        f'<a href="{root}{href}"{" aria-current=\"page\"" if href == current else ""}>{label}</a>' for href, label in NAV)
    full_title = "J.A.R.V.I.S." if not title else f"{title} — J.A.R.V.I.S."
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(full_title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#03141b">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(full_title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{SITE_URL}assets/img/og.png">
<link rel="icon" href="{root}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{root}assets/img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=Unbounded:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}assets/css/site.css">
</head>
<body>
<a class="skip" href="#main">К содержанию</a>
<header class="top">
  <div class="wrap">
    <a class="mark" href="{root}index.html" aria-label="J.A.R.V.I.S. — на главную">{RING}<span>J.A.R.V.I.S.</span></a>
    <nav class="nav" id="nav" aria-label="Разделы">{nav}<a class="btn btn-arc" href="{root}download.html">Скачать</a></nav>
    <a class="btn btn-arc" href="{root}download.html">Скачать</a>
    <button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="Открыть меню">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
    </button>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="mark" href="{root}index.html">{RING}<span>J.A.R.V.I.S.</span></a>
        <p style="margin-top:1rem;max-width:22rem">Голосовой ассистент для Android. Данные хранятся на вашем телефоне.</p>
      </div>
      <div>
        <h3>Продукт</h3>
        <ul><li><a href="{root}features.html">Возможности</a></li><li><a href="{root}download.html">Скачать и установить</a></li><li><a href="{root}license.html">Лицензия и цена</a></li><li><a href="{root}faq.html">Вопросы и ответы</a></li></ul>
      </div>
      <div>
        <h3>Документы</h3>
        <ul><li><a href="{root}docs/privacy.html">Политика конфиденциальности</a></li><li><a href="{root}docs/terms.html">Пользовательское соглашение</a></li><li><a href="{root}docs/consent.html">Согласие на обработку данных</a></li></ul>
      </div>
      <div>
        <h3>Связь</h3>
        <ul>
          <li data-requires="channel" hidden><a data-link="channel" href="#" rel="noopener">Telegram-канал</a></li>
          <li data-requires="seller" hidden><a data-link="seller" href="#" rel="noopener">Купить ключ</a></li>
          <li data-requires="email" hidden><a data-value="email" href="#"></a></li>
          <li data-missing="channel seller email" hidden>Контакты появятся после запуска</li>
        </ul>
      </div>
    </div>
    <p class="foot-base">© <span data-year>2026</span> J.A.R.V.I.S. Mark-1</p>
  </div>
</footer>
<script src="{root}assets/js/config.js"></script>
<script src="{root}assets/js/site.js"></script>
{scripts}
</body>
</html>
"""


def page_meta(src):
    m = re.match(r"<!--\s*(.*?)\s*-->\s*", src, re.S)
    meta = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        src = src[m.end():]
    return meta, src


def build_pages():
    for f in sorted(os.listdir(PAGES)):
        if not f.endswith(".html"):
            continue
        meta, body = page_meta(open(os.path.join(PAGES, f), encoding="utf-8").read())
        scripts = "".join(f'<script src="assets/js/{s.strip()}"></script>' for s in meta.get("scripts", "").split(",") if s.strip())
        out = layout(meta.get("title", ""), meta.get("description", ""), body, current=f, scripts=scripts)
        open(os.path.join(SITE, f), "w", encoding="utf-8", newline="\n").write(out)
        print("  ", f)


def md_to_html(md):
    out, toc, in_list, ed = [], [], False, ""
    title = ""
    n = 0
    for line in md.replace("\r\n", "\n").split("\n"):
        line = line.rstrip()
        if line.startswith("- "):
            if not in_list:
                out.append("<ul>"); in_list = True
            out.append("<li>" + html.escape(line[2:]) + "</li>")
            continue
        if in_list:
            out.append("</ul>"); in_list = False
        if line.startswith("# "):
            title = line[2:]
        elif line.startswith("## "):
            n += 1
            toc.append((f"s{n}", line[3:]))
            out.append(f'<h2 id="s{n}">' + html.escape(line[3:]) + "</h2>")
        elif line.startswith("Редакция"):
            ed = line
        elif line:
            out.append("<p>" + html.escape(line) + "</p>")
    if in_list:
        out.append("</ul>")
    return title, ed, toc, "\n".join(out)


DOC_FILES = [("terms.html", "1_"), ("privacy.html", "2_"), ("consent.html", "3_")]


def build_docs():
    os.makedirs(os.path.join(SITE, "docs"), exist_ok=True)
    files = sorted(os.listdir(DOCS))
    parsed = []
    for out_name, prefix in DOC_FILES:
        src = next(x for x in files if x.startswith(prefix) and x.endswith(".md"))
        parsed.append((out_name,) + md_to_html(open(os.path.join(DOCS, src), encoding="utf-8").read()))
    for out_name, title, ed, toc, content in parsed:
        others = "".join(
            f'<a href="{o}"{" class=\"here\" aria-current=\"page\"" if o == out_name else ""}>{html.escape(t)}</a>' for o, t, *_ in parsed)
        sections = "".join(f'<a href="#{a}">{html.escape(t)}</a>' for a, t in toc)
        body = f"""<section class="section-tight">
  <div class="wrap doc-layout">
    <nav class="toc doc-nav" aria-label="Документы" data-toc>{others}<span style="height:1rem"></span>{sections}</nav>
    <article class="doc">
      <h1>{html.escape(title)}</h1>
      <p class="ed">{html.escape(ed)}</p>
      {content}
      <div class="glass contact-card">
        <h2 style="margin-top:0">Контакты</h2>
        <p>Вопросы о данных и о приложении: <a data-value="email" href="#">адрес появится после запуска</a><span data-requires="seller" hidden> или <a data-link="seller" href="#" rel="noopener">в Telegram</a></span>.</p>
      </div>
    </article>
  </div>
</section>"""
        out = layout(title, f"{title} приложения J.A.R.V.I.S.", body, root="../")
        open(os.path.join(SITE, "docs", out_name), "w", encoding="utf-8", newline="\n").write(out)
        print("   docs/" + out_name)


if __name__ == "__main__":
    build_pages()
    build_docs()
    print("готово")
