// Record the Section Variants demo clip from a made-up note, in an isolated, hidden Obsidian.
//   npm run build && OBSIDIAN_EXECUTABLE=/Applications/Obsidian.app/Contents/MacOS/Obsidian npm run demo-clip
// Writes tools/demo-clip/assets/clips/variants.mp4 and variants.json (the time of each shot).
// The HyperFrames project in tools/demo-clip places its captions at those marks.
import { launchObsidian } from './obsidian-harness.mjs';
import { addOverlay, human, painted, pause, startScreencast } from './screencast.mjs';

// CSS pixels of the window. The film shows it 1920 × 900 under a 180 px caption band,
// so Obsidian's text is 1.5 times its size; recorded at 2× for sharp frames.
const WIDTH = 1280;
const HEIGHT = 600;
const SCALE = 2;
const OUT = 'tools/demo-clip/assets/clips/variants.mp4';
const NOTE = 'Launch brief.md';
const TYPED = ' Sign off in one pass.';

// From Obsidian-Plugins-GB/01 Plugin Showcase/Section Variants — Audience Demo.md,
// cut to one block. It opens in Toggle view on Customer.
const SOURCE = `# Launch brief

One section, written three ways. Pick the reader, or compare them side by side.

:::: {.variants #launch-hero name="Launch message" view="toggle" default="Customer" widths="1fr 1.1fr 1fr"}

::: Customer
### Write together without losing your voice

Draft, review, and refine ideas in one calm workspace. Everyone sees the context, while every version stays easy to find.
:::

::: Executive
### Move from draft to decision faster

Give teams one shared source of truth for messaging, review, and approval.
:::

::: Technical
### Versioned content without file duplication

Keep parallel content states inside one Markdown document. Authored defaults remain portable.
:::

::::
`;

class TwoCopies extends Error {
	constructor() { super('Two live copies of the plugin; this take is discarded.'); }
}

