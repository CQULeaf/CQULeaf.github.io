# Personal website and blog

This Jekyll repository serves the author's English-first website, portfolio and bilingual blog. Preserve the current design and voice unless the user requests a change. Keep content edits local to the affected pages. When priorities compete, handle content first, then small page or style changes, preview and cleanup, and finally broader theme or configuration work.

## Where to work

- For a post, start with its source in `_posts/` and its translation. Use [the blog guide](docs/blog-writing.md) for drafting, [scientific posts](docs/blog-writing.md#math-and-science) for notation and [metadata](docs/blog-writing.md#titles-subtitles-and-tags) for titles, subtitles and tags. Check a comparable post only if conventions are unclear.
- For a page, inspect the relevant top-level file and its counterpart in `zh/`. Follow references into `_includes/`, `_layouts/`, `assets/` and `_data/` as needed.
- For shared wording and navigation, trace [site labels](_data/site-text.yml), `_config.yml` and their consumers. Assess site-wide impact before changing shared layout, configuration, analytics, comments or other integrations.
- For build or preview issues, use [the local workflow](README.md#run-locally) and the relevant script. Leave generated output, local dependencies (`_site/`, `vendor/bundle/`, `.bundle/`, `.gem32/`) and archived material under `docs/archive/upstream-theme/` out of normal edits.

Complete authorized local work, including changes to shared files when needed. For finished site changes, the user's standing authorization to push to `master` includes the normal GitHub Pages build and publication. Keep drafts and previews local unless the user asks to publish them. Changes to external service settings require separate authorization.

## LEAP Hand project pages

Follow the `leap-hand-inhand-rotation` pattern in [the project data](_data/robot_projects.yml) unless a different interaction is requested. Keep regular `<video>` playback from `assets/projects/<slug>/videos/`. Use a compact `featured_videos` list for fewer demos. Introduce alternate media structures or image fallbacks only on request. Keep internal production notes off public pages.

Build and check media paths. If playback changed, play a representative affected video in the browser. Diagnose failures within scope. Before replacing originals, bulk transcoding or expanding scope, report the evidence and obtain authorization.

## Run and verify

| Task | Local check |
|---|---|
| Instructions or README only | Review the diff and links, then run `git diff --check`. No Jekyll build needed. |
| Posts or pages | Check frontmatter, translation links and local assets. Run `bash scripts/build.sh` when generated output can change. |
| Layout, styles, navigation or configuration | Build and inspect representative English and Chinese pages. Check visual changes at relevant desktop and mobile sizes. |
| Preview or cleanup | Use `./scripts/dev.sh` for preview and `./scripts/clean.sh` for requested cleanup. The preview script can stop an existing server on its port. Check ownership first. |

Stop testing once relevant checks pass unless a new change, failure or unresolved concern warrants more. Report what changed, whether shared structure was affected, whether to restart preview, and any checks left undone or blocked.
