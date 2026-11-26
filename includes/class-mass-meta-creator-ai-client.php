<?php
/**
 * Talks to the AI providers.
 *
 * Gemini uses Google's native API. OpenAI, OpenRouter, Groq and "Other API"
 * all speak the OpenAI chat-completions format, so they share one code path.
 *
 * @package Mass_Meta_Creator_AI
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Mass_Meta_Creator_AI_Client {

	const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

	/**
	 * Base URLs of the built-in OpenAI-compatible providers.
	 *
	 * @var array<string,string>
	 */
	private static $bases = [
		'openai'     => 'https://api.openai.com/v1',
		'openrouter' => 'https://openrouter.ai/api/v1',
		'groq'       => 'https://api.groq.com/openai/v1',
	];

	/**
	 * Provider catalogue. Sent to the admin screen as-is, so the labels here
	 * are what the user sees on the API Setup screen.
	 *
	 * @return array<string,array>
	 */
	public static function providers() {
		return [
			'gemini'     => [
				'name'      => 'Google Gemini',
				'short'     => 'Gemini',
				'note'      => 'Recommended',
				'tag'       => 'Free tier',
				'free'      => true,
				'ph'        => 'AIza…',
				'models'    => [
					[ 'id' => 'gemini-2.5-flash', 'label' => 'Gemini 2.5 Flash — fast, free tier' ],
					[ 'id' => 'gemini-1.5-pro', 'label' => 'Gemini 1.5 Pro — higher quality' ],
				],
				'how'       => 'How to get a free Gemini key',
				'steps'     => [ 'Open Google AI Studio and sign in.', 'Click "Create API key".', 'Copy the key and paste it here.' ],
				'link'      => 'https://aistudio.google.com/app/apikey',
				'linkLabel' => 'Open Google AI Studio',
			],
			'openrouter' => [
				'name'      => 'OpenRouter',
				'short'     => 'OpenRouter',
				'note'      => 'Many models, one key',
				'tag'       => 'Free models',
				'free'      => true,
				'ph'        => 'sk-or-…',
				'models'    => [
					[ 'id' => 'meta-llama/llama-3.3-70b-instruct:free', 'label' => 'Llama 3.3 70B — free' ],
					[ 'id' => 'deepseek/deepseek-chat:free', 'label' => 'DeepSeek Chat — free' ],
					[ 'id' => 'mistralai/mistral-7b-instruct:free', 'label' => 'Mistral 7B — free' ],
					[ 'id' => 'other', 'label' => 'Other — type a model ID' ],
				],
				'how'       => 'How to get an OpenRouter key',
				'steps'     => [ 'Open OpenRouter and sign in.', 'Go to Keys and click "Create key".', 'Copy the key and paste it here.', 'Models ending in ":free" cost nothing.' ],
				'link'      => 'https://openrouter.ai/keys',
				'linkLabel' => 'Open OpenRouter',
			],
			'groq'       => [
				'name'      => 'Groq',
				'short'     => 'Groq',
				'note'      => 'Very fast',
				'tag'       => 'Free tier',
				'free'      => true,
				'ph'        => 'gsk_…',
				'models'    => [
					[ 'id' => 'llama-3.3-70b-versatile', 'label' => 'Llama 3.3 70B — best quality' ],
					[ 'id' => 'llama-3.1-8b-instant', 'label' => 'Llama 3.1 8B — fastest' ],
					[ 'id' => 'other', 'label' => 'Other — type a model ID' ],
				],
				'how'       => 'How to get a free Groq key',
				'steps'     => [ 'Open the Groq console and sign in.', 'Go to API Keys and click "Create API key".', 'Copy the key and paste it here.' ],
				'link'      => 'https://console.groq.com/keys',
				'linkLabel' => 'Open Groq console',
			],
			'openai'     => [
				'name'      => 'OpenAI',
				'short'     => 'OpenAI',
				'note'      => 'Needs billing set up',
				'tag'       => 'Paid',
				'free'      => false,
				'ph'        => 'sk-…',
				'models'    => [
					[ 'id' => 'gpt-3.5-turbo', 'label' => 'GPT-3.5 Turbo — cheapest' ],
					[ 'id' => 'gpt-4', 'label' => 'GPT-4 — higher quality' ],
				],
				'how'       => 'How to get an OpenAI key',
				'steps'     => [ 'Open the OpenAI API platform and sign in.', 'Add billing details to your account.', 'Create a new API key and paste it here.' ],
				'link'      => 'https://platform.openai.com/api-keys',
				'linkLabel' => 'Open OpenAI platform',
			],
			'custom'     => [
				'name'      => 'Other API',
				'short'     => 'Custom API',
				'note'      => 'Any compatible provider',
				'tag'       => 'Custom',
				'free'      => false,
				'ph'        => 'Your API key',
				'models'    => [
					[ 'id' => 'other', 'label' => 'Custom model' ],
				],
				'how'       => 'How to connect another provider',
				'steps'     => [ 'Create an API key on your provider\'s site.', 'Copy its API base URL from their docs (usually ends in /v1).', 'Enter the model ID exactly as they list it.', 'Press Test and save.' ],
				'link'      => '',
				'linkLabel' => '',
			],
		];
	}

	/**
	 * Check that the key and model work, without writing anything.
	 *
	 * @param array $settings provider, api_key, model, custom_url.
	 * @return true|WP_Error
	 */
	public static function test( array $settings ) {
		if ( 'gemini' === $settings['provider'] ) {
			// Reading the model's own record proves both the key and the model id, and costs nothing.
			$result = self::request(
				'GET',
				self::GEMINI_BASE . '/models/' . rawurlencode( $settings['model'] ),
				[ 'x-goog-api-key' => $settings['api_key'] ],
				null,
				20
			);
			return is_wp_error( $result ) ? $result : true;
		}

		$reply = self::chat( $settings, 'Reply with the single word OK.', 30 );
		return is_wp_error( $reply ) ? $reply : true;
	}

	/**
	 * Send one prompt and return the model's text reply.
	 *
	 * @param array  $settings provider, api_key, model, custom_url.
	 * @param string $prompt   Prompt text.
	 * @param int    $timeout  Seconds.
	 * @return string|WP_Error
	 */
	public static function chat( array $settings, $prompt, $timeout = 60 ) {
		if ( 'gemini' === $settings['provider'] ) {
			$data = self::request(
				'POST',
				self::GEMINI_BASE . '/models/' . rawurlencode( $settings['model'] ) . ':generateContent',
				[ 'x-goog-api-key' => $settings['api_key'] ],
				[
					'contents'         => [ [ 'parts' => [ [ 'text' => $prompt ] ] ] ],
					'generationConfig' => [ 'temperature' => 0.4 ],
				],
				$timeout
			);
			if ( is_wp_error( $data ) ) {
				return $data;
			}
			$text = '';
			if ( isset( $data['candidates'][0]['content']['parts'] ) && is_array( $data['candidates'][0]['content']['parts'] ) ) {
				foreach ( $data['candidates'][0]['content']['parts'] as $part ) {
					if ( isset( $part['text'] ) && empty( $part['thought'] ) ) {
						$text .= $part['text'];
					}
				}
			}
		} else {
			$base = self::base_url( $settings );
			if ( '' === $base ) {
				return new WP_Error( 'no_base_url', 'Enter the API base URL first.' );
			}
			$data = self::request(
				'POST',
				$base . '/chat/completions',
				[ 'Authorization' => 'Bearer ' . $settings['api_key'] ],
				[
					'model'       => $settings['model'],
					'messages'    => [ [ 'role' => 'user', 'content' => $prompt ] ],
					'temperature' => 0.4,
				],
				$timeout
			);
			if ( is_wp_error( $data ) ) {
				return $data;
			}
			$text = isset( $data['choices'][0]['message']['content'] ) && is_string( $data['choices'][0]['message']['content'] )
				? $data['choices'][0]['message']['content']
				: '';
		}

		$text = trim( $text );
		if ( '' === $text ) {
			return new WP_Error( 'empty_response', 'The AI returned an empty answer. Try again.' );
		}
		return $text;
	}

	/**
	 * Base URL for the OpenAI-compatible providers, without a trailing slash.
	 *
	 * @param array $settings Settings.
	 * @return string
	 */
	public static function base_url( array $settings ) {
		if ( 'custom' === $settings['provider'] ) {
			$url = untrailingslashit( trim( (string) $settings['custom_url'] ) );
			// People often paste the full endpoint from the docs.
			$url = preg_replace( '#/chat/completions$#', '', $url );
			return $url;
		}
		return isset( self::$bases[ $settings['provider'] ] ) ? self::$bases[ $settings['provider'] ] : '';
	}

	/**
	 * @param string     $method  GET or POST.
	 * @param string     $url     Endpoint.
	 * @param array      $headers Extra headers.
	 * @param array|null $body    JSON body for POST.
	 * @param int        $timeout Seconds.
	 * @return array|WP_Error Decoded JSON on success.
	 */
	private static function request( $method, $url, array $headers, $body, $timeout ) {
		$args = [
			'method'  => $method,
			'timeout' => $timeout,
			'headers' => array_merge( [ 'Content-Type' => 'application/json' ], $headers ),
		];
		if ( null !== $body ) {
			$args['body'] = wp_json_encode( $body );
		}

		$res = wp_remote_request( $url, $args );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'network', 'Could not reach the AI provider: ' . $res->get_error_message() );
		}

		$code = (int) wp_remote_retrieve_response_code( $res );
		$data = json_decode( wp_remote_retrieve_body( $res ), true );

		if ( $code >= 200 && $code < 300 ) {
			if ( ! is_array( $data ) ) {
				return new WP_Error( 'bad_response', 'The provider sent an answer this plugin could not read. Check the API base URL.' );
			}
			// Some gateways report errors with a 200 status.
			if ( isset( $data['error'] ) && ! isset( $data['choices'] ) && ! isset( $data['candidates'] ) ) {
				return self::error_from( 400, $data );
			}
			return $data;
		}

		return self::error_from( $code, is_array( $data ) ? $data : [] );
	}

	/**
	 * Turn a provider error into a message a non-developer can act on.
	 *
	 * @param int   $code HTTP status.
	 * @param array $data Decoded error body.
	 * @return WP_Error
	 */
	private static function error_from( $code, array $data ) {
		$detail = '';
		if ( isset( $data['error']['message'] ) && is_string( $data['error']['message'] ) ) {
			$detail = $data['error']['message'];
		} elseif ( isset( $data['error'] ) && is_string( $data['error'] ) ) {
			$detail = $data['error'];
		} elseif ( isset( $data['message'] ) && is_string( $data['message'] ) ) {
			$detail = $data['message'];
		}
		$detail = trim( wp_strip_all_tags( $detail ) );
		if ( strlen( $detail ) > 200 ) {
			$detail = substr( $detail, 0, 200 ) . '…';
		}

		$about_key = (bool) preg_match( '/api[ _-]?key|unauthori[sz]ed|authentication|invalid.*token/i', $detail );

		if ( 401 === $code || 403 === $code || ( 400 === $code && $about_key ) ) {
			return new WP_Error( 'invalid_key', 'That key was rejected. Check it was copied in full, or create a new one.' );
		}
		if ( 404 === $code || ( 400 === $code && preg_match( '/model/i', $detail ) ) ) {
			return new WP_Error( 'model_not_found', 'Model not found. Pick a different model, or check the model ID is typed exactly as the provider lists it.' );
		}
		if ( 429 === $code ) {
			return new WP_Error( 'rate_limited', 'The provider is limiting requests for this key right now. Wait a minute and try again.' );
		}
		if ( 402 === $code ) {
			return new WP_Error( 'billing', 'The provider says this account has no credit. Add billing details or pick a free model.' );
		}

		$message = 'The AI provider returned an error (HTTP ' . $code . ').';
		if ( '' !== $detail ) {
			$message .= ' ' . $detail;
		}
		return new WP_Error( 'provider_error', $message );
	}
}
