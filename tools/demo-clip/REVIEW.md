# Review: Section Variants demo clip (3 December 2026)

20.0 s (19.97 s), 1920 × 1080, 30 fps, silent. `out/section-variants-demo.mp4` (0.95 MB) and `out/section-variants-demo.gif` (960 × 540, 12 fps, 0.7 MB; copied to the repo root as `demo.gif` for the README). `out/` is not in git.

## How it was made

- `npm run demo-clip` (repo root) started the installed Obsidian hidden, with a throwaway profile and a one-note vault, loaded the freshly built plugin (SHA-256 of `main.js`, `manifest.json` and `styles.css` checked against the build), and recorded the window through the DevTools screencast. No visible window, no system pointer, no person.
- The run printed the state it ended in, so each caption's claim is what the plugin did:
  - `After the label clicks (Toggle view): {"view":"Toggle","labels":["Technical"]}`
  - `Final state: {"view":"Columns","labels":["Customer","Executive","Technical"]}` (in Columns view the label buttons show which columns are visible)
  - `Executive line in the note now: "Give teams one shared source of truth for messaging, review, and approval. Sign off in one pass."` (read from the note's editor, the Markdown Obsidian saves)

## What was measured

- `hyperframes check --json`: 0 errors. 2 warnings, both accepted: `film_silent` (silent by design: feeds autoplay muted) and `timeline_track_too_dense` (four caption groups in one file).
- Snapshots at every beat (0.8, 1.9, 3.9, 6.7, 9.6, 13.3, 16.0, 18.6 s), the `--review` set, and a 1 fps contact sheet of the rendered MP4: each caption lands with the action it names; no clipped text; no tooltip over the labels.
- 390 px phone width (`review-phone.jpg`): every caption is readable. Obsidian's own text is not readable at that width; the captions carry the meaning there.

## A harness race found while recording

About half the takes (more while other hidden Obsidians ran on the machine) silently dropped the typed words. Traced in the page: the column editor forwarded each insert to the note's editor, and the note editor's transaction filter rejected it. In those takes `app.plugins.getPlugin('section-variants').store` had no state for the note, although the toolbar clicks had switched the block to Columns: the plugin was loaded twice. `tests/obsidian-harness.mjs` clicks "Trust author and enable plugins" (which starts loading the plugin) and then calls `app.plugins.enablePlugin` for any id not yet in `enabledPlugins`; while the first load is still running, that starts a second copy. Both copies' editor extensions run; the visible widget writes to the first copy's store, and the second copy's filter, whose store still says Toggle, rejects the column edit.

The recorder checks the registered copy's store right after the switch to Columns and throws the take away when it is empty. The root fix belongs in the harness (wait for the trust click's plugin load before enabling), which also affects `npm run test:obsidian`; it was not changed here.

## What nobody checked

- Nobody watched it at full speed with human eyes.
- How the GIF looks on the Obsidian community listing page (it reads the README; relative image paths already work there for the screenshots).
- Whether a person's Obsidian can reach the double-load state (the trace above only shows the harness doing it).

## Commands

```bash
node scripts/build-clip.mjs
npx hyperframes check --json
npx hyperframes render -q delivery --video-frame-format png -o out/section-variants-demo.mp4
ffmpeg -y -i out/section-variants-demo.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle" -loop 0 out/section-variants-demo.gif
cp out/section-variants-demo.gif ../../demo.gif
```

(`npx hyperframes` here means the hyperframes skill's launcher.)
