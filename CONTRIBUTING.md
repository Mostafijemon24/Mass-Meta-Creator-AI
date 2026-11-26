# Contributing to Mass Meta Creator AI

Thanks for helping. This plugin is licensed under the GPLv2 or later. Contributions are accepted under the same license.

## How to send a change

1. Fork [Mostafijemon24/Mass-Meta-Creator-AI](https://github.com/Mostafijemon24/Mass-Meta-Creator-AI).
2. Clone your fork and create a branch: `git checkout -b fix/short-description`.
3. Make the change and test it in wp-admin on WordPress 5.6+ and PHP 7.4+.
4. Open a pull request that explains the user-facing result.

## What to test

- API Setup: **Test and save** with a working key and with a wrong one
- Brand context save
- Single page: generate, edit, save
- Bulk upload of a small CSV, then **Update pages** against published URLs
- A URL that does not match a published page, which should end as **Not found** on that row
- Yoast and Rank Math meta keys after a successful save

## Code

- Follow the [WordPress PHP coding standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/php/).
- Verify nonces on admin actions and AJAX handlers.
- Sanitize input and escape output.
- Outbound HTTP goes only to the provider the site owner selected. Do not add calls to any other host.
- Do not commit API keys, `.env` files, or local WordPress configuration.

## Reporting a bug

Open an issue with the WordPress version, PHP version, the steps that failed, and whether Yoast or Rank Math is active. Include a screenshot when the problem is visible in the admin screen.
