export const WEBSITE_URL = 'https://mindfulapps.xyz/section-variants/?utm_source=obsidian_app&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_settings';
export const FEATURE_REQUEST_URL = 'https://github.com/gabrielbacha/Obsidian-Section-Variants/issues/new?template=feature_request.yml';
export const BUG_REPORT_URL = 'https://github.com/gabrielbacha/Obsidian-Section-Variants/issues/new?template=bug_report.yml';
export const MORE_PLUGINS_URL = 'https://mindfulapps.xyz/obsidian/?utm_source=obsidian_app&utm_medium=referral&utm_campaign=obsidian_assets';
export const GITHUB_REPO_URL = 'https://github.com/gabrielbacha/Obsidian-Section-Variants';
export const STAR_ON_GITHUB_LABEL = 'Star on GitHub';

export const ABOUT_AND_FEEDBACK = {
  heading: 'About and feedback',
  name: 'Section Variants by Mindful Apps',
  description: 'Explore more tools at mindfulapps.xyz.',
  websiteLabel: 'Visit website',
  morePluginsLabel: 'More plugins',
  featureRequestLabel: 'Request a feature',
  bugReportLabel: 'Report a bug',
} as const;

export interface CompanionToolLink {
  readonly name: string;
  readonly description: string;
  readonly label: string;
  readonly url: string;
}

export const COMPANION_TOOLS: readonly CompanionToolLink[] = [
  {
    name: 'Prose Toolkit',
    description: 'Navigate, format, and extract sentences and highlights without leaving your note.',
    label: 'Open in Obsidian',
    url: 'obsidian://show-plugin?id=prose-toolkit',
  },
  {
    name: 'Better Search',
    description: 'Fast typo-tolerant fuzzy search for notes, file names, and content with live preview.',
    label: 'Open in Obsidian',
    url: 'obsidian://show-plugin?id=better-search',
  },
  {
    name: 'Lucy theme',
    description: 'Clean, Notion-inspired writing theme for Obsidian, Typora, and Zed.',
    label: 'View theme',
    url: 'https://mindfulapps.xyz/lucy/?utm_source=obsidian_app&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=section_variants_settings_lucy',
  },
];
