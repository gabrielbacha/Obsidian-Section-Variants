# Section Variants

Section Variants lets you switch, compare, and manage parallel versions of a Markdown section without splitting them across notes.

<div align="center">
  <h3>Made by <a href="https://www.gabrielbacha.com/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_header">Gabriel Bacha</a> at <a href="https://mindfulapps.xyz/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_header">Mindful Apps</a></h3>
  <p>
    <a href="https://mindfulapps.xyz/section-variants/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_header"><strong>Plugin page</strong></a>
    &nbsp;·&nbsp;
    <a href="https://community.obsidian.md/plugins/section-variants"><strong>Obsidian Community</strong></a>
    &nbsp;·&nbsp;
    <a href="https://basestudio.dev/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_header"><strong>BaseStudio</strong></a>
    &nbsp;·&nbsp;
    <a href="https://mindfulapps.xyz/obsidian/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_header"><strong>More Obsidian plugins</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/gabrielbacha/Obsidian-Section-Variants/issues/new?template=feature_request.yml"><strong>Request a feature</strong></a>
  </p>
</div>

## Demo

![Section Variants: one block switches from Customer to Executive to Technical, then Columns view shows all three side by side, and a few words are typed into the Executive column](demo.gif)

## Screenshots

### Compare variants side by side

![Section Variants showing Customer, Executive, and Technical content side by side in Columns view](Screenshot1.png)

### Switch audiences and control each block

![Section Variants showing audience variants and contextual block controls](Screenshot2.png)

## Syntax

Use a Pandoc fenced div containing two or more labeled variant divs:

```markdown
:::: {.variants #introduction name="Introduction options" view="columns" default="Short"}

::: Short
A concise introduction.
:::

::: {.variant label="Long version"}
A longer introduction with more context.
:::

::::
```

Safe single-token labels use shorthand. Labels containing spaces or punctuation use the explicit `.variant` form. Supported block attributes are:

- `#id`
- `name="Box title"`
- `view="toggle|columns"`
- `default="Label"`
- `widths="2fr 1fr"` (generated from column ratios)
- `responsive="responsive|stack|scroll"`

The canonical container is `variants`. Additional aliases can be enabled in **Settings → Section Variants**.

## Using variants

- Hover or focus a bordered block to reveal its labels, an Add variant shortcut, and Toggle/Columns controls.
- Shift-select a label to apply it to every matching block in the note.
- Open the small layers marker for **Add variant**, **Rename variant**, and **Delete variant**, followed by box and state settings. Rename/Delete submenus open while hovering or focusing and stay attached to their parent item. **Delete box** removes the complete container, all variants, and its attached stable block ID. Every deletion requires confirmation; a box may temporarily contain one variant, but the final variant cannot be deleted independently.
- Hide individual columns temporarily and explicitly save visibility when wanted.
- Use the copy action in any variant header to copy that variant's exact Markdown content without its outer fences.
- Use the bottom-right note control to apply labels, views, or narrow-screen layout across a note. Its narrow-layout button sits beside the globe at every view state and opens **Wrap into rows**, **Stack vertically**, or **Scroll horizontally**; boxes following global state use that layout whenever they display Columns. Its label buttons show or hide that column across every matching box, and the eye toggle hides every column or restores all of them at once. The control measures the current Obsidian status bar and stays above it, including in pop-out windows.
- The note-wide controller's persistent layers marker has an accent-colored border so it remains distinct from individual actions. Turning the globe off restores local block state without clearing or visually deselecting the saved global label, view, and narrow-layout choices.
- Every note-wide action affects only boxes following global state. Opted-out boxes retain their local variant, view, layout, column visibility, and active editor even while the toolbar displays remembered global choices.
- The layers marker menu contains only **Hide note control**. Restore a hidden control from the command palette with **Section Variants: Show note control**.
- In Live Preview, click a column's text to edit directly inside that column using Obsidian's native Markdown editor. Other columns stay visible, and widths and headers stay in place. Click another column to switch, or press `Escape` or click outside to return to its rendered preview. Normal Live Preview syntax and wrapping changes are expected. Links, checkboxes, embeds, buttons, and controls retain their own behavior. Toggle content remains directly editable in the note editor. An empty Toggle variant shows a **Write in …** button that creates its first line.
- Variant previews use Obsidian's native preview component, including its section wrappers, list bullets, callouts, and embeds. A native HTML boundary prevents the outer editor's whitespace rules from adding blank lines. The plugin only sizes the preview container; it does not override prose spacing. Theme and snippet changes apply to mounted previews. Editing uses native Live Preview styling; differences deliberately defined by Obsidian or the theme between embedded and Reading View content are preserved.
- Source Mode always displays the complete Markdown source.

