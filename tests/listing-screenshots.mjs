// Screenshots for the Obsidian Community listing, from a made-up demo vault, in an isolated, hidden Obsidian.
//   OBSIDIAN_EXECUTABLE=/Applications/Obsidian.app/Contents/MacOS/Obsidian node tests/listing-screenshots.mjs <out-dir>
// Writes desktop-1..3.png (1200 × 800) and mobile-1..2.png (900 × 1600, Obsidian's own mobile layout).
// Each is captured at 2× and scaled down to the listing's exact size.
// Pattern: Obsidian-Better-Search/tests/listing-screenshots.mjs.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { launchObsidian } from './obsidian-harness.mjs';

const OUT = process.argv[2];
if (!OUT) throw new Error('Usage: node tests/listing-screenshots.mjs <out-dir>');
mkdirSync(OUT, { recursive: true });

const LAUNCH = 'Launch brief.md';
const DEMO_VAULT = {
	[LAUNCH]: `# Launch brief: Inkwell for teams

One brief, three audiences. Each block below keeps a version for customers, leaders and technical evaluators in the same note.

## What do we lead with?

:::: {.variants #launch-hero name="Launch message" view="columns" default="Customer"}

::: Customer
### Write together without losing your voice

Draft, review and refine ideas in one calm workspace. Everyone sees the context, and every version stays easy to find.

**Turn scattered feedback into confident writing.**
:::

::: Executive
### Move from draft to decision faster

Give teams one shared place for messaging, review and approval. Fewer duplicate documents mean clearer ownership and shorter feedback cycles.

**Less coordination. More finished work.**
:::

::: Technical
### Versioned content without file copies

Keep parallel versions inside one Markdown document. Authored defaults stay portable, while working selections stay in local UI state.

**Plain Markdown in, predictable output out.**
:::

::::

## What makes the product different?

:::: {.variants #launch-benefits name="Core benefit" view="toggle" default="Executive"}

::: Customer
Try a shorter introduction, a warmer story and a detailed explanation without copying the whole note. Switch whenever the audience changes.
:::

::: Executive
Teams compare competing messages in context, keep the reasoning behind each option, and approve one version without reconciling three documents.
:::

::: Technical
Each block has a stable ID, an authored default and its own view state. Toggle and Columns change the presentation, never the Markdown.
:::

::::

## How should the launch end?

:::: {.variants #launch-cta name="Call to action" view="toggle" default="Customer"}

::: Customer
**Bring your next idea together. Start writing with your team today.**
:::

::: Executive
**Replace fragmented review cycles with one focused publishing workflow.**
:::

::: Technical
**Inspect the Markdown, test the workflow, and connect the tools you already use.**
:::

::::

## Open questions

- Which audience sees the pricing page first?
- Do we ship the Technical version as a docs page too?
`,
	'Release notes 2.4.md': '# Release notes 2.4\n\n- Shared comments on any paragraph.\n- Faster export to PDF.\n',
	'Interview notes - Priya.md': '# Interview notes - Priya\n\nPriya leads content at a 40-person agency. She keeps three copies of every brief today.\n',
	'Pricing draft.md': '# Pricing draft\n\n| Plan | Seats | Price |\n| --- | --- | --- |\n| Team | 10 | $8 |\n',
	'Roadmap Q1.md': '# Roadmap Q1\n\n- [ ] Offline mode\n- [ ] Template gallery\n',
};

