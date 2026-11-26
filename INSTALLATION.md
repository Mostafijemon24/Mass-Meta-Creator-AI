# Installation

## Requirements

- WordPress 5.6 or newer (marked compatible up to 7.2)
- PHP 7.4 or newer
- An API key from Google Gemini, OpenRouter, Groq, OpenAI, or any OpenAI-compatible provider
- Yoast SEO or Rank Math, so the saved meta shows on your pages

## Install from GitHub

1. Download the repository and unzip it.
2. Place the folder at `wp-content/plugins/mass-meta-creator-ai/`. The main file must stay at `mass-meta-creator-ai/mass-meta-creator-ai.php`.
3. In wp-admin, go to **Plugins** and activate **Mass Meta Creator AI**.
4. Open **Meta Creator** in the left admin menu.

## First-run checklist

The Dashboard shows the same three steps and ticks them off as you go.

1. **API Setup** — choose a provider, paste the key, pick a model, press **Test and save**. Settings are stored only when the provider accepts them.
2. **Brand context** — describe the business in a sentence or two and save. Optional.
3. **Single page** — paste the URL of one published page, review the result, and save.

Then try **Bulk upload** with two or three URLs before importing a large file. Each row that needs the AI is one request to your provider.

## Upgrading from 1.0

Your key, model and homepage context are kept. A saved Gemini key shows as connected straight away.

## Uninstall

Deactivate and delete the plugin from the Plugins screen. `uninstall.php` removes every `mass_meta_creator_*` option. Meta already written to posts and pages is left in place.
