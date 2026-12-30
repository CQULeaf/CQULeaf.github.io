"""Resolve local links and media against the actual generated page URLs."""
from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.parse import unquote, urljoin, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
        self.canonical = None

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.add(values["id"])
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical = values.get("href")
        for name, value in attrs:
            if not value:
                continue
            if (name in ("href", "src", "poster", "action")
                    or name.startswith("data-img-src-")
                    or (name == "content" and values.get("property") == "og:image")):
                self.links.append((self.getpos()[0], value))


def check_site(root):
    pages = {}
    for file in root.rglob("*.html"):
        page = Links()
        page.feed(file.read_text(encoding="utf-8"))
        page.close()
        pages[file] = page

    home = pages.get(root / "index.html")
    if not home or not home.canonical:
        sys.exit(f"Cannot find a homepage with a canonical URL in {root}")

    base = urlsplit(home.canonical)
    errors = []
    checked = 0
    for file, page in pages.items():
        path = file.relative_to(root).as_posix()
        url = urljoin(home.canonical, path.removesuffix("index.html") if file.name == "index.html" else path)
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

    if errors:
        sys.exit("\n".join(errors))
    print(f"Checked {checked} local references in {len(pages)} generated HTML pages.")


if __name__ == "__main__":
    check_site(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "_site")
