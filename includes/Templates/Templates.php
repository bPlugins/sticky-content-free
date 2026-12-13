<?php

namespace SMB\Templates;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/Image.php';

/**
 * F24 Presets & Pattern Library ("Sticky Content Templates") — free plugin.
 *
 * The patterns ship with the plugin (templates-data.json + taxonomies-data.json + thumbnails/), so the
 * library never contacts an outside server. Pro patterns are listed (title, thumbnail, category) but their
 * block markup is NOT included in this plugin: their card shows "Get Access" and links to the pricing page.
 *
 * Editor side: src/template-library (header button → shared bpl-tools TemplateLibrary modal).
 */
class Templates {

	/** The favorites tab fetches up to 100 items in one request (bpl-tools useFavoriteTemplates). */
	const MAX_PER_PAGE = 100;

	const MAX_FAVORITES = 200;

	public function __construct() {
		add_action( 'wp_ajax_smb_templates_main', [ $this, 'templatesMain' ] );
		add_action( 'wp_ajax_smb_templates', [ $this, 'templates' ] );
		add_action( 'wp_ajax_smb_template_import', [ $this, 'templateImport' ] );
		add_action( 'wp_ajax_smb_template_counts', [ $this, 'templateCounts' ] );
		add_action( 'wp_ajax_smb_template_favorites', [ $this, 'templateFavorites' ] );
		add_action( 'enqueue_block_editor_assets', [ $this, 'enqueue' ] );
	}

	/** Header button + modal (build/template-library.*), only for users who can insert templates. */
	public function enqueue() {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return;
		}

		$assetFile = SMB_DIR_PATH . 'build/template-library.asset.php';

		if ( ! file_exists( $assetFile ) ) {
			return;
		}

		$asset = require $assetFile;

		wp_enqueue_script(
			'smb-template-library',
			SMB_DIR_URL . 'build/template-library.js',
			array_merge( $asset['dependencies'], [ 'wp-util' ] ),
			$asset['version'],
			false
		);

		wp_enqueue_style(
			'smb-template-library',
			SMB_DIR_URL . 'build/template-library.css',
			[],
			$asset['version']
		);

		wp_set_script_translations( 'smb-template-library', 'sticky-menu', SMB_DIR_PATH . 'languages' );