Open the command palette for insertion, cycling, note-wide actions, resets, sticky-control visibility, focused-block ID and column-visibility actions, and HTML export. No default hotkeys are assigned.

## Creating blocks

Three insertion paths open the same configuration dialog:

- Run **Section Variants: Insert variants block**.
- Type `/variants`.
- Type `::: variants`.

Typing a variant opener inside an existing block also suggests labels already used in the note.

Variant fields in both **Insert variants block** and **Add variant** autocomplete labels from valid blocks in the current note. Suggestions preserve authored casing, rank frequent labels first, and exclude labels already used in the box being edited.

Legacy notes containing `view="auto"` remain valid and use responsive Columns. Auto is no longer offered for new blocks because Columns already wraps according to the available width.

The block context menu owns box configuration directly: **Box name** contains an inline text field, while **Authored default**, **Authored view**, and **Narrow-screen layout** use checked attached submenus that stay open while choices are applied. Each structural choice updates the open view immediately. **Edit column relative widths** is the only box-configuration dialog and presents one positive ratio per current variant; equal values split the box evenly. Wrap is the default narrow-screen layout. Legacy CSS `widths` and `min-width` attributes remain readable but are no longer exposed in the UI.

## State and safety

Authored defaults remain in Markdown. Current selections, view choices, sticky-control state, and explicitly saved column visibility live in plugin data. Ordinary switching never rewrites the note.

Block-specific label, view, and authored narrow-layout choices are stored separately from note-wide global state. **Follow global state** is a checkbox toggle: while enabled, compatible global values are displayed without erasing the saved block-specific values; disabling it restores exactly those earlier local values. The note-wide globe toggles every valid block between following global state and its saved block-specific state. A blue marker dot means the block is following global state. Authored differences instead appear as a **Modified** badge beside **Reset to authored defaults** in the context menu. Stable-ID creation and label renames migrate these states to the new identity.

Inactive Toggle variants are hidden in Live Preview. Columns retain their comparison grid, with an Obsidian-owned editor mounted only for the active column. Its changes and undo/redo are routed through the original note; no cloned editor state or temporary Markdown files are used. The native editor adapter uses an internal Obsidian interface and reports an error without changing the note if that interface is unavailable. Menu-driven structural changes use the open note's editor transaction; closed notes use an atomic vault update. Whole-note and cross-block selections in the outer editor can replace complete variants blocks. Select-all inside a column selects that variant's content. Source Mode exposes individual fences directly.

When another program changes an open note, Obsidian loads the change as usual, including into an open column editor. Section Variants does not read or reconcile the file itself. The external change is its own undo step. Section Variants blocks only direct typing, deleting, pasting, or dragging that would overwrite hidden fences or inactive variants. Changes from Obsidian, commands, and other plugins are never blocked.

While the plugin is loaded, a failed state save keeps the current choices in memory. Use **Section Variants: Retry saving state** after storage is available. A source change that already succeeded is not repeated to retry its saved state.

Blocks use an explicit Pandoc ID, a following Obsidian block ID, or a structural fingerprint for persistence. If duplicate fingerprints become ambiguous, use **Add stable block ID** or enable automatic IDs.

Malformed blocks remain fully visible. The warning explains the exact problem, and automatic fixing is offered only for an unambiguous missing final fence.

Reading View maps fences only within Obsidian's reported source section and requires an exact ordered match. Sections rendered later through virtualization and blocks split across render chunks are aggregated safely; incomplete or ambiguous mappings remain visible with a warning. Pop-out windows use their own document for mounts and ranges.

## Export

- Obsidian PDF export uses authored defaults through print styles.
- **Export variants to HTML** offers authored-default or current-state output and writes a new `.html` file inside the vault.
- HTML export keeps internal links and attachments as references; it does not bundle linked files.
- Raw Markdown always retains every variant.

## Use with AI agents

This repo includes an [Agent Skill](skills/use-section-variants/SKILL.md) that teaches Claude Code, Codex, Cursor and other coding agents to write and edit Section Variants blocks without losing hidden variants or breaking the fences. Install it with:

```bash
npx skills add gabrielbacha/Obsidian-Section-Variants
```

Then ask your agent for, say, "three versions of this intro for different audiences, shown as columns."

## Development

Requirements: Node.js 20.19 or newer and npm.

