"""Validate a generated GitHub Pages tree without contacting remote services."""
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as XML


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.links = []
        self.ids = set()
        self.scopes = [self.ids]
        self.errors = []
        self.meta = {}
        self.alternates = {}
        self.canonical = None
        self.lang = None
        self.tags = Counter()
        self.redirect = None
        self.previews = 0
        self.resources = set()
        self.feed_dates = []
        self.translation = None
        self.feed_size = None
        self.feed_tags = False
        self.feed_filters = False
        self.math = False
        self.captions = []
        self.feed_present = False
        self.project = False
        self.comments = False
        self.post = False
        self.outline = False
        self.in_article = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        line = self.getpos()[0]
        classes = values.get("class", "").split()
        ident = values.get("id")
        if ident is not None:
            if not ident or ident in self.scopes[-1]:
                self.errors.append(f"{line}: empty or duplicate id {ident!r}")
            self.scopes[-1].add(ident)
        if tag == "template":
            # Template contents are inert, with a separate ID namespace (e.g. 404).
            self.scopes.append(set())
        elif len(self.scopes) == 1:
            self.tags[tag] += 1
            if tag == "html":
                self.lang = values.get("lang")
            if tag == "meta":
                if values.get("http-equiv", "").lower() == "refresh":
                    self.redirect = values.get("content", "").partition("url=")[2].strip()
                name = values.get("property") or values.get("name")
                if name:
                    self.meta[name] = values.get("content", "")
            if tag == "link":
                if values.get("rel") == "canonical":
                    self.canonical = values.get("href")
                if "hreflang" in values:
                    self.alternates[values["hreflang"]] = values.get("href")
            if tag == "body":
                self.translation = values.get("data-translation-url")
            if tag == "iframe" and not values.get("title"):
                self.errors.append(f"{line}: iframe has no title")
            if tag == "img" and "alt" not in values:
                self.errors.append(f"{line}: image missing alt")
            if tag == "video" and ("controls" not in values or "playsinline" not in values):
                self.errors.append(f"{line}: video missing native or inline controls")
            if tag == "article" and "robot-project-page" in classes:
                self.project = True
            if "giscus" in classes and values.get("data-src"):
                self.comments = True
            if tag == "article" and "blog-post" in classes:
                self.post = self.in_article = True
                self.math = "math-post" in classes
            if self.in_article and tag in {"h2", "h3", "h4"}:
                self.outline = True
            if tag == "script" and values.get("src"):
                self.resources.add(Path(urlsplit(values["src"]).path).name)
            if ident == "posts-list":
                self.feed_present = True
            if "post-preview" in classes:
                self.previews += 1
            if "home-pagination" in classes:
                self.feed_size = values.get("data-per-page")
            if "blog-tags" in classes:
                self.feed_tags = True
            if "list-filters" in classes:
                self.feed_filters = True
            if tag == "time" and "post-meta" in classes:
                self.feed_dates.append(values.get("datetime"))
        if "cover-photo" in classes:
            self.captions.append(values.get("data-caption"))
        for key, value in attrs:
            if not value:
                continue
            if key in ("href", "src", "poster", "action", "data-index") or key.startswith("data-img-src-") or (
                key == "content" and values.get("property") == "og:image"
            ):
                self.links.append((line, value))
            if key == "srcset" and not value.startswith("data:"):
                for candidate in value.split(","):
                    if candidate.strip():
                        self.links.append((line, candidate.split()[0]))

    def handle_endtag(self, tag):
        if tag == "template" and len(self.scopes) > 1:
            self.scopes.pop()
        if tag == "article":
            self.in_article = False

    def validate(self, url, by_url):
        def require(check, message):
            if not check:
                self.errors.append(message)

        require(self.lang in ("en", "zh-CN"), "missing or unexpected document language")
        require(self.tags["title"] == 1, "expected a single title")
        if self.redirect is not None:
            require(self.redirect and urljoin(url, self.redirect) == self.canonical
                    and self.canonical in by_url and not by_url[self.canonical].redirect
                    and self.meta.get("robots") == "noindex",
                    "old address must redirect to a local canonical page and stay out of search")
            return
        require(self.tags["main"] == self.tags["h1"] == 1, "expected one main and one h1")
        require(self.canonical == url == self.meta.get("og:url"), "inconsistent canonical/og:url")
        for key in ("description", "og:title", "og:description", "twitter:description"):
            value = self.meta.get(key, "").strip()
            require(value and "{{" not in value and "{%" not in value, f"invalid {key}")
        for key in ("twitter:site", "twitter:creator"):
            if key in self.meta:
                require(self.meta[key].strip("@ "), f"empty {key}")
        if self.file.name == "404.html":
            require(self.meta.get("robots") == "noindex", "404 must have noindex")
        locale = "zh_CN" if self.lang == "zh-CN" else "en_US"
        require(self.meta.get("og:locale") == locale, "incorrect sharing locale")
        if self.translation or self.alternates:
            alts = self.alternates
            require(set(alts) == {"en", "zh-CN", "x-default"}, "missing alternate language")
            require(alts.get(self.lang) == url, "hreflang does not include self")
            require(alts.get("x-default") == alts.get("en"), "expected English default")
            other = "zh-CN" if self.lang == "en" else "en"
            alternate = by_url.get(alts.get(other))
            require(alternate and alternate.lang == other and alternate.alternates == alts,
                    "unpaired translation or hreflang")
            if self.translation:
                require(urljoin(url, self.translation) == alts.get(other), "language switch target differs")
        require(("toc.js" in self.resources) == self.outline, "unexpected or missing TOC script")
        require(("codeblocks.js" in self.resources) == (self.post and self.tags["pre"] > 0),
                "code enhancements should only load with code blocks")
        require(("MathJax.js" in self.resources) == self.math, "check the math flag and MathJax")
        require(("comments.js" in self.resources) == self.comments,
                "inconsistent discussion loader and container")
        require(("project-videos.js" in self.resources) == self.project,
                "check project video loader")
        if self.feed_present:
            require(not self.feed_tags and not self.feed_filters, "removed home filters/tags reappeared")
            require(self.feed_size and self.feed_size.isdecimal() and int(self.feed_size) > 0, "missing pagination")
            require(len(self.feed_dates) == self.previews and all(self.feed_dates), "missing post dates")
            require(self.captions and all(self.captions), "missing cover photo or caption")
            require(self.previews > 0, "empty home feed")


