=== Mass Meta Creator AI ===
Contributors: mostafijemon
Tags: seo, ai, gemini, openrouter, meta tags
Requires at least: 5.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.1.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Donate link: https://mostafijemon.com/
Support: https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/issues

Write SEO titles, meta descriptions and focus keywords with AI, one page at a time or in bulk from a CSV.

== Description ==

**Mass Meta Creator AI** writes SEO titles, meta descriptions and focus keywords for your WordPress pages with AI and saves them to Yoast SEO or Rank Math. Work on one page at a time, or upload a CSV and update hundreds in one run.

### 🚀 Who is this plugin for?
This plugin is the perfect solution for:
* **SEO Agencies & Professionals:** Who need to optimize hundreds of client pages quickly without manual writing.
* **Bloggers & Content Creators:** Who have a large archive of posts missing proper meta tags.
* **Web Developers:** Who want to deliver SEO-ready sites to clients without hiring a copywriter.
* **Site Owners:** Who want to migrate content or update old posts with fresh, AI-generated SEO data.

### ⚙️ How it Works
1.  **Connect an AI provider:** Google Gemini, OpenRouter, Groq, OpenAI, or any OpenAI-compatible API. One button tests the key and saves it.
2.  **Describe your business:** One or two sentences so the tags sound like your brand. Optional.
3.  **Single page:** Paste a URL, review and edit what the AI wrote, check the search preview, then save.
4.  **Bulk upload:** Upload a CSV of page URLs, check the list, and update them all in one go.

### 🔑 API Usage & Key Policy (Important)
* **Bring Your Own Key (BYOK):** This plugin does not ship an API key. Create one with your provider and paste it in API Setup.
* **Direct Connection:** The key is stored in your WordPress database. Requests go from your site to the provider you chose. They do not pass through the plugin author's server.
* **Cost:** Gemini, OpenRouter and Groq have free options. OpenAI is paid. Usage is billed to your own key.

### ✨ Features
* **Five provider options:** Google Gemini, OpenRouter, Groq, OpenAI, or any OpenAI-compatible endpoint.
* **Dashboard:** A 3-step setup checklist, connection status and your recently updated pages.
* **Single page generator:** Editable fields, character counters and a search preview.
* **Bulk upload:** The AI fills only the CSV cells you leave empty. Optional feature images are downloaded and set.
* **Guided tour:** Runs on first visit and can be replayed any time.
* **Yoast and Rank Math:** Saves the title, description and focus keyword to the active plugin.

== Installation ==

1. Upload the `mass-meta-creator-ai` folder to the `/wp-content/plugins/` directory.
2. Activate the plugin through the 'Plugins' menu in WordPress.
3. Open **Meta Creator** in your dashboard menu.

== How to Use ==

**Step 1: Connect your AI (one time)**
1. Go to **Meta Creator > API Setup**.
2. Choose a provider and paste your own API key.
3. Pick a model and click **Test and save**.

**Step 2: Brand context (optional)**
1. Go to **Brand context**.
2. Describe your business in one or two sentences and click **Save**.

**Step 3: One page**
1. Go to **Single page** and paste the full URL of a published page.
2. Click **Generate meta tags**, edit if needed, then **Save to page**.

**Step 4: Many pages**
1. Go to **Bulk upload** and click **Download sample CSV**.
2. Fill the `Page URL` column with full URLs of published pages on this site.
3. Choose the file, check the list, and click **Update pages**.

== Frequently Asked Questions ==

= Do I need to pay for the plugin? =
The plugin itself is free. You need your own API key. Gemini, OpenRouter and Groq have free options; usage still counts against that key.

= Can I use this without Yoast or Rank Math? =
The tags are written to the Yoast SEO and Rank Math fields, so you need one of them active for the tags to show on your pages.

= Does the plugin store my API key? =
Yes, but only in your own WordPress database (`wp_options` table). It is never shared with us.

== Screenshots ==

1. Dashboard - setup status, quick actions and recently updated pages.
2. Dashboard on a new install - the 3-step setup checklist.
3. API Setup - choose a provider, paste a key, pick a model, Test and save.
4. API Setup - OpenRouter connected with a typed model ID.
5. API Setup - Other API with a custom base URL.
6. Brand context - describe your business for on-brand tags.
7. Single page - review, edit and preview before saving.
8. Bulk upload - choose a CSV file.
9. Bulk upload - review the pages before updating.
10. Bulk upload - per-row results after a run.
11. Help - quick fixes and common questions.
12. Guided tour - a step-by-step walkthrough on first visit.

== Changelog ==

= 1.1.1 =
* Stricter cleaning of URLs sent from the admin screen.
* Added the License URI plugin header.
* New banner and icon on the plugin page.

= 1.1.0 =
* Redesigned interface: Dashboard, Single page, Bulk upload, API Setup, Brand context and Help, with a guided tour.
* Added OpenRouter, Groq and any OpenAI-compatible provider. OpenAI now works.
* Single page generator with a search preview.
* Bulk upload uses the title, description, keyword and image columns from your CSV.
* All actions now require administrator permission.
* Compatibility: marked for WordPress 7.2. The plugin uses no jQuery, REST API, block editor, Abilities API or Interactivity API code.

= 1.0 =
* Initial release with Google Gemini bulk meta generation.

== Upgrade Notice ==

= 1.1.1 =
Small maintenance release. Safe to update.

= 1.1.0 =
New interface and more AI providers. Your key, model and context are kept.

== Additional Information ==

**Service Disclosure & Data Privacy**

This plugin relies on external Artificial Intelligence services to generate content. Transparency is our priority:

* **3rd Party Services:** Generation calls only the provider you select: Google Gemini (`generativelanguage.googleapis.com`), OpenAI (`api.openai.com`), OpenRouter (`openrouter.ai`), Groq (`api.groq.com`), or the custom base URL you enter.
* **Data Transmission:** A request sends your brand context, the page URL, and the page's heading and opening text to that provider so it can write the meta tags.
* **No Intermediary:** The plugin author does not receive the API key, the prompts, or the generated text. The connection is your site and your provider.
* **API Key Responsibility:** You manage your own usage and any cost. This plugin does not sell credits.

**Terms of Use:** By using this plugin, you agree to the terms of the provider you select: [Google Generative AI](https://ai.google.dev/terms), [OpenAI](https://openai.com/policies/terms-of-use), [OpenRouter](https://openrouter.ai/terms), [Groq](https://groq.com/terms-of-use/).