async function record() {
	const { page, errors, close } = await launchObsidian({
		files: { [NOTE]: SOURCE },
		app: { readableLineLength: false, showInlineTitle: false },
	});
	try {
		const session = await page.context().newCDPSession(page);
		await session.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
		await page.evaluate(() => {
			window.activeWindow = window;
			window.activeDocument = document;
		});
		await page.evaluate(async file => {
			app.workspace.leftSplit.collapse();
			app.workspace.rightSplit.collapse();
			const leaf = app.workspace.getLeavesOfType('markdown')[0] ?? app.workspace.getLeaf(true);
			await leaf.openFile(app.vault.getAbstractFileByPath(file));
			await leaf.setViewState({ type: 'markdown', state: { file, mode: 'source', source: false } });
			app.workspace.setActiveLeaf(leaf, { focus: true });
			// Cursor at the end of the intro line: off the title (no # mark) and off the block.
			leaf.view.editor.setCursor({ line: 2, ch: leaf.view.editor.getLine(2).length });
		}, NOTE);
		const block = page.locator('.cm-editor .section-variants-root').first();
		await block.waitFor({ state: 'visible' });
		const toolbar = block.locator('.section-variants-toolbar').first();
		const label = name => toolbar.locator('.section-variants-labels .section-variants-segment', { hasText: new RegExp(`^${name}$`, 'u') });
		const active = () => page.evaluate(() => {
			const bar = document.querySelector('.cm-editor .section-variants-root .section-variants-toolbar');
			return {
				// The view buttons are Toggle, then Columns (VIEW_MODE_SEGMENTS); setTooltip puts the
				// tooltip in aria-label, so read the position, not the name.
				view: ['Toggle', 'Columns'][Array.from(bar?.querySelectorAll('.section-variants-views .section-variants-segment') ?? []).findIndex(el => el.classList.contains('is-active'))] ?? null,
				labels: Array.from(bar?.querySelectorAll('.section-variants-labels .section-variants-segment.is-active') ?? []).map(el => el.textContent),
			};
		});
		await addOverlay(page);
		// The drawn pointer waits low on the right, off the block, until the first switch.
		const you = human(page, { x: WIDTH - 140, y: HEIGHT - 60 });
		await page.mouse.move(you.position.x, you.position.y);
		await pause(800);
		await painted(page);
		const start = await active();
		if (start.view !== 'Toggle' || start.labels.join() !== 'Customer') throw new Error(`Unexpected start state: ${JSON.stringify(start)}`);

		const film = await startScreencast(session, { width: WIDTH * SCALE, height: HEIGHT * SCALE });
		film.mark('start');
		await pause(1200);

		// 1. Hover the block's name row: its labels appear. Switch Customer → Executive → Technical.
		film.mark('hover');
		const name = block.locator('.section-variants-native-block-name').first();
		await you.hover(name, { ms: 600 });
		await pause(300);
		// After each click the pointer steps back onto the name row: the labels stay shown (the
		// block is still hovered) and no tooltip covers them.
		const rest = async () => {
			const box = await name.boundingBox();
			await you.move(box.x + box.width * 0.55, box.y + box.height / 2, 320);
		};
		film.mark('executive');
		await you.click(label('Executive'), { after: 120 });
		await rest();
		await painted(page);
		await pause(1100);
		film.mark('technical');
		await you.click(label('Technical'), { after: 120 });
		await rest();
		await painted(page);
		await pause(1100);
		const toggled = await active();

		// 2. Columns view: all three side by side.
		film.mark('columns');
		await you.click(toolbar.locator('.section-variants-views .section-variants-segment').nth(1), { after: 120 });
		await page.locator('.section-variants-panel[data-label="Executive"]').first().waitFor({ state: 'visible' });
		// Sometimes the harness loads the plugin twice (the Trust click and its own enablePlugin
		// race; see tools/demo-clip/REVIEW.md). Both copies' edit filters run, the visible widget
		// writes to the first copy's store, and the second copy's filter then rejects typing in a
		// column. app.plugins holds the second copy: its store must hold the Columns view.
		const stored = await page.evaluate(file => JSON.stringify(app.plugins.getPlugin('section-variants').store.data?.notes?.[file] ?? null), NOTE);
		if (!stored.includes('"view":"columns"')) throw new TwoCopies();
		// Off the button (no tooltip), towards the Executive column.
		await you.hover(page.locator('.section-variants-panel[data-label="Executive"] h3').first(), { ms: 450 });
		await painted(page);
		await pause(1300);

		// 3. Click the end of the Executive paragraph and type: the column is an editor.
		const paragraph = page.locator('.section-variants-panel[data-label="Executive"] p').first();
		const end = await paragraph.evaluate(el => {
			const range = document.createRange();
			const text = el.lastChild;
			range.setStart(text, text.textContent.length - 1);
			range.setEnd(text, text.textContent.length);
			const box = range.getBoundingClientRect();
			const own = el.getBoundingClientRect();
			return { x: box.right - own.left - 1, y: box.top + box.height / 2 - own.top };
		});
		film.mark('edit');
		await you.click(paragraph, { offset: end, after: 300 });
		const editor = page.locator('.section-variants-panel[data-label="Executive"] .section-variants-column-editor .cm-content');
		await editor.waitFor({ state: 'visible' });
		// Keys sent before the column editor takes focus go nowhere: wait for it.
		await page.waitForFunction(() => document.activeElement?.matches('.section-variants-panel[data-label="Executive"] .section-variants-column-editor .cm-content'));
		await pause(150);
		// The editor wraps a little differently from the rendered text, so the click can land a few
		// words early. ⌘↓ is CodeMirror's end of document: the end of the Executive text.
		await page.keyboard.press('Meta+ArrowDown');
		await pause(300);
		// The pointer steps down off the text while the words are typed.
		await you.move(you.position.x, you.position.y + 70, 300);
		await you.type(TYPED, 65);
		await painted(page);
		film.mark('typed');
		await pause(1800);
		film.mark('end');

		const clip = await film.stop(OUT);
		console.log(`Wrote ${OUT}: ${clip.duration.toFixed(2)} s`, JSON.stringify(clip.marks));
		const final = await active();
		const note = await page.evaluate(file => app.workspace.getLeavesOfType('markdown').find(leaf => leaf.view.file?.path === file)?.view.editor.getValue(), NOTE);
		const line = note.split('\n').find(text => text.startsWith('Give teams'));
		console.log('After the label clicks (Toggle view):', JSON.stringify(toggled));
		console.log('Final state:', JSON.stringify(final));
		console.log('Executive line in the note now:', JSON.stringify(line));
		if (toggled.view !== 'Toggle' || toggled.labels.join() !== 'Technical') throw new Error('The label clicks did not end on Technical.');
		if (final.view !== 'Columns') throw new Error('The view did not switch to Columns.');
		if (!line?.endsWith(`approval.${TYPED}`)) throw new Error('The typed words did not reach the note.');
		if (errors.length) throw new Error(`Renderer errors: ${errors.join(' | ')}`);
		console.log('PASS: Technical in Toggle view, then Columns view, typed words saved into the note text.');
	} finally {
		await close();
	}
}

for (let take = 1; ; take++) {
	try {
		await record();
		break;
	} catch (error) {
		if (!(error instanceof TwoCopies) || take === 8) throw error;
		console.log(`Take ${take}: ${error.message} Recording again.`);
	}
}
