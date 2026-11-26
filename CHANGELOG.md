# Mass Meta Creator AI - Changelog

## Version 1.1.1 - November 26, 2026

### Improved
- Stricter cleaning of the page URL, image URL and custom base URL sent from the admin screen
- Added the `License URI` plugin header
- New WordPress.org banner and icon that match the Meta Creator logo

## Version 1.1.0 - November 26, 2026

### Redesigned
- New admin interface under the **Meta Creator** menu: Dashboard, Single page, Bulk upload, API Setup, Brand context and Help
- Dashboard with a 3-step setup checklist, status cards and recently updated pages
- Guided tour on first visit, replayable from the sidebar
- New logo, blue colour scheme and Poppins typeface (bundled, no external requests)

### Added
- OpenRouter, Groq and any OpenAI-compatible provider ("Other API" with a base URL and model ID)
- OpenAI now actually generates; in 1.0 only Gemini was called
- **Test and save**: one button that checks the key and model with the provider and stores them only if they work
- Single page generator with editable fields, character counters and a search preview
- Bulk upload uses the Meta Title, Meta Description, Focus Keyword and Feature Image URL columns; the AI fills only what is empty
- Bulk review step with a warning before anything is overwritten, per-row results and a progress bar
- **Hire Expert** link in the sidebar

### Improved
- The prompt includes the page's heading and opening text, not just its URL
- URLs that are not published pages on this site are skipped before any AI call
- Clear error messages for rejected keys, unknown models, rate limits and missing credit
- CSV reader handles quoted cells, commas inside cells and reordered columns
- Tags are written to the active SEO plugin; an empty value never wipes an existing tag

### Security
- All AJAX actions now require the `manage_options` capability as well as the nonce
- TLS certificates are verified on provider calls
- The Gemini key is sent in a header instead of the URL

### Compatibility
- Marked for WordPress 7.2. The plugin uses no jQuery, REST API, block editor components, Abilities API or Interactivity API code, so the 7.2 changes in those areas do not apply
- The admin-menu icon style is now added with `wp_add_inline_style` instead of printed in the page head

### Removed
- Separate "Check API Status" and "Check Model" buttons (replaced by **Test and save**)
- The in-admin Documentation submenu and markdown viewer (Help now links to the GitHub documentation)

## Version 1.0.1 - January 3, 2026

### Added
- Professional Code Documentation: Added comprehensive PHPDoc and JSDoc comments
- Enhanced Security: Improved nonce verification and sanitization
- Installation Guide: Added INSTALLATION.md for easy setup
- Contributing Guidelines: Added CONTRIBUTING.md for contributors
- Improved Styling: Enhanced CSS with CSS variables and better organization
- Better Error Messages: More user-friendly error notifications
- Version Constants: Added constants for versioning (MASS_META_CREATOR_AI_VERSION)
- Uninstall Hook: Added proper cleanup on plugin uninstall

### Improved
- Performance: Better code organization and loading efficiency
- Code Quality: Added inline comments explaining functionality
- User Feedback: Enhanced status messages with visual indicators
- Responsive Design: Better mobile and tablet support
- Asset Loading: Uses constants instead of hardcoded paths

### Security
- Improved wp_verify_nonce() implementation
- Better input sanitization with sanitize_text_field() and wp_kses_post()
- Enhanced AJAX endpoint security

### Changed
- Reorganized file structure for scalability
- Created languages/ directory for translation support
- Created docs/ directory for documentation
- Renamed version from 1.0 to 1.0.1

### Technical
- Define Constants: MASS_META_CREATOR_AI_VERSION, MASS_META_CREATOR_AI_PATH, MASS_META_CREATOR_AI_URL
- Domain Path: Added for i18n support
- PHPDoc Headers: Complete function documentation

## Version 1.0 - January 1, 2026

### Initial Release
- Core plugin functionality
- Google Gemini AI support
- OpenAI support
- CSV import/export
- Meta tag generation
- Feature image handling
- Yoast SEO integration
- Rank Math integration
- API configuration dashboard
- Professional UI design

---

## Future Roadmap

### Planned Features
- Multi-language support (i18n)
- Scheduled auto-generation
- Analytics and reporting
- Custom prompt templates
- Mobile app integration
- Batch optimization
- Advanced filtering

### Community Contributions Welcome

See CONTRIBUTING.md for how to help!

