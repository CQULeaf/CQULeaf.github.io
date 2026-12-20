# Writing and reviewing blog posts

## Voice and translations

Write English and Chinese versions by default. Honor single-language requests. Match the site's direct, personal voice. Use plain language, short paragraphs and clear sections. For requested online research, link primary sources where useful.

Keep the structure, claims and examples aligned while letting each language read naturally. Follow the user's revised Chinese draft when it is the baseline. Pair `translation_url`, language metadata and permalinks. Preserve `last-updated` when requested.

## Math and science

- Define symbols, domains and assumptions. Distinguish intuition, definitions, claims, proofs and examples. Check endpoints, zero denominators and other degenerate cases when relevant. Keep the tone accessible.
- Follow [Mathematical posts](../README.md#mathematical-posts). Set `math: true` without loading MathJax again through `ext-js`. Use semantic `\label{eq:...}` and `\eqref{eq:...}` in place of manual numbering and anchors. Keep labels and equation order aligned across translations. Inline formulas stay unnumbered. Use `\notag` for unnumbered displays.
- Use `h2` for major sections and `h3` for direct subsections, with matching hierarchy in both languages. Prefer centered three-line tables with `{: .three-line}` for math examples and scientific data. Include column names and units. Apply styling locally.
- For changes to math support, run `bash scripts/build.sh` followed by `python3 scripts/check-math-posts.py`. Check rendered equations and reference links in both languages on desktop and mobile.

## Titles, subtitles and tags

Read the full post and its translation before judging metadata. Identify what the body actually addresses. Keep background context, incidental tools and illustrative examples secondary. If a claim lacks support, narrow the wording or report the gap.

- **Title.** Make the subject and specific question, action or viewpoint clear in an archive or search result. Expand ambiguous abbreviations when needed. Name platform limits when they affect applicability. Match the depth and genre, including a personal voice for reflective pieces. Keep an accurate title even if a different one would be more uniform.
- **Subtitle.** Add the approach, scope, environment or distinguishing example in one short phrase or sentence. Omit it when it only repeats the title. Avoid unsupported benefits or assurances. Include dates and versions only when they clarify scope or currency.
- **Tags.** Begin with one to three distinct, reusable topics at a useful level of detail, such as `Code Review`, `SSH` or `Codex`. Add another only for a substantial topic. A single accurate tag is enough. Avoid catch-alls, duplicate concepts, incidental tools and lists of commands, filenames or versions. A tag can be useful even if only one post has it.
- **Tag keys.** Reuse canonical spelling and capitalization. Use identical keys for both translations. Put localized labels in [site-text.yml](../_data/site-text.yml) and check affected tag pages and links when keys change.

### Review and edits

Review the three fields together in both languages. Match the strength of the claims. For each proposed change, give a reason from the body and concrete replacement wording. Identify effective fields to retain. An audit request ends with recommendations.

When editing metadata, preserve filenames, permalinks, translation links and unrelated content. Metadata edits alone do not warrant a `last-updated` change. Check `share-title`, `share-description` and internal links bearing the title. Report gaps in facts or translations separately.