@lru_cache(maxsize=None)
def svg_ids(file):
    return {node.get("id") for node in XML.parse(file).iter() if node.get("id")}


def check_site(root):
    pages = {}
    for file in sorted(root.rglob("*.html")):
        page = Page(file)
        page.feed(file.read_text(encoding="utf-8"))
        page.close()
        pages[file] = page

    home = pages.get(root / "index.html")
    if not home or not home.canonical:
        sys.exit(f"No canonical homepage in {root}")
    base = urlsplit(home.canonical)
    by_url = {}
    for file, page in pages.items():
        path = file.relative_to(root).as_posix()
        if file.name == "index.html":
            path = path.removesuffix("index.html")
        by_url[urljoin(home.canonical, path)] = page

    for language in ("", "zh"):
        index_file = root / language / "search.json"
        index = json.loads(index_file.read_text(encoding="utf-8"))
        landing = pages.get(root / language / "index.html")
        if not landing or not landing.feed_present:
            sys.exit(f"No posts list for {index_file}")
        targets = [entry["url"] for entry in index]
        if len(set(targets)) != len(targets):
            sys.exit(f"Duplicate URLs in {index_file}")
        expected = {urlsplit(url).path for url, page in by_url.items()
                    if page.lang == ("zh-CN" if language else "en")
                    and not page.redirect and page.file.name != "404.html"}
        if expected != {urlsplit(target).path for target in targets}:
            sys.exit(f"Search page coverage differs in {index_file}")
        for entry in index:
            if not entry.get("title") or not entry["url"].startswith("/") or entry["url"].startswith("//"):
                sys.exit(f"Invalid result in {index_file}: {entry['url']!r}")
            landing.links.append((index_file.name, entry["url"]))

    errors = []
    checked = 0
    styles = set()
    for url, page in by_url.items():
        page.validate(url, by_url)
        path = page.file.relative_to(root)
        errors.extend(f"{path}: {msg}" for msg in page.errors)
        for line, value in page.links:
            link = urlsplit(urljoin(url, value))
            if link.scheme not in ("http", "https") or link.netloc != base.netloc:
                continue
            checked += 1
            local = unquote(link.path.removeprefix(base.path)).lstrip("/")
            target = root / local
            if target.is_dir():
                target /= "index.html"
            elif not target.suffix and target.with_suffix(".html") in pages:
                target = target.with_suffix(".html")
            location = f"{path}:{line}: {value}"
            if not target.is_file():
                errors.append(f"{location} resolves to missing {link.path}")
            elif link.fragment and target in pages and unquote(link.fragment) not in pages[target].ids:
                errors.append(f"{location} has no matching id in {target.relative_to(root)}")
            elif target.suffix == ".svg" and link.fragment and link.fragment not in svg_ids(target):
                errors.append(f"{location} requests a missing SVG icon")
            elif target.suffix == ".css":
                styles.add(target)

    for style in styles:
        css = style.read_text(encoding="utf-8")
        source = urljoin(home.canonical, style.relative_to(root).as_posix())
        for value in re.findall(r"""url\(\s*['"]?([^'")\s]+)""", css):
            if value.startswith(("#", "data:")):
                continue
            resource = urlsplit(urljoin(source, value))
            if resource.netloc == base.netloc:
                checked += 1
                if not (root / unquote(resource.path.removeprefix(base.path)).lstrip("/")).is_file():
                    errors.append(f"{style.relative_to(root)}: missing {value}")

    feed = XML.parse(root / "feed.xml").findall("./channel/item")
    if not feed:
        errors.append("Empty RSS feed")
    for item in feed:
        link = item.findtext("link")
        if (link not in by_url or not by_url[link].post or item.findtext("guid") != link
                or not all(item.findtext(field, "").strip() for field in ("title", "description", "pubDate"))):
            errors.append(f"Invalid RSS item pointing to {link}")
    sitemap = [node.text for node in XML.parse(root / "sitemap.xml").iterfind(".//{*}loc")]
    listed = {url for url, page in by_url.items() if not page.redirect and page.file.name != "404.html"}
    pdfs = {urljoin(home.canonical, file.relative_to(root).as_posix()) for file in root.rglob("*.pdf")}
    if set(sitemap) != listed | pdfs or len(sitemap) != len(set(sitemap)):
        errors.append("Sitemap coverage differs from the published HTML pages")
    if errors:
        sys.exit("\n".join(errors))
    print(f"Checked {checked} references in {len(pages)} HTML pages, "
          f"{sum(bool(p.alternates) for p in pages.values()) // 2} translations, "
          f"{len(feed)} RSS items, sitemap, search and metadata.")


if __name__ == "__main__":
    check_site(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "_site")
