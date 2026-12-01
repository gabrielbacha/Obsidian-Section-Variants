---
name: use-section-variants
description: Author and safely edit Section Variants blocks in Obsidian Markdown notes using the plugin's Pandoc fenced-div syntax. Use when creating parallel versions of a section, such as alternative wording, audiences, tones, languages, drafts, or side-by-side comparisons, or when modifying existing `.variants` containers without losing inactive content, labels, IDs, attributes, or nesting.
license: MIT
metadata:
  author: Gabriel Bacha
  homepage: https://github.com/gabrielbacha/Obsidian-Section-Variants
---

# Use Section Variants

Create and edit the Markdown syntax read by the [Section Variants](https://community.obsidian.md/plugins/section-variants) Obsidian plugin ([source](https://github.com/gabrielbacha/Obsidian-Section-Variants)). Work on note content, not the plugin's TypeScript implementation or UI. With the plugin installed, Obsidian shows each block as a toggle or side-by-side columns. Without it, the blocks stay readable as plain Pandoc fenced divs, and every variant is kept in the file.

## Author a block

1. Use a four-colon `.variants` container and three-colon child variants. Create at least two variants in a new block.
2. Give every variant a nonempty label that is unique within its block, ignoring case.
3. Use shorthand only when the whole label matches `^[\p{L}\p{N}][\p{L}\p{N}_-]*$`: letters or numbers first, followed by letters, numbers, `_`, or `-`.
4. Use `::: {.variant label="..."}` for labels containing spaces, punctuation, quotes, or backslashes. Inside quoted attributes, escape `\` as `\\` and `"` as `\"`.
5. Put each variant's complete Markdown between its opening and closing fences. Keep all variants in the raw note even when only one is visible in Obsidian.

```markdown
:::: {.variants}

::: Short
A concise introduction.
:::

::: Long
A longer introduction with more context.
:::

::::
```

Use explicit labels for descriptive names:

```markdown
:::: {.variants #audience-copy name="Audience versions" view="columns" default="Executive summary" responsive="scroll" widths="2fr 1fr"}

::: {.variant label="Executive summary"}
The decision and its expected outcome.
:::

::: Technical
The implementation details and constraints.
:::

::::
```

For example, author a label containing a quote and backslash as:

```markdown
::: {.variant label="Draft \"A\" \\ review"}
```

## Choose container attributes

Add only attributes needed by the request:

- `#id`: a stable ID unique among variants blocks in the note. Preserve existing IDs. Add a readable ID when stable per-block state matters or duplicate label sets would make structural fingerprints ambiguous.
- `name="Box title"`: the displayed box name.
- `view="toggle|columns"`: the authored view. Omit it for Toggle; use `columns` for comparison.
- `default="Label"`: the authored default. It must match a label in the block, ignoring case; use the authored casing. Omit it when the first variant is the intended default.
- `widths="2fr 1fr"`: relative column widths. Prefer values produced by the plugin's column-width editor and never include `;`, `{`, or `}`.
- `responsive="responsive|stack|scroll"`: narrow-screen Columns behavior. Omit it for responsive wrapping.

Treat `view="auto"` as readable legacy syntax for responsive Columns and `min-width="320px"` as a readable legacy attribute. Preserve either when already authored, but do not add them to new blocks.

Use canonical `.variants` for new blocks. If an existing note uses a configured container alias, preserve that alias instead of silently normalizing it.

## Nest blocks safely

Make every outer fence longer than the fenced divs it contains. Match each closing fence to its opening length. Increase the parent container and parent variant lengths while leaving the nested block at the canonical four/three-colon pair.

```markdown
::::: {.variants #delivery}

:::: Email
Choose the email tone:

:::: {.variants #email-tone}
::: Warm
Welcome! We are glad you are here.
:::
::: Direct
Your account is ready.
:::
::::
::::

:::: Slide
Your account is ready.
::::

:::::
```

Ignore div-looking lines inside backtick or tilde code fences when reasoning about nesting.

## Edit existing blocks safely

- Read the whole containing block before editing. Preserve unselected and currently hidden variants.
- Preserve authored label casing, content, IDs, configured aliases, attribute order, and unfamiliar or legacy attributes unless the requested change requires touching them.
- Keep labels case-insensitively unique. When renaming a label, update a matching `default` value in the same edit.
- Preserve a block that temporarily has one variant after a requested deletion; never author a new one-variant block, and do not delete the final variant independently.
- Do not rewrite source to reflect the currently selected label, active view, visibility, Follow global state, or other plugin data. Those are runtime state unless explicitly authored as container attributes.
- In Obsidian, switch to Source Mode before editing fences, labels, or container attributes. Live Preview is for editing visible variant content, not structure.
- Do not remove unsupported-looking attributes as incidental cleanup. Report malformed or ambiguous structure and make only an unambiguous requested repair.

Before finishing, verify that every fenced div closes, the outer fence is longer than inner fences, every explicit label has `.variant`, labels are nonempty and unique ignoring case, `default` names an existing label, and raw Markdown still contains every intended variant.
