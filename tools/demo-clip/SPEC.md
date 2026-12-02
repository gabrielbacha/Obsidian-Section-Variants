# Spec: Section Variants demo clip (~20 s, silent)

## Strategy

- **Reader:** an Obsidian user who scrolls past a README, a forum showcase thread, r/ObsidianMD or X, usually with the sound off.
- **Problem:** keeping several versions of one section (for different readers, tones or drafts) means copies in other notes or long notes full of alternatives.
- **Lead proof:** one block in one note switches between Customer, Executive and Technical, shows all three side by side, and each column can be edited in place.
- **One action:** install Section Variants from Community plugins (end card: `mindfulapps.xyz/section-variants`, checked 200 on 3 December 2026).
- **Uses:** README top GIF, forum showcase, native video on Reddit and X, newsletter pitches.

## Beat sheet

Times come from the recorder's marks (`assets/clips/variants.json`); `scripts/build-clip.mjs` places the captions at them.

| Mark | Picture (real recording) | Caption / second line |
|---|---|---|
| `start` → `executive` | The block in Toggle view on Customer; the pointer moves onto the block's name row and the labels appear | Section Variants for Obsidian / One section, three versions, one note |
| `executive` → `columns` | Clicks Executive, then Technical; the block's text changes each time | Switch versions with one click / Customer → Executive → Technical |
| `columns` → `edit` | Clicks the Columns view button: three columns side by side | Columns view: all three side by side / Compare them without leaving the note |
| `edit` → `end` | Clicks the end of the Executive text and types " Sign off in one pass." | Edit any column in place / The words go straight into the note's Markdown |
| end card, 3.2 s | `#f6f6f4` ground | Section Variants / Free in Obsidian's Community plugins / mindfulapps.xyz/section-variants |

## Look

- 1920 × 1080, 30 fps. Caption band `#161616`, 180 px, at the top; the recording fills the 1920 × 900 below it (window 1280 × 600 CSS px, recorded at 2×, so Obsidian's text shows at 1.5×).
- Inter Variable: main line 700, 64 px, `#f4f4f4`; second line 500, 42 px, `#c4b9ff`. Accent `#7f6df2` (Obsidian's default accent) only on the end card's link.
- Default Obsidian theme, sidebars collapsed, readable line length off (so three columns fit side by side), inline title off. The pointer is drawn by `tests/screencast.mjs`; nothing else is drawn over the app.
- The demo note (`Launch brief.md`, written into the throwaway vault by `tests/demo-clip.mjs`) is one block cut from `Obsidian-Plugins-GB/01 Plugin Showcase/Section Variants — Audience Demo.md`, with `view="toggle" default="Customer"`.

## Rules

- Every caption describes what the recording shows at that moment.
- After each click the pointer steps off the control, so Obsidian's tooltips do not cover the labels.

## Rebuild

```bash
npm run build                                                                               # repo root
OBSIDIAN_EXECUTABLE=/Applications/Obsidian.app/Contents/MacOS/Obsidian npm run demo-clip   # repo root: new recording
node scripts/build-clip.mjs                                                                  # here: captions at the new marks
```

The recorder discards a take and starts again (up to 8 times) when the harness has loaded the plugin twice; see `REVIEW.md`. Then check, render to `out/section-variants-demo.mp4` and make the GIF (commands in `REVIEW.md`).
