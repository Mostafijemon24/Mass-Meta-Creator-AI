# Development

## Local setup

1. Run WordPress 5.6+ on PHP 7.4+.
2. Symlink or copy this folder to `wp-content/plugins/mass-meta-creator-ai`.
3. Activate **Mass Meta Creator AI**.
4. For debugging, log errors instead of printing them in wp-admin:

```php
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Use an API key only in that local site. Do not commit it.

## Files

```
mass-meta-creator-ai/
├── mass-meta-creator-ai.php   # Admin menu, settings, AJAX, prompt, saving meta
├── includes/
│   └── class-mass-meta-creator-ai-client.php   # Provider catalogue and HTTP calls
├── uninstall.php              # Deletes plugin options
├── assets/css/admin.css       # The whole admin screen, scoped under .mmc-app
├── assets/js/admin.js         # The admin screen (plain JavaScript, no build step)
├── assets/fonts/              # Poppins 400/600 (SIL OFL)
├── assets/img/                # Logo and admin-menu icon
├── docs/
├── readme.txt                 # WordPress.org readme
└── README.md, INSTALLATION.md, CONTRIBUTING.md, CHANGELOG.md, LICENSE
```

## Admin screen

The menu slug is `mass-meta-creator-ai`. PHP prints an empty `#mass-meta-creator-app` container and passes everything else through `wp_localize_script` as `massMetaCreator` (settings, provider catalogue, context, recent activity, detected SEO plugins, nonce).

`admin.js` keeps one `state` object and a `render()` that redraws the screen. Typing never triggers a redraw — the `input` handler updates only the counter, preview or message that depends on the field — so the caret and IME composition are left alone. Screens are `dashboard`, `single`, `bulk`, `api`, `context`, `help`, reflected in the `tab` query argument. The 1.0 tab names (`basic`, `ai_setup`, `doc`) still open the matching screen.

To add a provider, add an entry to `Mass_Meta_Creator_AI_Client::providers()` and, if it is OpenAI-compatible, its base URL to `$bases`. The screen picks it up from there.

## Checks before a pull request

- **Test and save** with a valid key, a wrong key, an empty key, and a typed model ID.
- Generate and save a single page; edit a field and confirm the counter and preview follow.
- Import a CSV with a full row, an empty row, a draft URL and an image URL, and run it.
- Confirm a missing URL does not call the AI and does not write meta.
- Reload on each screen and use the browser's Back button.
- Clear `mmc_tour_done` from localStorage and walk the tour.
