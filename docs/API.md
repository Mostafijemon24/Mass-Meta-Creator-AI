# Actions and stored options

The plugin is two classes: `Mass_Meta_Creator_Core` in `mass-meta-creator-ai.php` (admin screen, settings, AJAX) and `Mass_Meta_Creator_AI_Client` in `includes/` (provider catalogue and HTTP calls). These are WordPress admin endpoints, not a public HTTP API.

## Options

| Option | Purpose |
| --- | --- |
| `mass_meta_creator_homepage_context` | Brand context sent with each prompt |
| `mass_meta_creator_provider` | `gemini`, `openrouter`, `groq`, `openai` or `custom` |
| `mass_meta_creator_api_key` | API key for the selected provider |
| `mass_meta_creator_gemini_model` | Model ID for the selected provider (name kept from 1.0) |
| `mass_meta_creator_custom_url` | Base URL when the provider is `custom` |
| `mass_meta_creator_connected` | `1` once **Test and save** has succeeded |
| `mass_meta_creator_activity` | The last 10 pages updated, for the Dashboard |

Older option names prefixed with `amai_` or `auraseo_` are copied into these keys once, when the new key is still empty.

## Admin AJAX

Every action requires the `manage_options` capability and the nonce in `massMetaCreator.nonce` (action `mass_meta_creator_ajax_nonce`), sent as `security`. Errors come back as `{ code, message }`; `message` is written to be shown to the user.

| Action | Request fields | Result |
| --- | --- | --- |
| `mass_meta_creator_test_connection` | `provider`, `key`, `model`, `base_url` | Calls the provider; on success stores the settings and returns them |
| `mass_meta_creator_save_context` | `context` | Stores the brand context |
| `mass_meta_creator_generate_meta` | `page_url` | Returns `title`, `desc`, `key`. Fails with `not_found` before any AI call if the URL is not a published page here |
| `mass_meta_creator_save_meta` | `page_url`, `title`, `desc`, `key`, `img_url` | Writes the SEO meta, optionally sideloads the featured image, returns `image` (`none`, `saved`, `failed`) and the recent `activity` |

Empty `title` / `desc` / `key` values are skipped on save, so a blank never wipes an existing tag.

## Provider calls

| Provider | Endpoint |
| --- | --- |
| Gemini | `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` (test: `GET …/models/{model}`), key in the `x-goog-api-key` header |
| OpenAI | `https://api.openai.com/v1/chat/completions` |
| OpenRouter | `https://openrouter.ai/api/v1/chat/completions` |
| Groq | `https://api.groq.com/openai/v1/chat/completions` |
| Other API | `{base URL}/chat/completions` |

The model is asked for a JSON object `{"title","description","keyword"}`. The `title|description|keyword` format from 1.0 is still parsed as a fallback.

## Meta written on save

`_yoast_wpseo_title`, `_yoast_wpseo_metadesc`, `_yoast_wpseo_focuskw` when Yoast SEO is active; `rank_math_title`, `rank_math_description`, `rank_math_focus_keyword` when Rank Math is active; both sets when neither is.
