<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Registers the block and its Sticky Anything script, and fills the page opened by the dashboard's
 * "Start Now" button.
 */
class StickyMenuBlock_Plugin {
	/** Nonce action of the "Start Now" link. */
	const START_NONCE = 'tsbCreatePage';

	function __construct() {
		add_action( 'init', [ $this, 'loadOldTranslation' ], 0 );
		add_action( 'enqueue_block_assets', [ $this, 'enqueueBlockAssets' ] );
		add_action( 'init', [ $this, 'onInit' ] );
		add_filter( 'default_title', [ $this, 'defaultTitle' ], 10, 2 );
		add_filter( 'default_content', [ $this, 'defaultContent' ], 10, 2 );
	}

	/**
	 * Up to version 2.0.4 the text domain was `sticky-menu`. A site's own translation made for it
	 * (sticky-menu-xx_XX.mo) stays in use until there is one for the current text domain.
	 */
	function loadOldTranslation() {
		$locale = determine_locale();

		foreach ( [ '/loco/plugins/', '/plugins/' ] as $dir ) {
			$new = WP_LANG_DIR . $dir . 'sticky-menu-block-' . $locale;
			$old = WP_LANG_DIR . $dir . 'sticky-menu-' . $locale . '.mo';

			if ( is_readable( $new . '.mo' ) || is_readable( $new . '.l10n.php' ) ) {
				return;
			}

			if ( is_readable( $old ) ) {
				load_textdomain( 'sticky-menu-block', $old, $locale );
				return;
			}
		}
	}

	function enqueueBlockAssets() {
		wp_register_script( 'smb-sticky-anything', SMB_DIR_URL . 'public/js/jq-sticky-anything.min.js', [ 'jquery' ], '2.0.1' );

		// The handle used up to version 2.0.4, for code that still depends on it.
		wp_register_script( 'stickyAnything', false, [ 'smb-sticky-anything' ], '2.0.1' );
	}

	function onInit() {
		register_block_type( __DIR__ . '/build' );
	}

	/** Address of the "Start Now" button: a new page that holds one Sticky Content block. */
	public static function startUrl() {
		return add_query_arg(
			[
				'post_type' => 'page',
				'smb_start' => 1,
				'nonce'     => wp_create_nonce( self::START_NONCE ),
			],
			admin_url( 'post-new.php' )
		);
	}

	/** Whether this request is the "Start Now" link, opened by someone who may create pages. */
	private function isStartRequest( $post ) {
		return isset( $post->post_type, $_GET['smb_start'], $_GET['nonce'] )
			&& 'page' === $post->post_type
			&& is_string( $_GET['nonce'] )
			&& wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['nonce'] ) ), self::START_NONCE )
			&& current_user_can( 'edit_pages' );
	}

	function defaultTitle( $title, $post ) {
		return $this->isStartRequest( $post ) ? 'Sticky Content Block' : $title;
	}

	function defaultContent( $content, $post ) {
		if ( ! $this->isStartRequest( $post ) ) {
			return $content;
		}

		return '<!-- wp:smb/sticky {"stickyEngine":"noJump","anchorOffset":{"enabled":true,"extra":0},"stickyOffset":{"desktop":"","tablet":"","mobile":"","adminBar":true}} -->
<!-- wp:paragraph {"align":"center","style":{"typography":{"fontSize":"20px"},"color":{"text":"#fff"}}} -->
<p class="has-text-align-center has-text-color" style="color:#fff;font-size:20px">Lorem ipsum dolor sit amet consectetur adipisicing elit. Repellat, enim. Magni quis et voluptas voluptatum facere saepe cum reiciendis assumenda eveniet rem.</p>
<!-- /wp:paragraph -->
<!-- /wp:smb/sticky -->';
	}
}

new StickyMenuBlock_Plugin();