		wp_add_inline_script(
			'smb-template-library',
			'window.smbTemplateLibrary = ' . wp_json_encode( [
				'nonce'      => wp_create_nonce( 'smb_template' ),
				'pricingUrl' => admin_url( 'admin.php?page=sticky-content-dashboard#/pricing' ),
			] ) . ';',
			'before'
		);
	}

	private static function guard() {
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if ( ! wp_verify_nonce( $nonce, 'smb_template' ) ) {
			wp_send_json_error( 'Invalid Request' );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( 'Insufficient Permissions' );
		}
	}

	private static function type() {
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$type = sanitize_text_field( wp_unslash( $_POST['type'] ?? 'patterns' ) );

		return 'pages' === $type ? 'pages' : 'patterns';
	}

	private static function isPro( $item ) {
		return isset( $item->category ) && is_array( $item->category ) && in_array( 'pro', $item->category, true );
	}

	/** Bundled patterns; a thumbnail stored as a bare file name points at includes/Templates/thumbnails/. */
	private static function getLocalData() {
		static $data = null;

		if ( null === $data ) {
			$file = __DIR__ . '/templates-data.json';
			$data = file_exists( $file ) ? json_decode( file_get_contents( $file ) ) : false; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local plugin file.

			if ( $data && isset( $data->patterns ) && is_array( $data->patterns ) ) {
				foreach ( $data->patterns as $pattern ) {
					if ( ! empty( $pattern->thumbnail ) && ! preg_match( '#^https?://#', $pattern->thumbnail ) ) {
						$pattern->thumbnail = SMB_DIR_URL . 'includes/Templates/thumbnails/' . rawurlencode( $pattern->thumbnail );
					}

					// Pro patterns carry no markup in the free plugin (also enforced here, whatever the JSON holds).
					if ( self::isPro( $pattern ) ) {
						$pattern->original_content = '';
					}
				}

				self::resolveLocalPreviews( $data->patterns );
			}
		}

		return $data;
	}

	/**
	 * A preview_url stored as a page path (e.g. "sticky-content-demos/restaurant-reservation-header") opens that
	 * demo page when it exists on this site; otherwise it is emptied, so the card shows no Preview link.
	 * One query for all patterns. A full URL is left alone.
	 */
	private static function resolveLocalPreviews( $patterns ) {
		$paths = [];
		foreach ( $patterns as $pattern ) {
			if ( ! empty( $pattern->preview_url ) && ! preg_match( '#^https?://#', $pattern->preview_url ) ) {
				$paths[] = trim( $pattern->preview_url, '/' );
			}
		}

		if ( empty( $paths ) ) {
			return;
		}

		$found = [];
		foreach ( get_posts( [
			'post_type'      => 'page',
			'post_status'    => 'publish',
			'post_name__in'  => array_map( 'basename', $paths ),
			'posts_per_page' => count( $paths ),
		] ) as $page ) {
			$found[ get_page_uri( $page ) ] = get_permalink( $page );
		}

		foreach ( $patterns as $pattern ) {
			if ( ! empty( $pattern->preview_url ) && ! preg_match( '#^https?://#', $pattern->preview_url ) ) {
				$pattern->preview_url = $found[ trim( $pattern->preview_url, '/' ) ] ?? '';
			}
		}
	}

	private static function getLocalTaxonomies() {
		static $tax = null;

		if ( null === $tax ) {
			$file = __DIR__ . '/taxonomies-data.json';
			$tax  = file_exists( $file ) ? json_decode( file_get_contents( $file ) ) : false; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local plugin file.
		}

		return $tax;
	}

	public function templatesMain() {
		self::guard();

		$typeFilter = 'patterns' === self::type() ? 'patterns-category' : 'pages-category';

		$localTax = self::getLocalTaxonomies();
		if ( $localTax && isset( $localTax->{$typeFilter} ) ) {
			wp_send_json_success( $localTax );
		}

		wp_send_json_error( 'Failed to load template categories' );
	}

	public function templates() {
		self::guard();

		$type       = self::type();
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$category   = sanitize_text_field( wp_unslash( $_POST['category'] ?? 'all' ) );
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$pageNumber = max( 1, absint( wp_unslash( $_POST['pageNumber'] ?? 1 ) ) );
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$perPage    = min( self::MAX_PER_PAGE, max( 1, absint( wp_unslash( $_POST['perPage'] ?? 9 ) ) ) );
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		$search     = sanitize_text_field( wp_unslash( $_POST['search'] ?? '' ) );
		$start      = $pageNumber - 1;

		$local = self::getLocalData();
		if ( $local && isset( $local->patterns ) ) {
			$items = array_values( array_filter( $local->patterns, function ( $item ) use ( $type ) {
				return ( $item->type ?? 'patterns' ) === $type;
			} ) );

			if ( 'all' !== $category && '' !== $category ) {
				$items = array_values( array_filter( $items, function ( $item ) use ( $category ) {
					return isset( $item->category ) && is_array( $item->category ) && in_array( $category, $item->category, true );
				} ) );
			}

			if ( '' !== $search ) {
				$terms = array_filter( array_map( 'trim', explode( ' ', strtolower( $search ) ) ) );
				$items = array_values( array_filter( $items, function ( $item ) use ( $terms ) {
					$cats     = isset( $item->category ) && is_array( $item->category ) ? implode( ' ', $item->category ) : '';
					$keys     = isset( $item->keywords ) && is_array( $item->keywords ) ? implode( ' ', $item->keywords ) : '';
					$haystack = strtolower( ( $item->title ?? '' ) . ' ' . $cats . ' ' . $keys );
					foreach ( $terms as $t ) {
						if ( false !== strpos( $haystack, $t ) ) {
							return true;
						}
					}
					return false;
				} ) );
			}

			wp_send_json_success( (object) [
				'count'    => count( $items ),
				'patterns' => array_slice( $items, $start * $perPage, $perPage ),
			] );
		}

		wp_send_json_error( 'Failed to load templates' );
	}

	public function templateImport() {
		self::guard();

		try {
			// phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- serialized block markup: kses strips HTML comments, which are the block delimiters, so sanitizing here would break every template. Gated by the nonce and capability checks above.
			$content = wp_unslash( $_POST['original_content'] ?? '' );

			$data = current_user_can( 'upload_files' ) ? Image::instance()->maybe_import_images( $content ) : $content;

			wp_send_json_success( $data );
		} catch ( \Throwable $th ) {
			wp_send_json_error( $th->getMessage() );
		}
	}

	public function templateCounts() {
		self::guard();

		$type  = self::type();
		$local = self::getLocalData();

		if ( $local && isset( $local->patterns ) ) {
			wp_send_json_success( self::computeCounts( array_filter( $local->patterns, function ( $item ) use ( $type ) {
				return ( $item->type ?? 'patterns' ) === $type;
			} ) ) );
		}

		wp_send_json_error( 'Failed to fetch templates' );
	}

	private static function computeCounts( $patterns ) {
		$counts = [
			'all'        => 0,
			'free'       => 0,
			'pro'        => 0,
			'categories' => [],
		];

		foreach ( $patterns as $template ) {
			$cats  = isset( $template->category ) && is_array( $template->category ) ? $template->category : [];
			$isPro = in_array( 'pro', $cats, true );

			$counts['all']++;
			$counts[ $isPro ? 'pro' : 'free' ]++;

			foreach ( $cats as $cat ) {
				if ( 'free' === $cat || 'pro' === $cat ) {
					continue;
				}

				if ( ! isset( $counts['categories'][ $cat ] ) ) {
					$counts['categories'][ $cat ] = [ 'total' => 0, 'free' => 0, 'pro' => 0 ];
				}

				$counts['categories'][ $cat ]['total']++;
				$counts['categories'][ $cat ][ $isPro ? 'pro' : 'free' ]++;
			}
		}

		return $counts;
	}

	public function templateFavorites() {
		self::guard();

		$optionKey = 'smbFavoritesTemplates';

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Verified in guard().
		if ( isset( $_POST['favorites'] ) ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Verified in guard(); a JSON string, and every decoded value is hard-cast through absint() below.
			$raw = json_decode( wp_unslash( $_POST['favorites'] ), true );

			$favorites = [
				'patterns' => array_slice( array_values( array_unique( array_map( 'absint', (array) ( $raw['patterns'] ?? [] ) ) ) ), 0, self::MAX_FAVORITES ),
				'pages'    => array_slice( array_values( array_unique( array_map( 'absint', (array) ( $raw['pages'] ?? [] ) ) ) ), 0, self::MAX_FAVORITES ),
			];

			update_option( $optionKey, $favorites, false );
		}

		wp_send_json_success( get_option( $optionKey, [ 'patterns' => [], 'pages' => [] ] ) );
	}
}

new Templates();
