# How to use Mass Meta Creator AI

The plugin writes SEO titles, meta descriptions and focus keywords for pages that already exist on your WordPress site, using your own AI API key. Open **Meta Creator** in the admin menu.

## 1. API Setup

1. Choose a provider. Gemini, OpenRouter and Groq have free options; OpenAI needs billing. **Other API** accepts any OpenAI-compatible endpoint.
2. Paste the API key. The box on the right explains where to get one.
3. Pick a model. For OpenRouter and Groq, **Other** lets you type any model ID. For **Other API**, also enter the base URL (it usually ends in `/v1`).
4. Press **Test and save**.

The test makes a real call to the provider. If it fails, nothing is saved and the message says what to fix. The dot next to **API Setup** and the pill in the top-right corner turn green when you are connected.

## 2. Brand context

Describe the business in one or two sentences — who you are, what you sell, where — and press **Save**. This text is sent with every request so the tags sound like your brand. It is optional.

## 3. Single page

1. Paste the full URL of a published page, post or product on this site.
2. Press **Generate meta tags**.
3. Edit the title, description and keyword if you want. The counters turn amber near the limit and red over it, and the preview shows roughly how the result looks in search.
4. Press **Save to page**. Nothing is saved before that.

## 4. Bulk upload

1. Build a CSV with this header (or press **Download sample CSV**, which is pre-filled with a few of your own pages):

```csv
Page URL,Meta Title,Meta Description,Focus Keyword,Feature Image URL
```

2. Put one full page URL per row. Leave the other columns empty for the AI to fill, or type your own values to have them saved as-is.
3. Choose the file (or drop it on the box) and check the list. **Tags come from** shows whether each row uses your CSV, the AI, or both.
4. Press **Update pages** and keep the tab open until it finishes.

Row results:

- **Updated** — tags were saved.
- **Not found** — the URL does not match a published page on this site. Drafts are skipped.
- **Failed** — the AI provider returned an error; the reason is shown under the badge.

Saving replaces the existing tags and cannot be undone. Back up first if the pages matter, and start with 50–100 pages because providers limit how fast you can send requests.

## Length

- Title: up to about 60 characters
- Description: up to about 160 characters
- Focus keyword: one to three words

## Where the meta is stored

| Plugin | Title | Description | Focus keyword |
| --- | --- | --- | --- |
| Yoast SEO | `_yoast_wpseo_title` | `_yoast_wpseo_metadesc` | `_yoast_wpseo_focuskw` |
| Rank Math | `rank_math_title` | `rank_math_description` | `rank_math_focus_keyword` |

## If something fails

- **Key rejected** — copy the key again in full, or create a new one.
- **Model not found** — pick a model from the list, or check a typed model ID against the provider's docs.
- **Provider is limiting requests** — wait a minute. Bulk runs retry a rate-limited row once on their own.
- **Not found** — the URL must belong to a published page on this site, including the correct domain.
- **Image could not be saved** — the image URL must be public, a JPG, PNG or WebP, and WordPress must be able to write to `wp-content/uploads/`.

Keep the API key in the plugin settings only. Do not put it in the CSV or the brand context.
