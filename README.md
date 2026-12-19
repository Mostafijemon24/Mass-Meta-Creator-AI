<p align="center">
  <img src=".github/assets/banner.svg" alt="Mass Meta Creator AI — AI SEO titles, meta descriptions and focus keywords for WordPress" width="100%">
</p>

<div align="center">

<img src="assets/img/logo.png" alt="Meta Creator logo" width="96" height="96">

# Mass Meta Creator AI

**AI-written SEO titles, meta descriptions and focus keywords for WordPress —<br>one page at a time, or hundreds at once from a CSV.**

Saves straight into **Yoast SEO** and **Rank Math**. Bring your own key. Free AI tiers supported.

[![Latest release](https://img.shields.io/github/v/release/Mostafijemon24/Mass-Meta-Creator-AI?color=0b63f6&label=release)](https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/releases/latest)
[![License: GPL v2+](https://img.shields.io/badge/license-GPL%20v2%2B-0b63f6.svg)](LICENSE)
![WordPress 5.6 – 7.2](https://img.shields.io/badge/WordPress-5.6%20%E2%80%93%207.2-21759b.svg)
![PHP 7.4+](https://img.shields.io/badge/PHP-7.4%2B-777bb4.svg)
![No build step](https://img.shields.io/badge/build%20step-none-0f8a6a.svg)
![No jQuery](https://img.shields.io/badge/jQuery-not%20needed-0f8a6a.svg)

[**Download**](https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/releases/latest) ·
[Quick start](#-quick-start) ·
[Screens](#-a-tour-of-every-screen) ·
[Guided tour](#-the-guided-tour) ·
[For developers](#-for-developers) ·
[FAQ](#-faq)

<br>

<img src="docs/screenshots/dashboard.png" alt="Meta Creator dashboard inside wp-admin" width="100%">

</div>

---

## Contents

- [Why this plugin](#-why-this-plugin)
- [Features](#-features)
- [AI providers](#-ai-providers)
- [Quick start](#-quick-start)
- [A tour of every screen](#-a-tour-of-every-screen)
- [The guided tour](#-the-guided-tour)
- [CSV format](#-csv-format)
- [Where the tags are saved](#-where-the-tags-are-saved)
- [Privacy and security](#-privacy-and-security)
- [Tested before release](#-tested-before-release)
- [For developers](#-for-developers)
- [Troubleshooting](#-troubleshooting)
- [FAQ](#-faq)
- [Changelog](#-changelog) · [Contributing](#-contributing) · [License](#-license) · [Author](#-author)

---

## 💡 Why this plugin

Writing a good title and description for every page is slow, and most sites have dozens of pages with none at all. Meta Creator does that work for you:

1. **Connect an AI** — a free Gemini, OpenRouter or Groq key is enough.
2. **Describe your business** in one sentence so the tags sound like your brand.
3. **Paste a URL** (or upload a CSV of URLs), review what the AI wrote, and save.

Nothing is written to your site until you press **Save**. Nothing ever passes through a third-party server of ours — requests go from your WordPress site straight to the AI provider you chose.

## ✨ Features

| | |
| --- | --- |
| 🧭 **Dashboard** | A 3-step setup checklist with a progress bar, live status cards and your recently updated pages |
| 📝 **Single page** | Generate, edit, count characters and preview the search result before saving |
| 📦 **Bulk upload** | CSV in, a review step with an overwrite warning, then a row-by-row progress run |
| 🔌 **5 provider options** | Google Gemini, OpenRouter, Groq, OpenAI, or any OpenAI-compatible API |
| ✅ **Test and save** | One button makes a real call to the provider and stores the settings only if it works |
| 🎯 **Brand context** | One or two sentences that are sent with every request |
| 🗺️ **Guided tour** | A 7-step spotlight walkthrough on first visit, replayable any time |
| 🧠 **Content-aware prompt** | The AI sees the page's heading and opening text, not just its URL |
| 🧾 **Smart CSV** | Quoted cells, commas inside cells and reordered columns all work; the AI fills only what you left empty |
| 🖼️ **Featured images** | Optional image URL per row is downloaded and set as the featured image |
| 🛟 **Help built in** | Quick fixes for the common errors, right inside the plugin |
| ⚡ **Light** | Plain JavaScript, no jQuery, no build step, no external assets — the font is bundled |

## 🔌 AI providers

| Provider | Cost | Good to know |
| --- | --- | --- |
| **Google Gemini** | Free tier | Recommended starting point |
| **OpenRouter** | Free models | One key, many models. Model IDs ending in `:free` cost nothing |
| **Groq** | Free tier | Very fast responses |
| **OpenAI** | Paid | Needs billing set up on your account |
| **Other API** | Up to you | Any OpenAI-compatible endpoint — Mistral, Together, DeepSeek, a local server… Enter its base URL and model ID |

The model lists are a starting point. For OpenRouter and Groq, choose **Other — type a model ID** to use any model your key can reach.

## 🚀 Quick start

1. Download **`mass-meta-creator-ai.zip`** from the [latest release](https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/releases/latest).
2. In wp-admin go to **Plugins → Add New → Upload Plugin**, choose the zip and activate it.
3. Open **Meta Creator** in the admin menu. The tour starts by itself.
4. **API Setup** → pick a provider → paste your key → **Test and save**.
5. **Single page** → paste the URL of a published page → **Generate meta tags** → **Save to page**.

That's it. Move on to **Bulk upload** once one page looks right.

> **Requirements:** WordPress 5.6 to 7.2, PHP 7.4+, an API key from one of the providers above, and Yoast SEO or Rank Math so the saved tags show on your pages. The plugin edits existing published pages, posts and products — it does not create content.

<details>
<summary><b>Manual install (Git or FTP)</b></summary>

```bash
cd wp-content/plugins
git clone https://github.com/Mostafijemon24/Mass-Meta-Creator-AI.git mass-meta-creator-ai
```

The folder must be named `mass-meta-creator-ai`, with `mass-meta-creator-ai.php` directly inside it. Then activate **Mass Meta Creator AI** on the Plugins screen. More detail in [INSTALLATION.md](INSTALLATION.md).

</details>

---

## 🖥 A tour of every screen

### 1. Dashboard

The home screen answers three questions at a glance: *am I set up, what can I do, and what did I do last?*

**On a new install** you get a checklist. Each step ticks itself off and the next one becomes the highlighted button:

<img src="docs/screenshots/dashboard-new.png" alt="Dashboard on a new install with the 3-step setup checklist" width="100%">

**Once you are set up** the checklist disappears and the space goes to your work:

<img src="docs/screenshots/dashboard.png" alt="Dashboard after setup with status cards and recently updated pages" width="100%">

- **Create meta tags** — two big entry points: one page, or many pages.
- **Status** — which AI and model are connected, your brand context, and which SEO plugin was detected.
- **Recently updated pages** — the last five pages you saved, with how long ago.
- The **pill in the top-right corner** shows the connection status on every screen. Click it to change provider or key.

### 2. API Setup

Three numbered steps on the left, instructions for getting a key on the right. The instructions change with the provider you pick.

<img src="docs/screenshots/api-setup.png" alt="API Setup with Google Gemini selected" width="100%">

**Test and save** makes a real request to the provider. If the key or model is wrong, nothing is saved and the message tells you what to fix. When it works, the dot in the sidebar and the pill in the corner turn green:

<img src="docs/screenshots/api-setup-openrouter.png" alt="API Setup connected to OpenRouter with a typed model ID" width="100%">

**Other API** adds a base-URL field, so any OpenAI-compatible service works:

<img src="docs/screenshots/api-setup-custom.png" alt="API Setup with the Other API option and a base URL field" width="100%">

### 3. Brand context

One or two sentences about who you are, what you sell and where. It is sent with every request so the tags sound like your brand instead of generic filler. Optional — but worth the 20 seconds.

<img src="docs/screenshots/brand-context.png" alt="Brand context screen" width="100%">

### 4. Single page

Paste a URL, press **Generate meta tags**, and you get three editable fields plus a live preview.

<img src="docs/screenshots/single-page.png" alt="Single page screen with generated tags and a search preview" width="100%">

- **Counters** turn amber when you get close to the limit (60 for titles, 160 for descriptions) and red when you go over.
- **How it may look in search** updates as you type.
- **Try again** asks the AI for a fresh version.
- Nothing touches your page until **Save to page**.

### 5. Bulk upload

A three-stage flow, shown by the stepper at the top.

**Upload** — choose or drop a CSV. *Try with sample data* and *Download sample CSV* are pre-filled with a few of your own published pages, so a first run works out of the box.

<img src="docs/screenshots/bulk-upload.png" alt="Bulk upload — choose a CSV file" width="100%">

**Review** — every row is listed before anything happens, with a clear warning that existing tags will be replaced. *Tags come from* shows whether a row uses your CSV values, the AI, or both.

<img src="docs/screenshots/bulk-review.png" alt="Bulk upload — review the pages before updating" width="100%">

**Update** — rows are processed one at a time with a progress bar. Each ends as **Updated**, **Not found** (no published page at that URL — drafts are skipped, and no AI request is spent on it) or **Failed** (with the provider's reason shown underneath).

<img src="docs/screenshots/bulk-done.png" alt="Bulk upload — finished run with per-row results" width="100%">

### 6. Help

Quick fixes for the four errors people actually hit, the common questions, and links to the full documentation and issue tracker.

<img src="docs/screenshots/help.png" alt="Help screen with troubleshooting and common questions" width="100%">

### Sidebar

Always visible: the six screens grouped into **Create** and **Setup**, status dots next to *API Setup* and *Brand context*, a **Hire Expert** card for hands-on SEO help, and **Take the tour**.

---

## 🗺 The guided tour

The first time an administrator opens Meta Creator, a spotlight tour walks through the plugin in seven short steps. It dims the page, highlights one thing at a time and opens the matching screen as it goes.

<img src="docs/screenshots/tour-1.png" alt="Guided tour, step 1: Start here" width="100%">

| Step | Highlights | What it says |
| --- | --- | --- |
| 1 | Dashboard | **Start here** — your checklist, connection status and recent pages |
| 2 | API Setup | **Connect your AI** — pick a provider, paste a key, Test and save. Once. |
| 3 | Brand context | **Describe your business** — so every tag sounds like your brand |
| 4 | Single page | **One page at a time** — paste, review, save |
| 5 | Bulk upload | **Many pages at once** — upload, check, update |
| 6 | Status pill | **Always know your status** — click it any time to change provider or key |
| 7 | Help | **Stuck?** — quick fixes, and where to replay this tour |

<img src="docs/screenshots/tour-2.png" alt="Guided tour, step 2: Connect your AI" width="100%">

<img src="docs/screenshots/tour-6.png" alt="Guided tour, step 6: the connection status pill" width="100%">

- **Next / Back** move between steps; **Skip tour** or <kbd>Esc</kbd> closes it.
- It runs once per browser. **Take the tour** in the sidebar replays it whenever you like.
- It follows the highlighted element when you scroll or resize the window.

---

## 📄 CSV format

```csv
Page URL,Meta Title,Meta Description,Focus Keyword,Feature Image URL
https://example.com/services/seo-audit/,,,,
https://example.com/about/,About Us | Example,"Meet the team behind Example, since 2012.",about us,
https://example.com/pricing/,,,,https://example.com/images/pricing.jpg
```

| Column | Required | What happens |
| --- | --- | --- |
| `Page URL` | **Yes** | Full URL of a published page, post or product on this site |
| `Meta Title` | No | Saved as-is. Empty → the AI writes it |
| `Meta Description` | No | Saved as-is. Empty → the AI writes it |
| `Focus Keyword` | No | Saved as-is. Empty → the AI writes it |
| `Feature Image URL` | No | Downloaded to the media library and set as the featured image |

- A row with title, description and keyword all filled in **never calls the AI** — useful for importing tags you already wrote.
- Columns are matched by header name, so a reordered file still works. A file with no header row is read in the order above.
- An empty cell never wipes a tag that already exists on the page.
- Start with 50–100 pages. AI providers limit how fast you can send requests; a rate-limited row is retried once automatically.

## 🗂 Where the tags are saved

| Plugin | Title | Description | Focus keyword |
| --- | --- | --- | --- |
| Yoast SEO | `_yoast_wpseo_title` | `_yoast_wpseo_metadesc` | `_yoast_wpseo_focuskw` |
| Rank Math | `rank_math_title` | `rank_math_description` | `rank_math_focus_keyword` |

Tags go to whichever plugin is active (both, if both are). With neither active, both sets are written so they are waiting when you install one. Saving replaces the existing values and there is no undo — back up before a large bulk run.

## 🔒 Privacy and security

**Your data**

- The API key lives in your own `wp_options` table and is sent only to the provider you selected.
- A request contains your brand context, the page URL, and the page's heading and opening text (about 1,500 characters).
- The plugin author receives nothing: no key, no prompts, no results, no analytics.
- No external assets are loaded. The Poppins font ships inside the plugin.

**Hardening**

- Every AJAX action checks a nonce **and** the `manage_options` capability; saving also checks `edit_post` for the target page.
- All input is sanitised on the way in; all dynamic text is escaped on the way out, in PHP and in JavaScript.
- TLS certificates are verified on every provider call. The Gemini key travels in a header, not in the URL.
- A URL must belong to this site and resolve to a *published* post before anything is generated or written.
- Uninstalling removes every option the plugin created. SEO meta already saved to your pages is left alone.

## ✅ Tested before release

Each version is checked before it is published:

| Check | Result |
| --- | --- |
| PHP syntax, every file | ✅ Pass |
| Backend logic — reading AI replies, matching URLs to published pages, provider error handling, 1.0 → 1.1 settings upgrade | ✅ 33 of 33 checks pass |
| Interface flows — every screen, the bulk run and the full guided tour | ✅ 65 of 65 checks pass |
| Layout against the WordPress admin stylesheets, desktop and mobile widths | ✅ Renders correctly, no horizontal scroll |
| Script errors in the browser console across all screens | ✅ None |
| Output escaping (HTML typed into a title is shown as text, never run) | ✅ Pass |

---

## 🛠 For developers

### Architecture

```mermaid
flowchart LR
    A["admin.js<br>state + render()"] -- "admin-ajax + nonce" --> B["Mass_Meta_Creator_Core<br>settings · prompt · save"]
    B --> C["Mass_Meta_Creator_AI_Client<br>provider catalogue · HTTP"]
    C --> D[("Gemini")]
    C --> E[("OpenAI-compatible<br>OpenAI · OpenRouter · Groq · custom")]
    B --> F[("post meta<br>Yoast SEO · Rank Math")]
```

- **PHP renders an empty container.** Everything the screen needs — settings, provider catalogue, context, recent activity, detected SEO plugins, nonce — arrives once through `wp_localize_script` as `massMetaCreator`.
- **`admin.js` is about 1,200 lines of plain JavaScript.** One `state` object, one `render()`. Typing never triggers a redraw: the `input` handler updates only the counter, preview or message that depends on that field, so the caret and IME composition are never disturbed.
- **All CSS is scoped under `.mmc-app`** with design tokens as custom properties, so nothing leaks into the rest of wp-admin and wp-admin's form styles don't leak in.
- **Screens are deep-linkable** through the `tab` query argument and work with the browser's Back button.

### Project structure

```
mass-meta-creator-ai/
├── mass-meta-creator-ai.php        # Menu, settings, AJAX, prompt, saving meta
├── includes/
│   └── class-mass-meta-creator-ai-client.php   # Provider catalogue + HTTP calls
├── assets/
│   ├── css/admin.css               # The whole admin screen
│   ├── js/admin.js                 # The whole admin screen (no build step)
│   ├── fonts/                      # Poppins 400/600 (SIL OFL)
│   └── img/                        # Logo and admin-menu icon
├── docs/                           # Usage, API reference, development notes, screenshots
├── uninstall.php                   # Removes plugin options
└── readme.txt                      # WordPress.org readme
```

### AJAX actions

All actions are admin-only (`manage_options`) and expect the nonce as `security`. Errors return `{ code, message }`, where `message` is written to be shown to the user.

| Action | Fields | Result |
| --- | --- | --- |
| `mass_meta_creator_test_connection` | `provider`, `key`, `model`, `base_url` | Calls the provider; stores and returns the settings on success |
| `mass_meta_creator_save_context` | `context` | Stores the brand context |
| `mass_meta_creator_generate_meta` | `page_url` | `{ title, desc, key }` — or `not_found` before any AI call |
| `mass_meta_creator_save_meta` | `page_url`, `title`, `desc`, `key`, `img_url` | Writes the meta; returns `image` status and recent `activity` |

Full reference, including stored options and provider endpoints: [docs/API.md](docs/API.md).

### Adding a provider

Add one entry to `Mass_Meta_Creator_AI_Client::providers()` and, if it speaks the OpenAI chat-completions format, its base URL to `$bases`. The admin screen picks up the card, model list and key instructions from that array — no JavaScript changes needed.

```php
'mistral' => [
    'name'   => 'Mistral',
    'short'  => 'Mistral',
    'note'   => 'European models',
    'tag'    => 'Free tier',
    'free'   => true,
    'ph'     => 'Your API key',
    'models' => [ [ 'id' => 'mistral-small-latest', 'label' => 'Mistral Small — fast' ] ],
    'how'    => 'How to get a Mistral key',
    'steps'  => [ 'Open the Mistral console and sign in.', 'Create an API key.', 'Copy the key and paste it here.' ],
    'link'   => 'https://console.mistral.ai/',
    'linkLabel' => 'Open Mistral console',
],
```

### Local development

Symlink the folder into `wp-content/plugins/mass-meta-creator-ai`, activate, and edit. There is nothing to compile. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for the pre-pull-request checklist.

---

## 🧯 Troubleshooting

| You see | What to do |
| --- | --- |
| *That key was rejected* | Copy the key again in full, or create a new one. For Gemini, make sure the Generative AI API is enabled |
| *Model not found* | Pick a model from the list, or check a typed model ID against the provider's docs |
| *The provider is limiting requests* | Wait a minute. Free tiers allow only a few requests per minute |
| *This account has no credit* | Add billing details, or switch to a free model |
| **Not found** on a bulk row | The URL must exactly match a published page on this site, including the domain |
| *Tags saved, but the image could not be saved* | The image URL must be public, a JPG/PNG/WebP, and `wp-content/uploads/` must be writable |

## ❓ FAQ

<details>
<summary><b>Is it free?</b></summary>

The plugin is free and open source. You need your own AI key; Gemini, OpenRouter and Groq all have free options. Usage is billed to your key, never through us.
</details>

<details>
<summary><b>Will it overwrite my existing meta tags?</b></summary>

Yes — saving replaces the existing title, description and keyword, and there is no undo. The bulk screen warns you before it starts. Back up first if the pages matter.
</details>

<details>
<summary><b>Does it work without Yoast SEO or Rank Math?</b></summary>

The tags are stored either way, but they only appear in your pages' HTML when one of those plugins is active. The Dashboard tells you which one was detected.
</details>

<details>
<summary><b>Does it work with WooCommerce products and custom post types?</b></summary>

Yes. Any public post type works — use the full URL of the published item.
</details>

<details>
<summary><b>How many pages can I process at once?</b></summary>

There is no hard limit, but AI providers have rate limits. Start with 50–100 and keep the tab open until the run finishes.
</details>

<details>
<summary><b>What language are the tags written in?</b></summary>

The AI is told to write in the same language as the page.
</details>

<details>
<summary><b>I'm upgrading from 1.0. Do I lose my settings?</b></summary>

No. Your key, model and homepage context are kept, and a saved Gemini key shows as connected straight away.
</details>

## 📜 Changelog

**1.1.1** — Stricter URL cleaning, `License URI` header, new WordPress.org banner.

**1.1.0** — Complete interface redesign (Dashboard, Single page, Bulk upload, API Setup, Brand context, Help, guided tour) · OpenRouter, Groq and any OpenAI-compatible provider · working OpenAI support · single-page generator with search preview · CSV columns honoured in bulk runs · administrator-only AJAX and verified TLS.

Full history in [CHANGELOG.md](CHANGELOG.md).

## 🤝 Contributing

Bug reports and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and include your WordPress and PHP versions plus the active SEO plugin when reporting a bug.

- [Report a bug or request a feature](https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/issues)
- [How to use](docs/USAGE.md) · [API reference](docs/API.md) · [Development notes](docs/DEVELOPMENT.md) · [Installation](INSTALLATION.md)

## ⚖ License

[GPLv2 or later](LICENSE). The bundled Poppins font is licensed under the [SIL Open Font License](assets/fonts/OFL.txt).

Using an AI provider means accepting that provider's own terms of service.

## 👤 Author

**Mostafij Emon** — [mostafijemon.com](https://mostafijemon.com/)

Need hands-on help with SEO or a custom build? **[Hire an expert →](https://mostafijemon.com/)**

<div align="center">
<br>
If this plugin saves you time, a ⭐ on the repository helps other people find it.
</div>

---

<div align="center">

### Author

**Md Mostafijur Rahman (Mostafij Emon)**<br>
Lead Website Designer &amp; full-stack developer · Dhaka, Bangladesh

[![Portfolio](https://img.shields.io/badge/Portfolio-mostafijemon.com-0D152C?style=flat-square)](https://mostafijemon.com)
[![GitHub](https://img.shields.io/badge/GitHub-Mostafijemon24-181717?style=flat-square&logo=github)](https://github.com/Mostafijemon24)
[![Email](https://img.shields.io/badge/Email-hello%40mostafijemon.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@mostafijemon.com)

If this project is useful to you, please give it a ⭐. It helps other people find it.

</div>
