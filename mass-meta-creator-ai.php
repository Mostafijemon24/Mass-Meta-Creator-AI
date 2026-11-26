<?php
/**
 * Plugin Name: Mass Meta Creator AI
 * Description: Write SEO titles, meta descriptions and focus keywords for your pages with AI, one page at a time or in bulk from a CSV. Saves to Yoast SEO and Rank Math.
 * Version: 1.1.1
 * Author: Mostafij Emon
 * Author URI: https://mostafijemon.com/
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: mass-meta-creator-ai
 * Requires at least: 5.6
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MASS_META_CREATOR_AI_VERSION', '1.1.1' );

require_once plugin_dir_path( __FILE__ ) . 'includes/class-mass-meta-creator-ai-client.php';

class Mass_Meta_Creator_Core {

	private $slug = 'mass-meta-creator-ai';

	private $nonce_action = 'mass_meta_creator_ajax_nonce';

	private $option_keys = [
		'context'    => 'mass_meta_creator_homepage_context',
		'provider'   => 'mass_meta_creator_provider',
		'api_key'    => 'mass_meta_creator_api_key',
		// Holds the model id for whichever provider is selected. The name is kept from 1.0.
		'model'      => 'mass_meta_creator_gemini_model',
		'custom_url' => 'mass_meta_creator_custom_url',
		'connected'  => 'mass_meta_creator_connected',
		'activity'   => 'mass_meta_creator_activity',
	];

	const ACTIVITY_LIMIT = 10;

	public function __construct() {
		add_action( 'admin_menu', [ $this, 'register_menu' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'load_assets' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'menu_icon_css' ] );
		add_action( 'admin_init', [ $this, 'migrate_legacy_options' ] );

		add_action( 'wp_ajax_mass_meta_creator_test_connection', [ $this, 'ajax_test_connection' ] );
		add_action( 'wp_ajax_mass_meta_creator_save_context', [ $this, 'ajax_save_context' ] );
		add_action( 'wp_ajax_mass_meta_creator_generate_meta', [ $this, 'ajax_generate_meta' ] );
		add_action( 'wp_ajax_mass_meta_creator_save_meta', [ $this, 'ajax_save_meta' ] );
	}

	public function register_menu() {
		add_menu_page(
			'Meta Creator',
			'Meta Creator',
			'manage_options',
			$this->slug,
			[ $this, 'render_ui' ],
			plugin_dir_url( __FILE__ ) . 'assets/img/menu-icon.png',
			99
		);
	}

	/**
	 * The menu icon is a 40px image shown at 20px so it stays sharp on retina screens.
	 * Runs on every admin screen because the menu is always visible.
	 */
	public function menu_icon_css() {
		wp_register_style( 'mass-meta-creator-menu', false, [], MASS_META_CREATOR_AI_VERSION );
		wp_enqueue_style( 'mass-meta-creator-menu' );
		wp_add_inline_style(
			'mass-meta-creator-menu',
			'#adminmenu .toplevel_page_' . $this->slug . ' .wp-menu-image img{width:20px;height:20px;padding:7px 0 0;opacity:1}'
		);
	}

	public function load_assets( $hook ) {
		if ( 'toplevel_page_' . $this->slug !== $hook ) {
			return;
		}

		$url = plugin_dir_url( __FILE__ );
		wp_enqueue_style( 'mass-meta-creator-admin', $url . 'assets/css/admin.css', [], MASS_META_CREATOR_AI_VERSION );
		wp_enqueue_script( 'mass-meta-creator-admin', $url . 'assets/js/admin.js', [], MASS_META_CREATOR_AI_VERSION, true );
		wp_localize_script( 'mass-meta-creator-admin', 'massMetaCreator', $this->screen_data() );
	}

	/**
	 * Everything the admin screen needs to draw itself.
	 *
	 * @return array
	 */
	private function screen_data() {
		$legacy_tabs = [
			'basic'    => 'context',
			'ai_setup' => 'api',
			'doc'      => 'help',
		];
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Only picks which screen to show.
		$tab = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'dashboard';
		if ( isset( $legacy_tabs[ $tab ] ) ) {
			$tab = $legacy_tabs[ $tab ];
		}

		return [
			'ajaxUrl'       => admin_url( 'admin-ajax.php' ),
			'nonce'         => wp_create_nonce( $this->nonce_action ),
			'pageUrl'       => admin_url( 'admin.php?page=' . $this->slug ),
			'logo'          => plugin_dir_url( __FILE__ ) . 'assets/img/logo.png',
			'screen'        => $tab,
			'siteName'      => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
			'homeUrl'       => home_url( '/' ),
			'now'           => time(),
			'providers'     => Mass_Meta_Creator_AI_Client::providers(),
			'providerOrder' => array_keys( Mass_Meta_Creator_AI_Client::providers() ),
			'settings'      => $this->public_settings(),
			'context'       => $this->get_context(),
			'activity'      => $this->get_activity(),
			'seo'           => $this->seo_plugins(),
			'samplePages'   => $this->sample_page_urls(),
			'links'         => [
				'hire'   => 'https://mostafijemon.com/',
				'docs'   => 'https://github.com/Mostafijemon24/Mass-Meta-Creator-AI#readme',
				'issues' => 'https://github.com/Mostafijemon24/Mass-Meta-Creator-AI/issues',
			],
		];
	}

	public function migrate_legacy_options() {
		$legacy_map = [
			'amai_homepage_context'    => $this->option_keys['context'],
			'amai_provider'            => $this->option_keys['provider'],
			'amai_api_key'             => $this->option_keys['api_key'],
			'amai_gemini_model'        => $this->option_keys['model'],
			'auraseo_homepage_context' => $this->option_keys['context'],
			'auraseo_provider'         => $this->option_keys['provider'],
			'auraseo_api_key'          => $this->option_keys['api_key'],
			'auraseo_gemini_model'     => $this->option_keys['model'],
		];

		foreach ( $legacy_map as $old_key => $new_key ) {
			$new_exists = get_option( $new_key, null );
			$old_exists = get_option( $old_key, null );
			if ( null === $new_exists && null !== $old_exists ) {
				update_option( $new_key, $old_exists );
			}
		}
	}

	/* ---------------------------------------------------------------------
	 * Stored settings
	 * ------------------------------------------------------------------- */

	/**
	 * @return array provider, api_key, model, custom_url, connected.
	 */
	private function get_settings() {
		$providers = Mass_Meta_Creator_AI_Client::providers();
		$provider  = (string) get_option( $this->option_keys['provider'], 'gemini' );
		if ( ! isset( $providers[ $provider ] ) ) {
			$provider = 'gemini';
		}

		$api_key = (string) get_option( $this->option_keys['api_key'], '' );
		$model   = (string) get_option( $this->option_keys['model'], '' );
		if ( '' === $model ) {
			$first = $providers[ $provider ]['models'][0]['id'];
			$model = 'other' === $first ? '' : $first;
		}

		// Sites upgrading from 1.0 have a key but no "connected" flag yet. 1.0 only ever
		// called Gemini, so a saved key counts as connected when Gemini is selected.
		$flag      = get_option( $this->option_keys['connected'], null );
		$connected = null === $flag ? ( '' !== $api_key && 'gemini' === $provider ) : (bool) $flag;

		return [
			'provider'   => $provider,
			'api_key'    => $api_key,
			'model'      => $model,
			'custom_url' => (string) get_option( $this->option_keys['custom_url'], '' ),
			'connected'  => $connected && '' !== $api_key && '' !== $model,
		];
	}

	/**
	 * Settings in the shape the admin screen uses.
	 */
	private function public_settings() {
		$s = $this->get_settings();
		return [
			'provider'  => $s['provider'],
			'apiKey'    => $s['api_key'],
			'model'     => $s['model'],
			'customUrl' => $s['custom_url'],
			'connected' => $s['connected'],
		];
	}

	private function get_context() {
		// 1.0 stored this from a rich-text editor, so it may contain markup.
		return trim( wp_strip_all_tags( (string) get_option( $this->option_keys['context'], '' ) ) );
	}

	private function get_activity() {
		$items = get_option( $this->option_keys['activity'], [] );
		return is_array( $items ) ? array_slice( array_values( $items ), 0, 5 ) : [];
	}

	private function add_activity( $post_id, $title ) {
		$items = get_option( $this->option_keys['activity'], [] );
		if ( ! is_array( $items ) ) {
			$items = [];
		}

		$path  = wp_make_link_relative( get_permalink( $post_id ) );
		$items = array_values(
			array_filter(
				$items,
				function ( $item ) use ( $post_id ) {
					return ! isset( $item['id'] ) || (int) $item['id'] !== (int) $post_id;
				}
			)
		);
		array_unshift(
			$items,
			[
				'id'    => (int) $post_id,
				'url'   => $path ? $path : '/',
				'title' => '' !== $title ? $title : get_the_title( $post_id ),
				'time'  => time(),
			]
		);

		update_option( $this->option_keys['activity'], array_slice( $items, 0, self::ACTIVITY_LIMIT ), false );
	}

	private function seo_plugins() {
		return [
			'yoast'    => defined( 'WPSEO_VERSION' ),
			'rankmath' => class_exists( 'RankMath' ) || defined( 'RANK_MATH_VERSION' ),
		];
	}

	/**
	 * A few real pages from this site, used for the sample CSV so a first
	 * bulk run works instead of failing on made-up URLs.
	 *
	 * @return string[]
	 */
	private function sample_page_urls() {
		$ids = get_posts(
			[
				'post_type'        => [ 'page', 'post' ],
				'post_status'      => 'publish',
				'numberposts'      => 5,
				'orderby'          => 'modified',
				'order'            => 'DESC',
				'fields'           => 'ids',
				'has_password'     => false,
				'suppress_filters' => true,
			]
		);
		return array_values( array_filter( array_map( 'get_permalink', $ids ) ) );
	}

	/* ---------------------------------------------------------------------
	 * Admin screen
	 * ------------------------------------------------------------------- */

	public function render_ui() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Insufficient permissions.' );
		}
		?>
		<h1 class="screen-reader-text">Meta Creator</h1>
		<hr class="wp-header-end">
		<div id="mass-meta-creator-app" class="mmc-app">
			<noscript><p style="padding:24px">Meta Creator needs JavaScript. Turn it on in your browser and reload this page.</p></noscript>
		</div>
		<?php
	}

	/* ---------------------------------------------------------------------
	 * AJAX
	 * ------------------------------------------------------------------- */

	private function guard() {
		check_ajax_referer( $this->nonce_action, 'security' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'code' => 'forbidden', 'message' => 'You are not allowed to do this.' ], 403 );
		}
	}

	private function post_text( $key ) {
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		return isset( $_POST[ $key ] ) ? trim( sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) ) : '';
	}

	private function fail( WP_Error $error ) {
		wp_send_json_error( [ 'code' => $error->get_error_code(), 'message' => $error->get_error_message() ] );
	}

	/**
	 * "Test and save": the settings are stored only when the provider accepts them.
	 */
	public function ajax_test_connection() {
		$this->guard();

		$providers = Mass_Meta_Creator_AI_Client::providers();
		$settings  = [
			'provider'   => $this->post_text( 'provider' ),
			'api_key'    => $this->post_text( 'key' ),
			'model'      => $this->post_text( 'model' ),
			'custom_url' => '',
		];

		if ( ! isset( $providers[ $settings['provider'] ] ) ) {
			$this->fail( new WP_Error( 'bad_provider', 'Choose a provider first.' ) );
		}
		if ( '' === $settings['api_key'] ) {
			$this->fail( new WP_Error( 'no_key', 'Paste your API key first.' ) );
		}
		if ( 'custom' === $settings['provider'] ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
			$settings['custom_url'] = isset( $_POST['base_url'] ) ? untrailingslashit( esc_url_raw( trim( sanitize_text_field( wp_unslash( $_POST['base_url'] ) ) ), [ 'http', 'https' ] ) ) : '';
			if ( '' === $settings['custom_url'] ) {
				$this->fail( new WP_Error( 'no_base_url', 'Enter the API base URL first. It should start with https://' ) );
			}
		}
		if ( '' === $settings['model'] || 'other' === $settings['model'] ) {
			$this->fail( new WP_Error( 'no_model', 'Type a model ID first.' ) );
		}

		$result = Mass_Meta_Creator_AI_Client::test( $settings );
		if ( is_wp_error( $result ) ) {
			$this->fail( $result );
		}

		update_option( $this->option_keys['provider'], $settings['provider'] );
		update_option( $this->option_keys['api_key'], $settings['api_key'] );
		update_option( $this->option_keys['model'], $settings['model'] );
		update_option( $this->option_keys['custom_url'], $settings['custom_url'] );
		update_option( $this->option_keys['connected'], 1 );

		wp_send_json_success( [ 'settings' => $this->public_settings() ] );
	}

	public function ajax_save_context() {
		$this->guard();
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$context = isset( $_POST['context'] ) ? trim( sanitize_textarea_field( wp_unslash( $_POST['context'] ) ) ) : '';
		update_option( $this->option_keys['context'], $context );
		wp_send_json_success( [ 'context' => $context ] );
	}

	/**
	 * Ask the AI for a title, description and focus keyword for one page.
	 */
	public function ajax_generate_meta() {
		$this->guard();

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$url  = isset( $_POST['page_url'] ) ? esc_url_raw( trim( sanitize_text_field( wp_unslash( $_POST['page_url'] ) ) ) ) : '';
		$post = $this->find_post( $url );
		if ( is_wp_error( $post ) ) {
			$this->fail( $post );
		}

		$settings = $this->get_settings();
		if ( ! $settings['connected'] ) {
			$this->fail( new WP_Error( 'not_connected', 'Connect an AI provider on the API Setup screen first.' ) );
		}

		$reply = Mass_Meta_Creator_AI_Client::chat( $settings, $this->build_prompt( $post, $url ) );
		if ( is_wp_error( $reply ) ) {
			$this->fail( $reply );
		}

		$meta = $this->parse_reply( $reply );
		if ( '' === $meta['title'] && '' === $meta['desc'] ) {
			$this->fail( new WP_Error( 'unreadable', 'The AI answered in a format this plugin could not read. Try again, or pick a different model.' ) );
		}

		wp_send_json_success( $meta );
	}

	/**
	 * Save tags (and optionally a featured image) to one page.
	 */
	public function ajax_save_meta() {
		$this->guard();

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$url  = isset( $_POST['page_url'] ) ? esc_url_raw( trim( sanitize_text_field( wp_unslash( $_POST['page_url'] ) ) ) ) : '';
		$post = $this->find_post( $url );
		if ( is_wp_error( $post ) ) {
			$this->fail( $post );
		}
		if ( ! current_user_can( 'edit_post', $post->ID ) ) {
			$this->fail( new WP_Error( 'forbidden', 'You are not allowed to edit this page.' ) );
		}

		$title = $this->post_text( 'title' );
		$desc  = $this->post_text( 'desc' );
		$key   = $this->post_text( 'key' );

		if ( '' === $title && '' === $desc && '' === $key ) {
			$this->fail( new WP_Error( 'nothing_to_save', 'There are no tags to save for this page.' ) );
		}

		$seo = $this->seo_plugins();
		// With neither plugin active, write both sets so the tags are waiting when one is installed.
		$to_yoast    = $seo['yoast'] || ! $seo['rankmath'];
		$to_rankmath = $seo['rankmath'] || ! $seo['yoast'];

		$fields = [
			[ $title, '_yoast_wpseo_title', 'rank_math_title' ],
			[ $desc, '_yoast_wpseo_metadesc', 'rank_math_description' ],
			[ $key, '_yoast_wpseo_focuskw', 'rank_math_focus_keyword' ],
		];
		foreach ( $fields as $field ) {
			if ( '' === $field[0] ) {
				continue; // An empty CSV cell never wipes a tag that is already there.
			}
			if ( $to_yoast ) {
				update_post_meta( $post->ID, $field[1], wp_slash( $field[0] ) );
			}
			if ( $to_rankmath ) {
				update_post_meta( $post->ID, $field[2], wp_slash( $field[0] ) );
			}
		}

		$image = 'none';
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$img = isset( $_POST['img_url'] ) ? esc_url_raw( trim( sanitize_text_field( wp_unslash( $_POST['img_url'] ) ) ), [ 'http', 'https' ] ) : '';
		if ( '' !== $img ) {
			require_once ABSPATH . 'wp-admin/includes/media.php';
			require_once ABSPATH . 'wp-admin/includes/file.php';
			require_once ABSPATH . 'wp-admin/includes/image.php';
			$attachment = media_sideload_image( $img, $post->ID, '' !== $title ? $title : get_the_title( $post ), 'id' );
			if ( ! is_wp_error( $attachment ) && set_post_thumbnail( $post->ID, $attachment ) ) {
				$image = 'saved';
			} else {
				$image = 'failed';
			}
		}

		$this->add_activity( $post->ID, $title );

		wp_send_json_success(
			[
				'image'    => $image,
				'activity' => $this->get_activity(),
				'now'      => time(),
			]
		);
	}

	/* ---------------------------------------------------------------------
	 * Helpers
	 * ------------------------------------------------------------------- */

	/**
	 * Find the published post, page or product behind a URL on this site.
	 *
	 * @param string $url Full URL.
	 * @return WP_Post|WP_Error
	 */
	private function find_post( $url ) {
		if ( '' === $url ) {
			return new WP_Error( 'no_url', 'Enter a page URL first.' );
		}

		$not_found = new WP_Error( 'not_found', 'No published page at this URL' );

		$strip_www = function ( $host ) {
			return preg_replace( '/^www\./', '', strtolower( (string) $host ) );
		};
		$host      = $strip_www( wp_parse_url( $url, PHP_URL_HOST ) );
		$home_host = $strip_www( wp_parse_url( home_url(), PHP_URL_HOST ) );
		if ( '' === $host || $host !== $home_host ) {
			return new WP_Error( 'not_found', 'This URL is not on this site' );
		}

		$post_id = url_to_postid( $url );

		if ( ! $post_id ) {
			$path      = trim( (string) wp_parse_url( $url, PHP_URL_PATH ), '/' );
			$home_path = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
			if ( '' !== $home_path && 0 === strpos( $path, $home_path ) ) {
				$path = trim( substr( $path, strlen( $home_path ) ), '/' );
			}

			if ( '' === $path ) {
				$post_id = (int) get_option( 'page_on_front' );
			} else {
				$types = get_post_types( [ 'public' => true ] );
				unset( $types['attachment'] );
				$found = get_page_by_path( $path, OBJECT, array_values( $types ) );
				if ( ! $found ) {
					$found = get_page_by_path( basename( $path ), OBJECT, array_values( $types ) );
				}
				if ( $found ) {
					$post_id = $found->ID;
				}
			}
		}

		$post = $post_id ? get_post( $post_id ) : null;
		if ( ! $post || 'publish' !== $post->post_status ) {
			return $not_found;
		}
		return $post;
	}

	private function build_prompt( WP_Post $post, $url ) {
		$site    = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$context = $this->get_context();
		$title   = wp_strip_all_tags( get_the_title( $post ) );

		$content = strip_shortcodes( (string) $post->post_content );
		$content = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( $content ) ) );
		if ( '' === $content && '' !== $post->post_excerpt ) {
			$content = wp_strip_all_tags( $post->post_excerpt );
		}
		if ( function_exists( 'mb_substr' ) ) {
			$content = mb_substr( $content, 0, 1500 );
		} else {
			$content = substr( $content, 0, 1500 );
		}

		$lines   = [];
		$lines[] = 'You are an SEO expert. Write the meta tags for one web page.';
		$lines[] = '';
		$lines[] = 'Site name: ' . $site;
		if ( '' !== $context ) {
			$lines[] = 'About the business: ' . $context;
		}
		$lines[] = 'Page URL: ' . $url;
		if ( '' !== $title ) {
			$lines[] = 'Page heading: ' . $title;
		}
		if ( '' !== $content ) {
			$lines[] = 'Page content (start): ' . $content;
		}
		$lines[] = '';
		$lines[] = 'Rules:';
		$lines[] = '- title: an SEO title of at most 60 characters in total. End it with " | ' . $site . '" when that still fits in 60 characters.';
		$lines[] = '- description: a meta description of at most 155 characters that makes people want to click.';
		$lines[] = '- keyword: one focus keyword of 1 to 3 words.';
		$lines[] = '- Write in the same language as the page.';
		$lines[] = '';
		$lines[] = 'Answer with only a JSON object and nothing else, like this:';
		$lines[] = '{"title":"...","description":"...","keyword":"..."}';

		return implode( "\n", $lines );
	}

	/**
	 * Read the AI's answer. JSON is expected; the "title|description|keyword"
	 * format from 1.0 is still understood as a fallback.
	 *
	 * @param string $reply Raw model text.
	 * @return array title, desc, key.
	 */
	private function parse_reply( $reply ) {
		$out = [ 'title' => '', 'desc' => '', 'key' => '' ];

		$start = strpos( $reply, '{' );
		$end   = strrpos( $reply, '}' );
		if ( false !== $start && false !== $end && $end > $start ) {
			$data = json_decode( substr( $reply, $start, $end - $start + 1 ), true );
			if ( is_array( $data ) ) {
				$pick = function ( array $names ) use ( $data ) {
					foreach ( $names as $name ) {
						if ( isset( $data[ $name ] ) && is_scalar( $data[ $name ] ) ) {
							return (string) $data[ $name ];
						}
					}
					return '';
				};
				$out['title'] = $pick( [ 'title', 'seo_title', 'meta_title' ] );
				$out['desc']  = $pick( [ 'description', 'desc', 'meta_description' ] );
				$out['key']   = $pick( [ 'keyword', 'focus_keyword', 'key' ] );
			}
		}

		if ( '' === $out['title'] && '' === $out['desc'] && substr_count( $reply, '|' ) >= 2 ) {
			$parts        = array_map( 'trim', explode( '|', $reply ) );
			$out['key']   = array_pop( $parts );
			$out['desc']  = array_pop( $parts );
			$out['title'] = implode( ' | ', $parts );
		}

		foreach ( $out as $name => $value ) {
			$value        = sanitize_text_field( $value );
			$out[ $name ] = trim( $value, " \t\n\r\0\x0B\"'`*" );
		}
		return $out;
	}
}

new Mass_Meta_Creator_Core();