const { page, close } = await launchObsidian({ files: DEMO_VAULT, app: { readableLineLength: false, showInlineTitle: false } });
try {
	const session = await page.context().newCDPSession(page);
	let size = { width: 1200, height: 800 };
	const setSize = async (width, height) => {
		size = { width, height };
		await session.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
	};
	// The pointer rests on the tab bar's empty space, away from content and the sticky control.
	const shot = async (name, mouse = { x: size.width / 2, y: 12 }) => {
		await page.mouse.move(mouse.x, mouse.y);
		await page.waitForTimeout(700);
		await page.evaluate(() => document.querySelectorAll('.notice').forEach(n => n.remove()));
		const file = path.join(OUT, `${name}.png`);
		await page.screenshot({ path: file });
		execFileSync('sips', ['--resampleHeightWidth', String(size.height * (name.startsWith('mobile') ? 2 : 1)), String(size.width * (name.startsWith('mobile') ? 2 : 1)), file], { stdio: 'ignore' });
		console.log('Wrote', file);
	};
	const focusMain = () => page.evaluate(() => {
		window.activeWindow = window;
		window.activeDocument = document;
	});
	const openNote = (p, mode = 'live') => page.evaluate(async ({ notePath, mode }) => {
		const leaf = app.workspace.getLeavesOfType('markdown')[0] ?? app.workspace.getLeaf(true);
		await leaf.setViewState({ type: 'markdown', state: { file: notePath, mode: mode === 'reading' ? 'preview' : 'source', source: mode === 'source' } });
		app.workspace.setActiveLeaf(leaf, { focus: true });
	}, { notePath: p, mode });
	const scrollTo = (selectorText, offset = 0) => page.evaluate(async ({ selectorText, offset }) => {
		const view = app.workspace.getLeavesOfType('markdown')[0].view;
		const scroller = view.getMode() === 'preview' ? view.containerEl.querySelector('.markdown-preview-view') : view.containerEl.querySelector('.cm-scroller');
		// Lines outside the viewport are not rendered: start from the top.
		scroller.scrollTop = 0;
		await new Promise(resolve => setTimeout(resolve, 300));
		const target = [...view.containerEl.querySelectorAll('.cm-line, .HyperMD-header, h1, h2, h3, .cm-header')].find(el => el.textContent.trim() === selectorText);
		if (!target || !scroller) return false;
		scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - offset;
		return true;
	}, { selectorText, offset });
	const revealLabels = name => page.evaluate(name => {
		const root = [...document.querySelectorAll('.section-variants-root')].find(r => r.textContent.includes(name));
		root?.querySelector('.section-variants-labels .section-variants-segment.is-active')?.focus({ focusVisible: false });
	}, name);
	const setTheme = theme => page.evaluate(theme => { app.vault.setConfig('theme', theme); app.changeTheme(theme); }, theme);

	// Click a block's view segment: 0 is Toggle, 1 is Columns (aria-labels carry the tooltip text).
	const setView = (text, index) => page.evaluate(({ text, index }) => {
		const root = [...document.querySelectorAll('.section-variants-root')].find(r => r.textContent.includes(text));
		root?.querySelectorAll('.section-variants-views .section-variants-segment')[index]?.click();
		return Boolean(root);
	}, { text, index });
	// Desktop Columns: the block root holds the variant text. Mobile: the root is a toolbar widget
	// that holds only the block name (the variant text is ordinary editor lines).
	const HERO_TEXT = 'Write together without losing your voice';
	const HERO = 'Launch message';

	await setSize(1200, 800);
	await focusMain();
	// A throwaway vault has no Sync account: drop Sync's warning icon from the status bar.
	await page.evaluate(() => app.internalPlugins.getPluginById('sync')?.disable(true));
	await page.evaluate(() => { app.workspace.leftSplit.collapse(); app.workspace.rightSplit.collapse(); });
	await openNote(LAUNCH);
	await page.waitForSelector('.section-variants-root', { timeout: 20000 });
	await page.waitForTimeout(1000);

	// Desktop 1: three audiences side by side in Columns view.
	await scrollTo('Launch brief: Inkwell for teams');
	await shot('desktop-1');

	// Desktop 2: the whole brief in Toggle view, one block's label bar revealed (keyboard focus, no pointer over content).
	if (!await setView(HERO_TEXT, 0)) throw new Error('Launch message block not found.');
	await page.waitForTimeout(800);
	await scrollTo('Launch brief: Inkwell for teams');
	await revealLabels('Core benefit');
	await shot('desktop-2');
	await setView(HERO, 1);
	await page.waitForTimeout(500);

	// Desktop 3: dark mode, Source mode: the same block is plain Pandoc fenced divs.
	await setTheme('obsidian');
	await openNote(LAUNCH, 'source');
	await page.waitForTimeout(800);
	await scrollTo('## What do we lead with?', 10);
	await shot('desktop-3');
	await setTheme('moonstone');

	// Mobile: Obsidian's own mobile layout at a phone's width, with a phone's touch media features.
	await page.evaluate(() => app.emulateMobile(true));
	await page.waitForFunction(() => document.body.classList.contains('is-mobile'), undefined, { timeout: 30000 });
	await setSize(450, 800);
	// Touch emulation is what makes `hover: none` and `pointer: coarse` match; emulated media features alone do not.
	await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
	if (!await page.evaluate(() => matchMedia('(hover: none)').matches)) throw new Error('Touch emulation did not apply.');
	await page.waitForTimeout(1500);
	await focusMain();
	await setTheme('moonstone');
	await page.evaluate(() => app.workspace.leftSplit.collapse());
	await openNote(LAUNCH);
	await page.waitForSelector('.section-variants-root', { timeout: 20000 });
	await page.waitForTimeout(1000);

	// On touch the label bar is always shown. It must sit below the block name, never over it.
	const assertNamesClear = view => page.evaluate(view => {
		const roots = [...document.querySelectorAll('.section-variants-root.has-block-name')];
		if (!roots.length) throw new Error(`${view}: no named blocks rendered.`);
		for (const root of roots) {
			const name = root.querySelector(':scope > .section-variants-native-block-name, :scope > .section-variants-content > .section-variants-block-name');
			const bar = root.querySelector(':scope > .section-variants-toolbar');
			const n = name.getBoundingClientRect();
			const b = bar.getBoundingClientRect();
			if (b.top < n.bottom && b.left < n.right) throw new Error(`${view}: label bar overlaps block name "${name.textContent}" (name ${Math.round(n.top)}-${Math.round(n.bottom)}, bar from ${Math.round(b.top)}).`);
		}
		return roots.length;
	}, view);

	// Mobile 1: Toggle view, one audience at a time.
	await setView(HERO, 0);
	await page.waitForTimeout(800);
	await scrollTo('Launch brief: Inkwell for teams', 200);
	console.log('PASS: block names clear of label bars in Toggle view:', await assertNamesClear('Toggle'));
	// The note's sticky control must clear Obsidian's floating navigation bar.
	const stickyGap = await page.evaluate(() => {
		const sticky = document.querySelector('.section-variants-sticky-control');
		const nav = document.querySelector('.mobile-navbar');
		if (!sticky || !nav) throw new Error('Sticky control or mobile navigation bar not found.');
		return Math.round(nav.getBoundingClientRect().top - sticky.getBoundingClientRect().bottom);
	});
	if (stickyGap < 0) throw new Error(`Sticky control sits ${-stickyGap}px under the navigation bar.`);
	console.log('PASS: sticky control clears the navigation bar by', stickyGap, 'px');
	await shot('mobile-1', { x: 225, y: 4 });

	// Mobile 2: Columns stack on a narrow screen.
	await setView(HERO, 1);
	await page.waitForTimeout(800);
	await scrollTo('Launch brief: Inkwell for teams', 200);
	console.log('PASS: block names clear of label bars in Columns view:', await assertNamesClear('Columns'));
	await shot('mobile-2', { x: 225, y: 4 });
	await page.evaluate(() => app.emulateMobile(false));
} finally {
	await close();
}
