import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { globalIgnores, defineConfig } from 'eslint/config';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'esbuild.config.mjs',
		'scripts/dev-vault.mjs',
		'version-bump.mjs',
		'validate-release.mjs',
		// Build tooling, never bundled into the plugin.
		'vitest.config.ts',
		'playwright.config.mjs',
		'tests/browser/**',
		'tests/obsidian-*.mjs',
		'tests/demo-clip.mjs',
		'tests/listing-screenshots.mjs',
		'tests/screencast.mjs',
		'tools/**',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mts', 'manifest.json'],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
);
