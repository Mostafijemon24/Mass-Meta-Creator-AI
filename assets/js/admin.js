/**
 * Meta Creator admin screen.
 *
 * One small state object, one render() that redraws the screen, and a few
 * targeted DOM updates while the user is typing (so the caret and IME
 * composition are never disturbed).
 */
( function () {
	'use strict';

	var D = window.massMetaCreator;
	var root = document.getElementById( 'mass-meta-creator-app' );
	if ( ! D || ! root ) {
		return;
	}

	var SCREENS = [ 'dashboard', 'single', 'bulk', 'api', 'context', 'help' ];
	var EXAMPLE_CONTEXT = 'We provide digital marketing services for small businesses in the UK.';
	var CSV_HEADER = 'Page URL,Meta Title,Meta Description,Focus Keyword,Feature Image URL';
	var TOUR_KEY = 'mmc_tour_done';
	var OK = '#0f8a6a', WARN = '#d97706', IDLE = '#cbd5e1';

	var TITLES = {
		dashboard: [ 'Dashboard', 'Write SEO titles, descriptions and focus keywords for your pages with AI.' ],
		single: [ 'Single page', 'Generate meta tags for one page, check them, then save.' ],
		bulk: [ 'Bulk upload', 'Update many pages at once from a CSV file.' ],
		api: [ 'API Setup', 'Connect Gemini, OpenAI, OpenRouter or any other AI API so the plugin can write for you.' ],
		context: [ 'Brand context', 'Tell the AI about your business so the tags it writes fit your brand.' ],
		help: [ 'Help', 'Quick fixes and answers.' ]
	};

	var TOUR = [
		{ t: 'nav-dashboard', screen: 'dashboard', title: 'Start here', text: 'The Dashboard shows your setup checklist, connection status and the pages you updated last.' },
		{ t: 'nav-api', screen: 'api', title: 'Connect your AI', text: 'Pick Gemini, OpenAI, OpenRouter, Groq or any other compatible API, paste your key and press Test and save. You only do this once.' },
		{ t: 'nav-context', screen: 'context', title: 'Describe your business', text: 'One or two sentences about your site. The AI uses it so every tag sounds like your brand.' },
		{ t: 'nav-single', screen: 'single', title: 'One page at a time', text: 'Paste a page URL, review the title, description and keyword the AI writes, then save.' },
		{ t: 'nav-bulk', screen: 'bulk', title: 'Many pages at once', text: 'Upload a CSV of URLs, check the list, then update them all in one go.' },
		{ t: 'conn', title: 'Always know your status', text: 'This shows whether the AI is connected. Click it any time to change provider or key.' },
		{ t: 'nav-help', screen: 'help', title: 'Stuck?', text: 'Help has quick fixes for common errors. You can replay this tour from the sidebar.' }
	];

	var TROUBLES = [
		{ q: '"Invalid key" error', a: 'Check the key was copied in full and has not expired. For Gemini, make sure the Generative AI API is enabled. If it still fails, create a new key.' },
		{ q: '"Model not found" error', a: 'Pick a model from the list on the API Setup screen, then press Test and save again.' },
		{ q: 'Pages not found after bulk upload', a: 'URLs must exactly match published pages, including the domain. Drafts are skipped.' },
		{ q: 'Images not saving', a: 'The image URL must be publicly accessible, in JPG, PNG or WebP, and WordPress must be able to write to /wp-content/uploads/.' }
	];

	var FAQS = [
		{ q: 'Will this overwrite my existing meta tags?', a: 'Yes. Saved tags replace existing ones and there is no undo, so back up before a bulk run.' },
		{ q: 'How many pages can I process at once?', a: 'There is no hard limit, but AI providers have rate limits. Start with 50–100 pages.' },
		{ q: 'Does it work with WooCommerce products?', a: 'Yes. Use the product page URL.' },
		{ q: 'Where are the tags saved?', a: 'In Yoast SEO or Rank Math, whichever is active, as the SEO title, meta description and focus keyword.' }
	];

	/* ------------------------------------------------------------------ */
	/* State                                                               */
	/* ------------------------------------------------------------------ */

	var loadedAt = Date.now();

	var state = {
		screen: SCREENS.indexOf( D.screen ) >= 0 ? D.screen : 'dashboard',
		saved: D.settings,
		form: null,
		testing: false, testMsg: '', testOk: false,
		context: D.context || '', savedContext: D.context || '', contextSaving: false, contextNote: '', contextNoteOk: true,
		url: '', urlError: '', generating: false, result: null, resultUrl: '',
		singleSaving: false, singleNote: '', singleNoteOk: true,
		bulkStage: 'upload', rows: [], bulkIdx: 0, bulkError: '',
		activity: D.activity || [],
		serverNow: D.now,
		tourStep: null, tourPos: null
	};

	var lastScreen = null;
	var hadResult = false;

	function provider( id ) {
		return D.providers[ id ] || D.providers.gemini;
	}

	/** Models offered for a provider, plus the saved model when it is not in the list. */
	function modelList( id ) {
		var list = provider( id ).models.slice();
		var s = state.saved;
		var hasOther = list.some( function ( m ) { return m.id === 'other'; } );
		var known = list.some( function ( m ) { return m.id === s.model; } );
		if ( s.provider === id && s.model && ! known && ! hasOther ) {
			list.push( { id: s.model, label: s.model + ' — current' } );
		}
		return list;
	}

	function formFromSaved() {
		var s = state.saved;
		var list = provider( s.provider ).models;
		var known = list.some( function ( m ) { return m.id === s.model && m.id !== 'other'; } );
		var hasOther = list.some( function ( m ) { return m.id === 'other'; } );
		return {
			provider: s.provider,
			apiKey: s.apiKey || '',
			showKey: false,
			customUrl: s.customUrl || '',
			model: known || ! hasOther ? ( s.model || list[ 0 ].id ) : 'other',
			customModel: ! known && hasOther ? ( s.model || '' ) : ''
		};
	}

	function effectiveModel() {
		var f = state.form;
		return f.model === 'other' ? f.customModel.trim() : f.model;
	}

	/** Short model name for a provider, e.g. "Gemini 2.5 Flash". */
	function modelName( providerId, modelId ) {
		var found = provider( providerId ).models.filter( function ( m ) { return m.id === modelId && m.id !== 'other'; } )[ 0 ];
		return found ? found.label.split( ' — ' )[ 0 ] : modelId;
	}

	function connectedMsg() {
		return 'Connected. ' + modelName( state.saved.provider, state.saved.model ) + ' is ready.';
	}

	function formMatchesSaved() {
		var f = state.form, s = state.saved;
		return s.connected && f.provider === s.provider && f.apiKey.trim() === s.apiKey && effectiveModel() === s.model &&
			( f.provider !== 'custom' || f.customUrl.trim().replace( /\/+$/, '' ) === s.customUrl );
	}

	state.form = formFromSaved();
	if ( state.saved.connected ) {
		state.testOk = true;
		state.testMsg = connectedMsg();
	}

	function seoLabel() {
		if ( D.seo.yoast && D.seo.rankmath ) { return 'Yoast SEO and Rank Math'; }
		if ( D.seo.yoast ) { return 'Yoast SEO'; }
		if ( D.seo.rankmath ) { return 'Rank Math'; }
		return '';
	}

	/* ------------------------------------------------------------------ */
	/* Helpers                                                             */
	/* ------------------------------------------------------------------ */

	var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
	function esc( value ) {
		return String( value == null ? '' : value ).replace( /[&<>"']/g, function ( c ) { return ESC[ c ]; } );
	}

	function $( id ) {
		return document.getElementById( id );
	}

	function now() {
		return state.serverNow + Math.round( ( Date.now() - loadedAt ) / 1000 );
	}

	function ago( time ) {
		var diff = Math.max( 0, now() - time );
		if ( diff < 60 ) { return 'Just now'; }
		if ( diff < 3600 ) { var m = Math.floor( diff / 60 ); return m + ( m === 1 ? ' minute ago' : ' minutes ago' ); }
		if ( diff < 86400 ) { var h = Math.floor( diff / 3600 ); return h + ( h === 1 ? ' hour ago' : ' hours ago' ); }
		if ( diff < 172800 ) { return 'Yesterday'; }
		if ( diff < 2592000 ) { return Math.floor( diff / 86400 ) + ' days ago'; }
		return new Date( time * 1000 ).toLocaleDateString();
	}

	/** POST to admin-ajax. Always resolves with { ok, data } where data.message is safe to show. */
	function post( action, fields ) {
		var body = new URLSearchParams();
		body.append( 'action', 'mass_meta_creator_' + action );
		body.append( 'security', D.nonce );
		Object.keys( fields || {} ).forEach( function ( k ) { body.append( k, fields[ k ] == null ? '' : fields[ k ] ); } );

		return fetch( D.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body } )
			.then( function ( res ) { return res.text(); } )
			.then( function ( text ) {
				var json;
				try { json = JSON.parse( text ); } catch ( e ) { json = null; }
				if ( ! json || typeof json !== 'object' ) {
					var expired = text === '-1' || text === '0';
					return { ok: false, data: { code: expired ? 'expired' : 'bad_response', message: expired ? 'Your session expired. Reload this page and try again.' : 'The server sent an unexpected answer. Reload this page and try again.' } };
				}
				var data = json.data && typeof json.data === 'object' ? json.data : {};
				if ( ! json.success && ! data.message ) {
					data.message = 'Something went wrong. Try again.';
				}
				return { ok: !! json.success, data: data };
			} )
			.catch( function () {
				return { ok: false, data: { code: 'network', message: 'Could not reach your site. Check your connection and try again.' } };
			} );
	}

	function wait( ms ) {
		return new Promise( function ( resolve ) { setTimeout( resolve, ms ); } );
	}

	/* ------------------------------------------------------------------ */
	/* Rendering                                                           */
	/* ------------------------------------------------------------------ */

	function navBtn( id, label, dot ) {
		return '<button type="button" class="mmc-nav-btn' + ( state.screen === id ? ' is-active' : '' ) + '" data-tour="nav-' + id + '" data-act="go" data-arg="' + id + '"' +
			( state.screen === id ? ' aria-current="page"' : '' ) + '>' +
			'<span>' + label + '</span>' +
			( dot ? '<span class="mmc-dot" style="background:' + dot + '"></span>' : '' ) +
			'</button>';
	}

	function viewSidebar() {
		var s = state;
		return '<aside class="mmc-side">' +
			'<div class="mmc-brand"><img src="' + esc( D.logo ) + '" alt="Meta Creator logo"><div class="mmc-brand-name">Meta Creator</div></div>' +
			'<nav class="mmc-nav" aria-label="Meta Creator">' +
				'<div class="mmc-nav-label">Create</div>' +
				navBtn( 'dashboard', 'Dashboard' ) + navBtn( 'single', 'Single page' ) + navBtn( 'bulk', 'Bulk upload' ) +
				'<div class="mmc-nav-label">Setup</div>' +
				navBtn( 'api', 'API Setup', s.saved.connected ? OK : WARN ) +
				navBtn( 'context', 'Brand context', s.savedContext ? OK : IDLE ) +
				navBtn( 'help', 'Help' ) +
			'</nav>' +
			'<div class="mmc-side-foot">' +
				'<a class="mmc-hire" href="' + esc( D.links.hire ) + '" target="_blank" rel="noopener">' +
					'<span class="mmc-hire-q">Need help with SEO?</span>' +
					'<span class="mmc-hire-cta"><span>Hire Expert</span><span class="mmc-hire-arrow" aria-hidden="true">↗</span></span>' +
				'</a>' +
				'<button type="button" class="mmc-tour-start" data-act="tour-start">Take the tour</button>' +
				'<div class="mmc-side-note">Saves to Yoast SEO and Rank Math</div>' +
			'</div>' +
		'</aside>';
	}

	function viewHeader() {
		var s = state, t = TITLES[ s.screen ];
		var html = '<header class="mmc-head">' +
			'<div class="mmc-head-text"><h1 class="mmc-title">' + t[ 0 ] + '</h1><p class="mmc-sub">' + t[ 1 ] + '</p></div>' +
			'<button type="button" class="mmc-pill" data-tour="conn" data-act="go" data-arg="api">' +
				'<span class="mmc-dot" style="background:' + ( s.saved.connected ? OK : WARN ) + '"></span>' +
				esc( s.saved.connected ? provider( s.saved.provider ).short + ' connected' : 'API not connected' ) +
			'</button>' +
		'</header>';

		if ( ! s.saved.connected && ( s.screen === 'single' || s.screen === 'bulk' ) ) {
			html += '<div class="mmc-banner">' +
				'<span><strong>Connect an AI provider first.</strong> The plugin needs an API key before it can write meta tags.</span>' +
				'<button type="button" class="mmc-btn mmc-btn--sm" data-act="go" data-arg="api">Connect AI</button>' +
			'</div>';
		}
		return html;
	}

	function viewDashboard() {
		var s = state;
		var usedOnce = s.activity.length > 0;
		var hasContext = !! s.savedContext;
		var steps = [
			{ n: 1, done: s.saved.connected, title: 'Connect an AI provider', text: 'Add a free Gemini or OpenRouter key, or any other AI API.', cta: 'Connect', go: 'api', primary: ! s.saved.connected },
			{ n: 2, done: hasContext, title: 'Describe your business', text: 'One or two sentences so the AI writes in your voice. Optional.', cta: 'Add context', go: 'context', primary: s.saved.connected && ! hasContext },
			{ n: 3, done: usedOnce, title: 'Create your first meta tags', text: 'Try one page first, then go bulk.', cta: 'Try one page', go: 'single', primary: s.saved.connected && hasContext }
		];
		var done = steps.filter( function ( x ) { return x.done; } ).length;
		var html = '';

		if ( done < 3 ) {
			html += '<section class="mmc-section">' +
				'<div class="mmc-setup-head">' +
					'<h2 class="mmc-h2">Get set up in 3 steps</h2>' +
					'<div class="mmc-bar mmc-bar--setup"><span style="width:' + ( done / 3 * 100 ) + '%"></span></div>' +
					'<span class="mmc-small mmc-muted">' + done + ' of 3 done</span>' +
				'</div>' +
				'<div class="mmc-grid mmc-grid--230">' +
				steps.map( function ( x ) {
					return '<div class="mmc-tile mmc-tile--step">' +
						'<div class="mmc-step-mark' + ( x.done ? ' is-done' : '' ) + '">' + ( x.done ? '✓' : x.n ) + '</div>' +
						'<div class="mmc-step-title">' + x.title + '</div>' +
						'<div class="mmc-muted mmc-small mmc-grow">' + x.text + '</div>' +
						( x.done
							? '<span class="mmc-step-done">Done</span>'
							: '<button type="button" class="mmc-step-btn' + ( x.primary ? ' is-primary' : '' ) + '" data-act="go" data-arg="' + x.go + '">' + x.cta + '</button>' ) +
					'</div>';
				} ).join( '' ) +
				'</div>' +
			'</section>';
		}

		html += '<section class="mmc-section">' +
			'<h2 class="mmc-h2">Create meta tags</h2>' +
			'<div class="mmc-grid mmc-grid--260" data-tour="actions">' +
				'<button type="button" class="mmc-action" data-act="go" data-arg="single">' +
					'<span class="mmc-eyebrow">One page</span>' +
					'<span class="mmc-action-title">Write meta tags for a single page</span>' +
					'<span class="mmc-action-text">Paste a URL, review what the AI writes, then save.</span>' +
					'<span class="mmc-action-go">Start →</span>' +
				'</button>' +
				'<button type="button" class="mmc-action" data-act="go" data-arg="bulk">' +
					'<span class="mmc-eyebrow">Many pages</span>' +
					'<span class="mmc-action-title">Update pages in bulk from a CSV</span>' +
					'<span class="mmc-action-text">Upload a list of URLs and update them all in one go.</span>' +
					'<span class="mmc-action-go">Upload CSV →</span>' +
				'</button>' +
			'</div>' +
		'</section>';

		var seo = seoLabel();
		var rows = [
			{ label: 'API provider', dot: s.saved.connected ? OK : WARN,
				value: s.saved.connected ? provider( s.saved.provider ).name + ' · ' + modelName( s.saved.provider, s.saved.model ) : 'Not connected yet',
				action: s.saved.connected ? 'Change' : 'Connect', go: 'api' },
			{ label: 'Brand context', dot: hasContext ? OK : IDLE,
				value: hasContext ? s.savedContext : 'Not added — tags will be more generic',
				action: hasContext ? 'Edit' : 'Add', go: 'context' }
		];
		html += '<section class="mmc-section">' +
			'<h2 class="mmc-h2">Status</h2>' +
			'<div class="mmc-grid mmc-grid--230">' +
			rows.map( function ( r ) {
				return '<div class="mmc-tile">' +
					'<div class="mmc-status-label"><span class="mmc-dot" style="background:' + r.dot + '"></span>' + r.label + '</div>' +
					'<div class="mmc-status-value mmc-grow">' + esc( r.value ) + '</div>' +
					'<button type="button" class="mmc-link-btn" data-act="go" data-arg="' + r.go + '">' + r.action + ' →</button>' +
				'</div>';
			} ).join( '' ) +
				'<div class="mmc-tile">' +
					'<div class="mmc-status-label"><span class="mmc-dot" style="background:' + ( seo ? OK : WARN ) + '"></span>SEO plugin</div>' +
					'<div class="mmc-status-value">' + ( seo ? esc( seo ) + ' detected' : 'No SEO plugin detected' ) + '</div>' +
					'<div class="mmc-small mmc-muted">' + ( seo ? 'Tags are saved there automatically.' : 'Install Yoast SEO or Rank Math so the saved tags show up on your pages.' ) + '</div>' +
				'</div>' +
			'</div>' +
		'</section>';

		html += '<section class="mmc-section">' +
			'<h2 class="mmc-h2">Recently updated pages</h2>' +
			( usedOnce
				? '<div class="mmc-grid mmc-grid--250">' + s.activity.slice( 0, 5 ).map( function ( a ) {
					return '<div class="mmc-tile">' +
						'<div class="mmc-act-title">' + esc( a.title ) + '</div>' +
						'<div class="mmc-act-url">' + esc( a.url ) + '</div>' +
						'<div class="mmc-act-when">' + esc( ago( a.time ) ) + '</div>' +
					'</div>';
				} ).join( '' ) + '</div>'
				: '<div class="mmc-empty">Nothing yet. Pages you update will show up here.</div>' ) +
		'</section>';

		return html;
	}

	function countClass( n, max ) {
		return 'mmc-count' + ( n > max ? ' is-over' : n > max - 10 ? ' is-near' : '' );
	}

	function viewSingle() {
		var s = state, r = s.result;
		var html = '<section class="mmc-card">' +
			'<label class="mmc-label mmc-label--tight" for="mmc-url">Page URL</label>' +
			'<div class="mmc-field-help">Use the full address of a published page, post or product.</div>' +
			'<div class="mmc-row">' +
				'<input id="mmc-url" class="mmc-input mmc-input--url" type="url" data-model="url" value="' + esc( s.url ) + '" placeholder="' + esc( D.homeUrl ) + 'services/seo-audit/" autocomplete="off">' +
				'<button type="button" class="mmc-btn" data-act="generate"' + ( s.generating ? ' disabled' : '' ) + '>' + ( s.generating ? 'Writing…' : 'Generate meta tags' ) + '</button>' +
			'</div>' +
			'<div id="mmc-url-error" class="mmc-error" style="margin-top:8px" role="alert"' + ( s.urlError ? '' : ' hidden' ) + '>' + esc( s.urlError ) + '</div>' +
		'</section>';

		if ( r ) {
			var seo = seoLabel();
			html += '<section class="mmc-grid mmc-grid--300"' + ( hadResult ? '' : ' style="animation:mmcFade .25s ease"' ) + '>' +
				'<div class="mmc-card mmc-review">' +
					'<div><h2 class="mmc-h2 mmc-h2--card">Review and edit</h2><div class="mmc-muted mmc-small">Nothing is saved until you press Save.</div></div>' +
					'<div>' +
						'<div class="mmc-field-head"><label class="mmc-label" for="mmc-t">SEO title</label><span id="mmc-t-count" class="' + countClass( r.title.length, 60 ) + '">' + r.title.length + ' / 60</span></div>' +
						'<input id="mmc-t" class="mmc-input" type="text" data-model="title" value="' + esc( r.title ) + '">' +
					'</div>' +
					'<div>' +
						'<div class="mmc-field-head"><label class="mmc-label" for="mmc-d">Meta description</label><span id="mmc-d-count" class="' + countClass( r.desc.length, 160 ) + '">' + r.desc.length + ' / 160</span></div>' +
						'<textarea id="mmc-d" class="mmc-input" rows="4" data-model="desc">' + esc( r.desc ) + '</textarea>' +
					'</div>' +
					'<div>' +
						'<label class="mmc-label mmc-label--5" for="mmc-k">Focus keyword <span class="mmc-label-note">· 1–3 words works best</span></label>' +
						'<input id="mmc-k" class="mmc-input" type="text" data-model="key" value="' + esc( r.key ) + '">' +
					'</div>' +
					'<div class="mmc-row">' +
						'<button type="button" class="mmc-btn" data-act="save-single"' + ( s.singleSaving ? ' disabled' : '' ) + '>' + ( s.singleSaving ? 'Saving…' : 'Save to page' ) + '</button>' +
						'<button type="button" class="mmc-btn mmc-btn--ghost" data-act="generate"' + ( s.generating ? ' disabled' : '' ) + '>' + ( s.generating ? 'Writing…' : 'Try again' ) + '</button>' +
						'<span id="mmc-single-note" class="' + ( s.singleNoteOk ? 'mmc-ok' : 'mmc-error' ) + '" role="status">' + esc( s.singleNote ) + '</span>' +
					'</div>' +
				'</div>' +
				'<div class="mmc-card">' +
					'<div class="mmc-eyebrow mmc-eyebrow--muted mmc-eyebrow--serp">How it may look in search</div>' +
					'<div class="mmc-serp-url">' + esc( s.resultUrl ) + '</div>' +
					'<div id="mmc-serp-title" class="mmc-serp-title">' + esc( r.title ) + '</div>' +
					'<div id="mmc-serp-desc" class="mmc-serp-desc">' + esc( r.desc ) + '</div>' +
					'<div class="mmc-serp-note">Search engines cut off titles after about 60 characters and descriptions after about 160.' +
						( seo ? '' : ' No SEO plugin is active, so these tags will not show on the page until you install Yoast SEO or Rank Math.' ) + '</div>' +
				'</div>' +
			'</section>';
		}
		hadResult = !! r;
		return html;
	}

	var BADGE = { 'Ready': '', 'Writing…': ' mmc-badge--busy', 'Updated': ' mmc-badge--ok', 'Not found': ' mmc-badge--bad', 'Failed': ' mmc-badge--bad' };

	function rowNeedsAi( row ) {
		return ! row.title || ! row.desc || ! row.key;
	}

	function rowSource( row ) {
		if ( ! rowNeedsAi( row ) ) { return 'Your CSV'; }
		return row.title || row.desc || row.key ? 'Your CSV + AI' : 'AI will write';
	}

	function viewBulk() {
		var s = state;
		var stageN = { upload: 0, review: 1, running: 2, done: 3 }[ s.bulkStage ];
		var html = '<div class="mmc-steps">' + [ 'Upload CSV', 'Review', 'Update pages' ].map( function ( label, i ) {
			var cur = Math.min( stageN, 2 ) === i && stageN < 3, past = stageN > i;
			return '<div class="mmc-stepper' + ( cur ? ' is-current' : past ? ' is-past' : '' ) + '">' +
				'<span class="mmc-stepper-mark">' + ( past ? '✓' : i + 1 ) + '</span><span>' + label + '</span></div>';
		} ).join( '' ) + '</div>';

		if ( s.bulkStage === 'upload' ) {
			html += '<section class="mmc-split">' +
				'<div class="mmc-card mmc-card--stack mmc-split-main">' +
					'<label class="mmc-drop" id="mmc-drop">' +
						'<input type="file" accept=".csv,text/csv" data-file="csv">' +
						'<span class="mmc-drop-title">Choose a CSV file</span>' +
						'<span class="mmc-muted mmc-small">One page per row. Start with 50–100 pages.</span>' +
					'</label>' +
					( s.bulkError ? '<div class="mmc-error" role="alert">' + esc( s.bulkError ) + '</div>' : '' ) +
					'<div class="mmc-row">' +
						'<button type="button" class="mmc-btn mmc-btn--ghost mmc-btn--sm" data-act="bulk-sample">Try with sample data</button>' +
						'<a class="mmc-dl" href="data:text/csv;charset=utf-8,' + encodeURIComponent( sampleCsv() ) + '" download="mass-meta-sample.csv">Download sample CSV</a>' +
					'</div>' +
				'</div>' +
				'<div class="mmc-card mmc-split-side">' +
					'<h2 class="mmc-h2 mmc-h2--side">What goes in the file</h2>' +
					'<div class="mmc-cols">' +
						'<div><span>Page URL</span><span class="mmc-req">Required</span></div>' +
						'<div><span>Meta Title</span><span class="mmc-opt">Optional</span></div>' +
						'<div><span>Meta Description</span><span class="mmc-opt">Optional</span></div>' +
						'<div><span>Focus Keyword</span><span class="mmc-opt">Optional</span></div>' +
						'<div><span>Feature Image URL</span><span class="mmc-opt">Optional</span></div>' +
					'</div>' +
					'<p class="mmc-cols-note">Leave optional columns empty and the AI writes them for you.</p>' +
				'</div>' +
			'</section>';
			return html;
		}

		var total = s.rows.length;
		var okCount = s.rows.filter( function ( x ) { return x.status === 'Updated'; } ).length;
		var skipped = s.rows.filter( function ( x ) { return x.status === 'Not found' || x.status === 'Failed'; } ).length;
		var heading = { review: 'Check your pages', running: 'Updating pages…', done: 'Finished' }[ s.bulkStage ];
		var count = s.bulkStage === 'review' ? total + ( total === 1 ? ' page found' : ' pages found' ) : s.bulkIdx + ' of ' + total;

		html += '<section class="mmc-card mmc-card--stack">' +
			'<div class="mmc-bulk-head"><h2 class="mmc-h2 mmc-h2--card">' + heading + '</h2><span class="mmc-bulk-count">' + count + '</span></div>' +
			( s.bulkStage === 'running' || s.bulkStage === 'done'
				? '<div class="mmc-bar mmc-bar--bulk"><span style="width:' + ( total ? s.bulkIdx / total * 100 : 0 ) + '%"></span></div>' : '' ) +
			( s.bulkStage === 'review'
				? '<div class="mmc-warn"><strong>This replaces the existing meta tags on these pages and cannot be undone.</strong> Back up your database first if the pages matter.</div>' : '' ) +
			'<div class="mmc-table-wrap"><div class="mmc-table">' +
				'<div class="mmc-tr mmc-tr--head"><span>Page</span><span>Tags come from</span><span>Status</span></div>' +
				s.rows.map( function ( row ) {
					return '<div class="mmc-tr">' +
						'<span class="mmc-td-url">' + esc( row.url ) + '</span>' +
						'<span class="mmc-td-src">' + rowSource( row ) + '</span>' +
						'<span class="mmc-td-status">' +
							'<span class="mmc-badge' + ( BADGE[ row.status ] || '' ) + '">' + row.status + '</span>' +
							( row.note ? '<span class="mmc-td-note' + ( row.status === 'Updated' ? ' is-soft' : '' ) + '">' + esc( row.note ) + '</span>' : '' ) +
						'</span>' +
					'</div>';
				} ).join( '' ) +
			'</div></div>' +
			'<div class="mmc-row">';

		if ( s.bulkStage === 'review' ) {
			html += '<button type="button" class="mmc-btn" data-act="bulk-run">Update ' + total + ( total === 1 ? ' page' : ' pages' ) + '</button>' +
				'<button type="button" class="mmc-btn mmc-btn--ghost" data-act="bulk-reset">Choose a different file</button>' +
				( s.bulkError ? '<span class="mmc-error" role="alert">' + esc( s.bulkError ) + '</span>' : '' );
		} else if ( s.bulkStage === 'running' ) {
			html += '<span class="mmc-muted">Keep this tab open until it finishes.</span>';
		} else {
			html += '<span class="mmc-ok">' + okCount + ' updated' + ( skipped ? ', ' + skipped + ' skipped' : '' ) + '</span>' +
				'<button type="button" class="mmc-btn mmc-btn--ghost" data-act="bulk-reset">Upload another file</button>';
		}
		return html + '</div></section>';
	}

	function viewApi() {
		var s = state, f = s.form, pv = provider( f.provider );
		var html = '<section class="mmc-card mmc-api-form mmc-split-main">' +
			'<div>' +
				'<div class="mmc-api-step">1. Choose a provider</div>' +
				'<div class="mmc-providers">' + D.providerOrder.map( function ( id ) {
					var d = provider( id );
					return '<button type="button" class="mmc-provider' + ( f.provider === id ? ' is-active' : '' ) + '" data-act="pick-provider" data-arg="' + id + '" aria-pressed="' + ( f.provider === id ) + '">' +
						'<span class="mmc-provider-name">' + esc( d.name ) + '</span>' +
						'<span class="mmc-provider-note">' + esc( d.note ) + '</span>' +
						'<span class="mmc-badge ' + ( d.free ? 'mmc-badge--free' : 'mmc-badge--paid' ) + '">' + esc( d.tag ) + '</span>' +
					'</button>';
				} ).join( '' ) + '</div>' +
			'</div>' +
			'<div>' +
				'<label class="mmc-label" for="mmc-key">2. Paste your API key</label>' +
				'<div class="mmc-key-row">' +
					'<input id="mmc-key" class="mmc-input mmc-input--lg mmc-input--mono" type="' + ( f.showKey ? 'text' : 'password' ) + '" data-model="apiKey" value="' + esc( f.apiKey ) + '" placeholder="' + esc( pv.ph ) + '" autocomplete="off" spellcheck="false">' +
					'<button type="button" class="mmc-key-toggle" data-act="toggle-key">' + ( f.showKey ? 'Hide' : 'Show' ) + '</button>' +
				'</div>' +
				'<div class="mmc-hint">Stored only in your WordPress database. Never sent to our servers.</div>' +
			'</div>' +
			'<div>';

		if ( f.provider === 'custom' ) {
			html += '<label class="mmc-label" for="mmc-base">API base URL</label>' +
				'<input id="mmc-base" class="mmc-input mmc-input--lg mmc-input--mono mmc-input--base" type="url" data-model="customUrl" value="' + esc( f.customUrl ) + '" placeholder="https://api.example.com/v1" autocomplete="off" spellcheck="false">' +
				'<div class="mmc-hint mmc-hint--base">Any OpenAI-compatible endpoint works — Mistral, Together, DeepSeek, a local server and more.</div>';
		}

		html += '<label class="mmc-label" for="' + ( f.provider === 'custom' ? 'mmc-model-id' : 'mmc-model' ) + '">3. Pick a model</label>';
		if ( f.provider !== 'custom' ) {
			html += '<select id="mmc-model" class="mmc-input mmc-input--lg" data-select="model">' + modelList( f.provider ).map( function ( m ) {
				return '<option value="' + esc( m.id ) + '"' + ( m.id === f.model ? ' selected' : '' ) + '>' + esc( m.label ) + '</option>';
			} ).join( '' ) + '</select>';
		}
		if ( f.model === 'other' ) {
			html += '<input id="mmc-model-id" class="mmc-input mmc-input--lg mmc-input--mono mmc-input--model" type="text" aria-label="Model ID" data-model="customModel" value="' + esc( f.customModel ) + '" placeholder="' +
				( f.provider === 'openrouter' ? 'e.g. google/gemma-3-27b-it:free' : 'e.g. mistral-small-latest' ) + '" autocomplete="off" spellcheck="false">' +
				'<div class="mmc-hint">Type the model ID exactly as the provider lists it.</div>';
		}

		html += '</div>' +
			'<div class="mmc-row mmc-row--12 mmc-test-row">' +
				'<button type="button" class="mmc-btn" data-act="test"' + ( s.testing ? ' disabled' : '' ) + '>' + ( s.testing ? 'Testing…' : 'Test and save' ) + '</button>' +
				'<span id="mmc-test-msg" class="mmc-test-msg' + ( s.testOk ? ' is-ok' : '' ) + '" role="status">' + esc( s.testMsg ) + '</span>' +
			'</div>' +
		'</section>' +
		'<section class="mmc-card mmc-split-side">' +
			'<h2 class="mmc-h2 mmc-h2--side mmc-how-title">' + esc( pv.how ) + '</h2>' +
			pv.steps.map( function ( text, i ) {
				return '<div class="mmc-how-step"><span class="mmc-how-n">' + ( i + 1 ) + '</span><span>' + esc( text ) + '</span></div>';
			} ).join( '' ) +
			( pv.link ? '<a class="mmc-how-link" href="' + esc( pv.link ) + '" target="_blank" rel="noopener">' + esc( pv.linkLabel ) + ' ↗</a>' : '' ) +
		'</section>';
		return html;
	}

	function viewContext() {
		var s = state;
		return '<section class="mmc-card mmc-card--ctx">' +
			'<label class="mmc-label" for="mmc-ctx">What is your site about?</label>' +
			'<textarea id="mmc-ctx" class="mmc-input mmc-input--ctx" rows="6" data-model="context" placeholder="Who you are, what you sell, where, and the keywords you care about.">' + esc( s.context ) + '</textarea>' +
			'<div class="mmc-example"><strong>Example:</strong> ' + EXAMPLE_CONTEXT +
				'<button type="button" class="mmc-link-btn" data-act="use-example">Use this</button></div>' +
			'<div class="mmc-row mmc-row--12">' +
				'<button type="button" class="mmc-btn" data-act="save-context"' + ( s.contextSaving ? ' disabled' : '' ) + '>' + ( s.contextSaving ? 'Saving…' : 'Save' ) + '</button>' +
				'<span id="mmc-ctx-note" class="' + ( s.contextNoteOk ? 'mmc-ok' : 'mmc-error' ) + '" role="status">' + esc( s.contextNote ) + '</span>' +
				'<span class="mmc-muted mmc-small">Optional, but it makes every tag sound more like your brand.</span>' +
			'</div>' +
		'</section>';
	}

	function faqList( title, items, extra ) {
		return '<section class="mmc-card mmc-card--faq"><h2 class="mmc-h2">' + title + '</h2>' +
			items.map( function ( q ) {
				return '<details class="mmc-faq"><summary>' + esc( q.q ) + '</summary><p>' + esc( q.a ) + '</p></details>';
			} ).join( '' ) + ( extra || '' ) + '</section>';
	}

	function viewHelp() {
		return faqList( 'Something not working?', TROUBLES ) +
			faqList( 'Common questions', FAQS,
				'<div class="mmc-help-links">' +
					'<a href="' + esc( D.links.docs ) + '" target="_blank" rel="noopener">Full documentation ↗</a>' +
					'<a href="' + esc( D.links.issues ) + '" target="_blank" rel="noopener">Report an issue ↗</a>' +
				'</div>' );
	}

	function viewTour() {
		var s = state;
		if ( s.tourStep == null || ! s.tourPos ) {
			return '';
		}
		var step = TOUR[ s.tourStep ], p = s.tourPos, n = s.tourStep + 1;
		return '<div class="mmc-tour-spot" style="top:' + p.top + 'px;left:' + p.left + 'px;width:' + p.w + 'px;height:' + p.h + 'px"></div>' +
			'<div class="mmc-tour-card" role="dialog" aria-label="Guided tour" style="top:' + p.cTop + 'px;left:' + p.cLeft + 'px">' +
				'<div class="mmc-tour-top"><span class="mmc-tour-count">Step ' + n + ' of ' + TOUR.length + '</span>' +
					'<button type="button" class="mmc-tour-skip" data-act="tour-end">Skip tour</button></div>' +
				'<div class="mmc-tour-title">' + step.title + '</div>' +
				'<div class="mmc-tour-text">' + step.text + '</div>' +
				'<div class="mmc-tour-bar"><span style="width:' + ( n / TOUR.length * 100 ) + '%"></span></div>' +
				'<div class="mmc-tour-actions">' +
					( s.tourStep > 0 ? '<button type="button" class="mmc-btn mmc-btn--ghost" data-act="tour-back">Back</button>' : '' ) +
					'<button type="button" class="mmc-btn" id="mmc-tour-next" data-act="tour-next">' + ( n === TOUR.length ? 'Finish' : 'Next' ) + '</button>' +
				'</div>' +
			'</div>';
	}

	var VIEWS = { dashboard: viewDashboard, single: viewSingle, bulk: viewBulk, api: viewApi, context: viewContext, help: viewHelp };
	var LABELS = { dashboard: 'Dashboard', single: 'Single page', bulk: 'Bulk upload', api: 'API Setup', context: 'Brand context', help: 'Help' };

	/**
	 * Redraw everything. Focus and caret position survive the redraw, and the
	 * fade-in only plays when the screen actually changed.
	 */
	function render() {
		var active = document.activeElement;
		var focusId = active && root.contains( active ) ? active.id : '';
		var selStart = null, selEnd = null;
		if ( focusId ) {
			try { selStart = active.selectionStart; selEnd = active.selectionEnd; } catch ( e ) {}
		}

		var changed = lastScreen !== state.screen;
		if ( changed ) {
			hadResult = false;
		}
		var screenHtml = VIEWS[ state.screen ]();

		root.innerHTML = viewSidebar() +
			'<main class="mmc-main"><div class="mmc-inner">' + viewHeader() +
				'<div class="mmc-screen mmc-screen--' + state.screen + '" data-screen-label="' + LABELS[ state.screen ] + '"' + ( changed ? '' : ' style="animation:none"' ) + '>' +
					screenHtml +
				'</div>' +
			'</div></main>' + viewTour();

		lastScreen = state.screen;

		if ( focusId ) {
			var again = $( focusId );
			if ( again ) {
				again.focus( { preventScroll: true } );
				if ( selStart != null && again.setSelectionRange ) {
					try { again.setSelectionRange( selStart, selEnd ); } catch ( e ) {}
				}
			}
		}
	}

	/* ------------------------------------------------------------------ */
	/* Navigation                                                          */
	/* ------------------------------------------------------------------ */

	function go( screen, fromHistory ) {
		if ( SCREENS.indexOf( screen ) < 0 ) {
			screen = 'dashboard';
		}
		state.screen = screen;
		state.contextNote = '';
		if ( ! fromHistory && window.history && history.pushState ) {
			var url = D.pageUrl + ( screen === 'dashboard' ? '' : '&tab=' + screen );
			try { history.pushState( { mmc: screen }, '', url ); } catch ( e ) {}
		}
		render();
	}

	window.addEventListener( 'popstate', function () {
		var m = /[?&]tab=([a-z]+)/.exec( location.search );
		if ( state.tourStep != null ) {
			state.tourStep = null;
			state.tourPos = null;
		}
		go( m ? m[ 1 ] : 'dashboard', true );
	} );

	/* ------------------------------------------------------------------ */
	/* API setup                                                           */
	/* ------------------------------------------------------------------ */

	function pickProvider( id ) {
		var f = state.form;
		if ( f.provider === id ) {
			return;
		}
		var s = state.saved;
		f.provider = id;
		if ( id === s.provider ) {
			var restored = formFromSaved();
			f.model = restored.model;
			f.customModel = restored.customModel;
			f.apiKey = restored.apiKey;
		} else {
			f.model = provider( id ).models[ 0 ].id;
			f.customModel = '';
			// A key belongs to one provider, so do not carry it over to another.
			f.apiKey = '';
		}
		syncTestMsg();
		render();
	}

	function syncTestMsg() {
		if ( formMatchesSaved() ) {
			state.testOk = true;
			state.testMsg = connectedMsg();
		} else {
			state.testOk = false;
			state.testMsg = '';
		}
	}

	function testConnection() {
		var f = state.form;
		var fail = function ( msg ) {
			state.testOk = false;
			state.testMsg = msg;
			render();
		};
		if ( ! f.apiKey.trim() ) { return fail( 'Paste your API key first.' ); }
		if ( f.provider === 'custom' && ! f.customUrl.trim() ) { return fail( 'Enter the API base URL first.' ); }
		if ( ! effectiveModel() ) { return fail( 'Type a model ID first.' ); }

		state.testing = true;
		state.testMsg = '';
		render();

		post( 'test_connection', { provider: f.provider, key: f.apiKey.trim(), model: effectiveModel(), base_url: f.customUrl.trim() } ).then( function ( res ) {
			state.testing = false;
			if ( res.ok && res.data.settings ) {
				state.saved = res.data.settings;
				state.testOk = true;
				state.testMsg = connectedMsg();
			} else {
				state.testOk = false;
				state.testMsg = res.data.message;
			}
			render();
		} );
	}

	/* ------------------------------------------------------------------ */
	/* Brand context                                                       */
	/* ------------------------------------------------------------------ */

	function saveContext() {
		state.contextSaving = true;
		state.contextNote = '';
		render();
		post( 'save_context', { context: state.context } ).then( function ( res ) {
			state.contextSaving = false;
			if ( res.ok ) {
				state.savedContext = res.data.context || '';
				state.contextNoteOk = true;
				state.contextNote = 'Saved';
			} else {
				state.contextNoteOk = false;
				state.contextNote = res.data.message;
			}
			render();
		} );
	}

	/* ------------------------------------------------------------------ */
	/* Single page                                                         */
	/* ------------------------------------------------------------------ */

	function generate() {
		var url = state.url.trim();
		if ( ! url ) {
			state.urlError = 'Enter a page URL first.';
			return render();
		}
		state.generating = true;
		state.urlError = '';
		state.singleNote = '';
		render();

		post( 'generate_meta', { page_url: url } ).then( function ( res ) {
			state.generating = false;
			if ( res.ok ) {
				state.result = { title: res.data.title || '', desc: res.data.desc || '', key: res.data.key || '' };
				state.resultUrl = url;
			} else {
				state.urlError = res.data.code === 'not_found' ? res.data.message + '. Check the address, and that the page is published.' : res.data.message;
			}
			render();
		} );
	}

	function saveSingle() {
		var r = state.result;
		if ( ! r ) {
			return;
		}
		state.singleSaving = true;
		state.singleNote = '';
		render();

		post( 'save_meta', { page_url: state.resultUrl, title: r.title, desc: r.desc, key: r.key } ).then( function ( res ) {
			state.singleSaving = false;
			if ( res.ok ) {
				takeActivity( res.data );
				state.singleNoteOk = true;
				state.singleNote = seoLabel() ? 'Saved to ' + seoLabel() : 'Saved';
			} else {
				state.singleNoteOk = false;
				state.singleNote = res.data.message;
			}
			render();
		} );
	}

	function takeActivity( data ) {
		if ( data && Array.isArray( data.activity ) ) {
			state.activity = data.activity;
			if ( data.now ) {
				state.serverNow = data.now;
				loadedAt = Date.now();
			}
		}
	}

	/* ------------------------------------------------------------------ */
	/* Bulk upload                                                         */
	/* ------------------------------------------------------------------ */

	/** Small CSV reader: handles quoted cells, doubled quotes, commas and line breaks inside quotes. */
	function parseCsvText( text ) {
		var rows = [], row = [], cell = '', quoted = false;
		text = String( text ).replace( /^﻿/, '' );
		for ( var i = 0; i < text.length; i++ ) {
			var c = text[ i ];
			if ( quoted ) {
				if ( c === '"' ) {
					if ( text[ i + 1 ] === '"' ) { cell += '"'; i++; } else { quoted = false; }
				} else {
					cell += c;
				}
			} else if ( c === '"' && cell === '' ) {
				quoted = true;
			} else if ( c === ',' ) {
				row.push( cell ); cell = '';
			} else if ( c === '\n' || c === '\r' ) {
				if ( c === '\r' && text[ i + 1 ] === '\n' ) { i++; }
				row.push( cell ); cell = '';
				rows.push( row ); row = [];
			} else {
				cell += c;
			}
		}
		row.push( cell );
		rows.push( row );
		return rows.map( function ( r ) { return r.map( function ( x ) { return x.trim(); } ); } )
			.filter( function ( r ) { return r.some( function ( x ) { return x !== ''; } ); } );
	}

	function csvCell( value ) {
		return /[",\n\r]/.test( value ) ? '"' + value.replace( /"/g, '""' ) + '"' : value;
	}

	function sampleCsv() {
		var urls = D.samplePages && D.samplePages.length ? D.samplePages : [ D.homeUrl ];
		return CSV_HEADER + '\n' + urls.map( function ( u ) { return csvCell( u ) + ',,,,'; } ).join( '\n' );
	}

	function loadCsv( text ) {
		var lines = parseCsvText( text );
		var col = { url: 0, title: 1, desc: 2, key: 3, img: 4 };

		if ( lines.length && ! /^https?:\/\//i.test( lines[ 0 ][ 0 ] || '' ) ) {
			// Header row: follow the column names so a reordered file still works.
			var head = lines.shift().map( function ( h ) { return h.toLowerCase(); } );
			var find = function ( test ) {
				for ( var i = 0; i < head.length; i++ ) { if ( test( head[ i ] ) ) { return i; } }
				return -1;
			};
			var named = {
				img: find( function ( h ) { return /image|img|thumbnail/.test( h ); } ),
				url: find( function ( h ) { return /url|link|address/.test( h ) && ! /image|img|thumbnail/.test( h ); } ),
				title: find( function ( h ) { return /title/.test( h ); } ),
				desc: find( function ( h ) { return /desc/.test( h ); } ),
				key: find( function ( h ) { return /keyword/.test( h ); } )
			};
			if ( named.url >= 0 ) {
				col = named;
			}
		}

		var pick = function ( line, i ) { return i >= 0 && line[ i ] ? line[ i ] : ''; };
		var rows = lines.map( function ( line ) {
			return { url: pick( line, col.url ), title: pick( line, col.title ), desc: pick( line, col.desc ), key: pick( line, col.key ), img: pick( line, col.img ), status: 'Ready', note: '' };
		} ).filter( function ( r ) { return r.url; } );

		state.bulkIdx = 0;
		if ( rows.length ) {
			state.rows = rows;
			state.bulkStage = 'review';
			state.bulkError = '';
		} else {
			state.rows = [];
			state.bulkStage = 'upload';
			state.bulkError = 'No page URLs found in that file. Put one full URL per row in the first column.';
		}
		render();
	}

	function readFile( file ) {
		if ( ! file ) {
			return;
		}
		var reader = new FileReader();
		reader.onload = function ( ev ) { loadCsv( ev.target.result ); };
		reader.onerror = function () {
			state.bulkError = 'That file could not be read. Try saving it as CSV again.';
			render();
		};
		reader.readAsText( file );
	}

	function resetBulk() {
		state.bulkStage = 'upload';
		state.rows = [];
		state.bulkIdx = 0;
		state.bulkError = '';
		render();
	}

	function runBulk() {
		var needAi = state.rows.filter( rowNeedsAi ).length;
		if ( needAi && ! state.saved.connected ) {
			state.bulkError = 'Connect an AI provider first — ' + needAi + ( needAi === 1 ? ' page needs' : ' pages need' ) + ' the AI to write tags.';
			return render();
		}
		state.bulkError = '';
		state.bulkStage = 'running';
		state.bulkIdx = 0;
		render();
		bulkStep();
	}

	function finishRow( i, status, note ) {
		state.rows[ i ].status = status;
		state.rows[ i ].note = note || '';
		state.bulkIdx = i + 1;
		render();
		bulkStep();
	}

	function generateWithRetry( url ) {
		return post( 'generate_meta', { page_url: url } ).then( function ( res ) {
			if ( ! res.ok && res.data.code === 'rate_limited' ) {
				// Free tiers allow only a few requests a minute; one patient retry gets most rows through.
				return wait( 15000 ).then( function () { return post( 'generate_meta', { page_url: url } ); } );
			}
			return res;
		} );
	}

	function bulkStep() {
		var i = state.bulkIdx;
		if ( state.bulkStage !== 'running' ) {
			return;
		}
		if ( i >= state.rows.length ) {
			state.bulkStage = 'done';
			return render();
		}

		var row = state.rows[ i ];
		row.status = 'Writing…';
		render();

		var failed = function ( res ) {
			finishRow( i, res.data.code === 'not_found' ? 'Not found' : 'Failed', res.data.message );
		};

		var ready = rowNeedsAi( row )
			? generateWithRetry( row.url ).then( function ( res ) {
				if ( ! res.ok ) { failed( res ); return null; }
				// Anything the CSV already supplies wins over what the AI wrote.
				return { title: row.title || res.data.title || '', desc: row.desc || res.data.desc || '', key: row.key || res.data.key || '' };
			} )
			: Promise.resolve( { title: row.title, desc: row.desc, key: row.key } );

		ready.then( function ( meta ) {
			if ( ! meta ) {
				return;
			}
			post( 'save_meta', { page_url: row.url, title: meta.title, desc: meta.desc, key: meta.key, img_url: row.img } ).then( function ( res ) {
				if ( ! res.ok ) { return failed( res ); }
				takeActivity( res.data );
				finishRow( i, 'Updated', res.data.image === 'failed' ? 'Tags saved, but the image could not be saved' : '' );
			} );
		} );
	}

	window.addEventListener( 'beforeunload', function ( e ) {
		if ( state.bulkStage === 'running' ) {
			e.preventDefault();
			e.returnValue = '';
		}
	} );

	/* ------------------------------------------------------------------ */
	/* Guided tour                                                         */
	/* ------------------------------------------------------------------ */

	function tourGo( i ) {
		if ( i < 0 ) {
			return;
		}
		if ( i >= TOUR.length ) {
			return tourEnd();
		}
		state.tourStep = i;
		if ( TOUR[ i ].screen ) {
			state.screen = TOUR[ i ].screen;
		}
		render();
		requestAnimationFrame( function () {
			tourMeasure();
			var next = $( 'mmc-tour-next' );
			if ( next ) {
				next.focus( { preventScroll: true } );
			}
		} );
	}

	function tourEnd() {
		try { localStorage.setItem( TOUR_KEY, '1' ); } catch ( e ) {}
		state.tourStep = null;
		state.tourPos = null;
		go( 'dashboard' );
	}

	function tourMeasure( noScroll ) {
		var step = TOUR[ state.tourStep ];
		if ( ! step ) {
			return;
		}
		var el = root.querySelector( '[data-tour="' + step.t + '"]' );
		var W = window.innerWidth, H = window.innerHeight, cw = Math.min( 320, W - 24 );
		if ( ! el ) {
			state.tourPos = { top: -20, left: -20, w: 0, h: 0, cTop: H / 2 - 100, cLeft: ( W - cw ) / 2 };
			return render();
		}
		var r = el.getBoundingClientRect();
		if ( ! noScroll && ( r.top < 0 || r.bottom > H ) ) {
			window.scrollTo( 0, window.scrollY + r.top - 120 );
			r = el.getBoundingClientRect();
		}
		var side = r.right + 16 + cw <= W;
		var cTop = side ? r.top - 6 : r.bottom + 14, cLeft = side ? r.right + 16 : r.left;
		state.tourPos = {
			top: r.top - 5, left: r.left - 5, w: r.width + 10, h: r.height + 10,
			cTop: Math.max( 12, Math.min( cTop, H - 240 ) ), cLeft: Math.max( 12, Math.min( cLeft, W - cw - 12 ) )
		};
		render();
	}

	window.addEventListener( 'resize', function () {
		if ( state.tourStep != null ) { tourMeasure(); }
	} );
	window.addEventListener( 'scroll', function () {
		if ( state.tourStep != null ) { tourMeasure( true ); }
	}, { passive: true } );
	document.addEventListener( 'keydown', function ( e ) {
		if ( e.key === 'Escape' && state.tourStep != null ) { tourEnd(); }
	} );

	/* ------------------------------------------------------------------ */
	/* Events                                                              */
	/* ------------------------------------------------------------------ */

	var ACTIONS = {
		'go': function ( arg ) { go( arg ); },
		'tour-start': function () { tourGo( 0 ); },
		'tour-next': function () { tourGo( state.tourStep + 1 ); },
		'tour-back': function () { tourGo( state.tourStep - 1 ); },
		'tour-end': tourEnd,
		'pick-provider': pickProvider,
		'toggle-key': function () { state.form.showKey = ! state.form.showKey; render(); },
		'test': testConnection,
		'use-example': function () { state.context = EXAMPLE_CONTEXT; state.contextNote = ''; render(); },
		'save-context': saveContext,
		'generate': generate,
		'save-single': saveSingle,
		'bulk-sample': function () { loadCsv( sampleCsv() ); },
		'bulk-run': runBulk,
		'bulk-reset': resetBulk
	};

	root.addEventListener( 'click', function ( e ) {
		var el = e.target.closest( '[data-act]' );
		if ( ! el || ! root.contains( el ) || el.disabled ) {
			return;
		}
		var fn = ACTIONS[ el.getAttribute( 'data-act' ) ];
		if ( fn ) {
			fn( el.getAttribute( 'data-arg' ) );
		}
	} );

	function setText( id, text ) {
		var el = $( id );
		if ( el ) { el.textContent = text; }
	}

	/** Typing never triggers a full redraw: only the bits that depend on the field are touched. */
	root.addEventListener( 'input', function ( e ) {
		var el = e.target, name = el.getAttribute && el.getAttribute( 'data-model' );
		if ( ! name ) {
			return;
		}
		var v = el.value;

		if ( name === 'url' ) {
			state.url = v;
			if ( state.urlError ) {
				state.urlError = '';
				var err = $( 'mmc-url-error' );
				if ( err ) { err.hidden = true; }
			}
		} else if ( name === 'title' || name === 'desc' || name === 'key' ) {
			if ( ! state.result ) { return; }
			state.result[ name ] = v;
			state.singleNote = '';
			setText( 'mmc-single-note', '' );
			if ( name === 'title' ) {
				setText( 'mmc-serp-title', v );
				var tc = $( 'mmc-t-count' );
				if ( tc ) { tc.textContent = v.length + ' / 60'; tc.className = countClass( v.length, 60 ); }
			} else if ( name === 'desc' ) {
				setText( 'mmc-serp-desc', v );
				var dc = $( 'mmc-d-count' );
				if ( dc ) { dc.textContent = v.length + ' / 160'; dc.className = countClass( v.length, 160 ); }
			}
		} else if ( name === 'apiKey' || name === 'customUrl' || name === 'customModel' ) {
			state.form[ name ] = v;
			syncTestMsg();
			var msg = $( 'mmc-test-msg' );
			if ( msg ) { msg.textContent = state.testMsg; msg.className = 'mmc-test-msg' + ( state.testOk ? ' is-ok' : '' ); }
		} else if ( name === 'context' ) {
			state.context = v;
			state.contextNote = '';
			setText( 'mmc-ctx-note', '' );
		}
	} );

	root.addEventListener( 'change', function ( e ) {
		var el = e.target;
		if ( el.getAttribute( 'data-select' ) === 'model' ) {
			state.form.model = el.value;
			syncTestMsg();
			render();
		} else if ( el.getAttribute( 'data-file' ) === 'csv' ) {
			readFile( el.files && el.files[ 0 ] );
		}
	} );

	root.addEventListener( 'keydown', function ( e ) {
		if ( e.key !== 'Enter' || e.isComposing ) {
			return;
		}
		if ( e.target.id === 'mmc-url' ) {
			e.preventDefault();
			if ( ! state.generating ) { generate(); }
		} else if ( e.target.id === 'mmc-key' || e.target.id === 'mmc-base' || e.target.id === 'mmc-model-id' ) {
			e.preventDefault();
			if ( ! state.testing ) { testConnection(); }
		}
	} );

	// Dropping a CSV on the upload box works the same as choosing it.
	[ 'dragover', 'dragleave', 'drop' ].forEach( function ( type ) {
		root.addEventListener( type, function ( e ) {
			var drop = e.target.closest && e.target.closest( '#mmc-drop' );
			if ( ! drop ) {
				return;
			}
			e.preventDefault();
			drop.classList.toggle( 'is-over', type === 'dragover' );
			if ( type === 'drop' && e.dataTransfer && e.dataTransfer.files.length ) {
				readFile( e.dataTransfer.files[ 0 ] );
			}
		} );
	} );

	/* ------------------------------------------------------------------ */
	/* Start                                                               */
	/* ------------------------------------------------------------------ */

	render();

	var seenTour = false;
	try { seenTour = !! localStorage.getItem( TOUR_KEY ); } catch ( e ) {}
	if ( ! seenTour ) {
		setTimeout( function () {
			if ( state.tourStep == null && state.screen === 'dashboard' ) { tourGo( 0 ); }
		}, 500 );
	}
}() );
