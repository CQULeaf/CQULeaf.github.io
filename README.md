# CQULeaf.github.io

This repository contains Xuhang Ye's personal website and blog, built with Jekyll and deployed as a GitHub Pages style static site.

## What the site includes

- `index.html`: homepage with blog post feed
- `_posts/`: blog articles
- `projects.html`: project portfolio
- `aboutme.html`: profile, timeline, and contact form
- `resume.html`: embedded resume page
- `assets/`: stylesheets, scripts, images, and project logos

The English and Chinese home feeds show six posts per page, controlled by
`home_posts_per_page` in `_config.yml`. Pagination uses `?page=2` links and works
on the static site without extra build plugins. With JavaScript disabled, the
complete feed remains readable. Run `node scripts/check-home-pagination.cjs`
after changing pagination behavior.

## Run locally

Recommended command:

```bash
./scripts/dev.sh
```

The script starts Jekyll with LiveReload on `http://127.0.0.1:4000`.
Development previews include future-dated posts and omit analytics. The server
checks both ports before it starts. If a port is occupied, the other process
keeps running. Choose a different pair below. The preview uses a local WEBrick
fix for conditional byte ranges so seeking in videos and PDFs works as expected.
Restart the preview after changing `_config.yml` or the server scripts.

The script auto-detects Ruby in this order:

1. `RUBY_BIN=/path/to/ruby`
2. `RUBY_DIR=/path/to/ruby-root`
3. Linux local Ruby paths such as `/home/yxh/.rubies/ruby-3.2.4/bin/ruby`
4. The current Windows Ruby path `/mnt/c/Ruby34-x64/bin/ruby.exe`
5. `ruby` on `PATH`

On Linux Ruby, gems use the repository-local bundle path by default. On Windows Ruby, the script uses the installed Ruby environment by default. Set `USE_REPO_BUNDLE=1` if you want the Windows Ruby run to install into `.gem32` and `vendor/bundle`.

If you want to override the defaults:

```bash
PORT=4001 LIVE_RELOAD_PORT=35730 ./scripts/dev.sh
```

Build locally without serving or including future posts (use `--future` to opt in):

```bash
bash scripts/build.sh
```

### Check before publishing

```bash
./scripts/check.sh
```

This runs one production build, checks CSS and script versions, and verifies
the rendered files and client behavior. It requires the site's Ruby bundle,
Python 3.9+, Node.js 18+ and ripgrep. No real messages or comments are sent.

- Every build runs `python3 scripts/check-site-links.py`. It checks site-local
  links, fragments, responsive images, icons, media, forms, fonts, translation
  pairs, sharing metadata, search targets, RSS and the sitemap. Supply the
  output directory as its argument to check a different build. External URLs
  are outside this check.
- The remaining checks cover math, read time, script syntax, pagination,
  slideshow controls, search ranking, section navigation, the contact form,
  clipboard actions and lazy discussions.
- Preview both languages at phone and desktop widths. Check a dark page, the
  keyboard path through search, a long article and any changed video player.
  With JavaScript blocked, navigation and the first cover should still appear.

### Maintain shared assets

English and Chinese pages share layouts. The ordered gallery and its two
sets of captions live in `_data/chongqing.yml`. Projects are listed in
`_data/projects.yml` and the demonstrations in `_data/robot_projects.yml`.
The search dialog fetches `/search.json` or `/zh/search.json` on first use.
`_data/search_terms.yml` supplies search equivalents without changing public tags.

- After changing CSS, JavaScript, the SVG sprite or palette settings, run
  `python3 scripts/asset-versions.py --write`. Include the updated manifest
  in the same commit. The production build uses that file without plugins.
- When changing a cover, avatar or project logo, run `./scripts/prepare-images.sh`
  with FFmpeg (libwebp) and ffprobe installed. Check in `assets/responsive/`
  and `_data/responsive.yml` alongside the originals. This step leaves the
  original photos, project media and post assets untouched.
- Bootstrap CSS, the Font Awesome SVG sprite, Prism and the Pagella font files
  are served locally. License files are beside the assets. The site loads code
  tools, the contents panel, math and project media scripts only where used.

Cleanup command:

```bash
./scripts/clean.sh
```

To also remove local bundle directories:

```bash
CLEAN_BUNDLE=1 ./scripts/clean.sh
```

## Mathematical posts

Add `math: true` to a post's frontmatter to load MathJax and number display
equations automatically, starting at (1) on each page. Do not also load MathJax
through `ext-js`. Posts without this flag keep their existing behavior.

Use Kramdown's `$$...$$` syntax inline for symbols and references. Put the
delimiters on separate lines for display equations. Give equations semantic
labels rather than typing their numbers into the prose:

```markdown
The segment in equation $$\eqref{eq:segment}$$ joins the two points.

$$
p(t)=(1-t)u+tv,\qquad 0\leq t\leq1.
\label{eq:segment}
$$
```

References resolve to clickable equation numbers, including forward references.
Labels must be unique within a page; use matching labels and equation order in
paired translations. Use `aligned` inside a display block for a multi-line
derivation with one number. Add `\notag` inside a display block to omit its
number; do not reference an unnumbered equation. Inline math is not numbered.
See [MathJax's numbering documentation](https://docs.mathjax.org/en/v2.7/tex.html#automatic-equation-numbering).

For a centered three-line table, add `{: .three-line}` immediately after a
Markdown table, with no blank line between them:

```markdown
| $$t$$ | $$p(t)$$ | Position |
| --- | --- | --- |
| 0 | $$(2,0)$$ | First endpoint |
| 1 | $$(0,2)$$ | Second endpoint |
{: .three-line}
```

This centers both the table and its cells, removes vertical rules and striping,
and retains a top rule, a rule below the header, and a bottom rule. Keep headers
descriptive and include units where relevant. Wide tables need a task-specific
responsive layout; do not shrink their text until it becomes unreadable.

Define symbols, domains, and assumptions before using them. Separate definitions,
claims, proof steps, and examples in the prose; distinguish geometric intuition
from proof and handle boundary or degenerate cases explicitly. Use numbered
references where they help the reader follow a derivation. Use `##` for major
sections and `###` for their direct subsections; keep the same hierarchy in both
language versions.

After `bash scripts/build.sh`, run `python3 scripts/check-math-posts.py` and inspect
both languages in the browser. Check formula rendering, reference jumps below
the fixed navbar, and tables at desktop and phone widths. Long display equations
scroll within the article; prefer a readable `aligned` derivation when possible.

## Repository cleanup

Theme upstream documents and collaboration template files that are not needed for day-to-day site editing are archived under `docs/archive/upstream-theme/`.