```bash
npm install
npm test
npx playwright install chromium
npm run test:browser
npm run build
npm run lint
```

`npm run check` runs all release gates. The production release consists of `main.js`, `manifest.json`, and `styles.css`.

`npm run test:stability` checks, in real Obsidian, that content does not move while a note renders or after scrolling, that the editor height map matches the rendered widgets, that typing during autosave keeps every keystroke, and that edit protection blocks only direct user edits. Set `SECTION_VARIANTS_PLUGINS_DIR` to a plugins folder to also test Table Editor, Advanced Cursors, and Linter. On macOS both Obsidian tests start the app hidden and without focus; set `SECTION_VARIANTS_TEST_VISIBLE=1` to show it.

`npm run test:obsidian` additionally tests the installed desktop app in an isolated temporary vault. Set `OBSIDIAN_EXECUTABLE` to its executable, optionally `OBSIDIAN_ASAR` to the installed update package and `OBSIDIAN_THEME_DIR` to a theme directory. It verifies in-column editing and undo, external file changes and concurrent reconciliation against ordinary native Markdown, compares native preview markup and computed prose styles at equal widths, checks light/dark and live theme changes, and exercises preview checkbox edits. The test copies only the built plugin and optional theme into its fixture; it does not operate on existing vault windows. Native preview integration is guarded: incompatible hosts retain a static read-only preview while in-column editing remains available.

## License

Section Variants is licensed under the [MIT License](LICENSE).

Concurrent changes use Obsidian's native behavior. The runtime fixture compares a variants note with an ordinary Markdown note under the same save conditions; the plugin does not keep a separate merge ledger.

## More Obsidian tools by Gabriel Bacha

- **[Better Search](https://mindfulapps.xyz/better-search/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — VS Code-style typo-tolerant fuzzy search with grouped matches and live preview.
- **[Bases Visuals](https://mindfulapps.xyz/bases-visuals/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Notion-style pill colors, conditional formatting, and reusable layouts for Obsidian Bases.
- **[Folder Toolkit](https://mindfulapps.xyz/folder-toolkit/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Folder and note colors, cascading subtree borders, hiding, and temporary Focus Mode.
- **[Prose Toolkit](https://mindfulapps.xyz/prose-toolkit/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Sentence-level navigation, formatting, and Markdown highlight extraction.
- **[Run in Background](https://mindfulapps.xyz/run-in-background/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Keep desktop Obsidian vaults in the background or system tray so Sync continues.
- **[Trash Explorer for Sync](https://mindfulapps.xyz/trash-explorer-for-sync/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Search, filter, preview, and restore files deleted through Obsidian Sync.
- **[Lucy Theme](https://mindfulapps.xyz/lucy/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Clean, Notion-inspired writing theme for Obsidian, Typora, and Zed.
- **[BaseStudio](https://basestudio.dev/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Local database app (tables, boards, calendars, timelines, CLI & MCP) built on Obsidian Bases and plain Markdown.
- **[Skillroom](https://mindfulapps.xyz/skillroom/?utm_source=obsidian_community&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_readme_crosslink)** — Free desktop app that switches your Claude Code, Codex and Antigravity skills by task in one click, shows what each skill costs, and can undo any change.

> **Settings links disclosure:** This plugin's Settings tab includes static links to Gabriel Bacha's other Obsidian tools, BaseStudio, and GitHub. No network requests, remote ads, or telemetry are used.

---

<div align="center">
  <h3>Made by <a href="https://www.gabrielbacha.com/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_footer">Gabriel Bacha</a> at <a href="https://mindfulapps.xyz/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_footer">Mindful Apps</a></h3>
  <p>
    <a href="https://mindfulapps.xyz/section-variants/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_footer"><strong>Plugin page</strong></a>
    &nbsp;·&nbsp;
    <a href="https://community.obsidian.md/plugins/section-variants"><strong>Obsidian Community</strong></a>
    &nbsp;·&nbsp;
    <a href="https://basestudio.dev/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_footer"><strong>BaseStudio</strong></a>
    &nbsp;·&nbsp;
    <a href="https://mindfulapps.xyz/obsidian/?utm_source=obsidian_community&amp;utm_medium=referral&amp;utm_campaign=obsidian_assets&amp;utm_content=section_variants_readme_footer"><strong>More Obsidian plugins</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/gabrielbacha/Obsidian-Section-Variants/issues/new?template=feature_request.yml"><strong>Request a feature</strong></a>
  </p>
</div>
