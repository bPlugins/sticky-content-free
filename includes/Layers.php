<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Server side of the layer system (src/Layers):
 * blocks inside a Sticky Content block can carry a `stmbLayer` attribute with animation, typography, hover/click, position and responsive settings.
 *
 * The settings are written into each block's saved HTML by the editor (classes, data-*, inline
 * custom properties), so PHP only has to (1) register the attribute and (2) load Google fonts.
 */
class StickyMenuBlock_Layers {
	/** Mirrors LAYER_INCAPABLE_BLOCKS in src/Layers/allowedLayerBlocks.js — keep in sync. */
	const INCAPABLE_BLOCKS = [ 'smb/sticky', 'vbb/video-bg', 'core/shortcode', 'core/html', 'core/freeform', 'core/missing' ];

	public static function init() {
		add_filter( 'register_block_type_args', [ __CLASS__, 'addAttribute' ], 10, 2 );
	}

	/** Same attribute the editor adds in src/Layers/layerAttributes.js, so REST and dynamic blocks accept it. */
	public static function addAttribute( $args, $name ) {
		if ( in_array( $name, self::INCAPABLE_BLOCKS, true ) ) {
			return $args;
		}

		if ( ! isset( $args['attributes'] ) || ! is_array( $args['attributes'] ) ) {
			$args['attributes'] = [];
		}

		if ( ! isset( $args['attributes']['stmbLayer'] ) ) {
			$args['attributes']['stmbLayer'] = [
				'type'    => 'object',
				'default' => [],
			];
		}

		return $args;
	}

	/**
	 * Enqueues the Google fonts chosen in the Typography panel of any block inside this Sticky Content block.
	 * Only while "Load Google Fonts" is on (class-smb-settings.php); the saved font-family applies either way.
	 */
	public static function enqueueFonts( $block ) {
		if ( ! StickyMenuBlock_Settings::googleFonts() || ! ( $block instanceof \WP_Block ) || empty( $block->parsed_block['innerBlocks'] ) ) {
			return;
		}

		$urls = [];
		self::collectFonts( $block->parsed_block['innerBlocks'], $urls );

		foreach ( array_unique( $urls ) as $url ) {
			// One handle per URL, so a weight the font lacks fails alone and never blocks the regular face.
			$handle = 'smbl-font-' . sanitize_title( preg_replace( '/^.*family=|&display=swap$/', '', $url ) );

			if ( ! wp_style_is( $handle, 'registered' ) ) {
				wp_register_style( $handle, $url, [], null );
			}

			wp_enqueue_style( $handle );
		}
	}

	/**
	 * Google Fonts URLs for one Typography value: the family (regular) plus the chosen weight / italic.
	 * Twin of fontUrls() in src/Layers/googleFonts.js — keep in sync. Nothing when "Load Google Font" is off.
	 */
	public static function fontUrls( $typo ) {
		$family = is_array( $typo ) ? ( $typo['fontFamily'] ?? '' ) : '';

		if ( ! is_string( $family ) || 'Default' === $family || ( isset( $typo['isUploadFont'] ) && false === $typo['isUploadFont'] ) || ! preg_match( '/^[A-Za-z][A-Za-z0-9 \-]{0,50}$/', $family ) ) {
			return [];
		}

		$name    = str_replace( ' ', '+', $family );
		$variant = $typo['fontVariant'] ?? ( $typo['fontWeight'] ?? 400 );
		$variant = is_scalar( $variant ) ? (string) $variant : '400';
		$weight  = min( 900, max( 100, (int) $variant ?: 400 ) );
		$italic  = ( '' !== $variant && 'i' === substr( $variant, -1 ) ) || ( isset( $typo['fontStyle'] ) && 'italic' === $typo['fontStyle'] );

		$urls = [ 'https://fonts.googleapis.com/css2?family=' . $name . '&display=swap' ];
		if ( 400 !== $weight ) {
			$urls[] = 'https://fonts.googleapis.com/css2?family=' . $name . ':wght@' . $weight . '&display=swap';
		}
		if ( $italic ) {
			$urls[] = 'https://fonts.googleapis.com/css2?family=' . $name . ':ital,wght@1,' . $weight . '&display=swap';
		}

		return $urls;
	}

	private static function collectFonts( $blocks, &$urls, $patterns = [] ) {
		foreach ( (array) $blocks as $inner ) {
			// A synced pattern keeps its blocks in a post of its own. $patterns stops one that holds itself.
			if ( 'core/block' === ( $inner['blockName'] ?? '' ) && ! empty( $inner['attrs']['ref'] ) && is_numeric( $inner['attrs']['ref'] ) ) {
				$id      = (int) $inner['attrs']['ref'];
				$pattern = in_array( $id, $patterns, true ) ? null : get_post( $id );

				if ( $pattern && 'wp_block' === $pattern->post_type && 'publish' === $pattern->post_status && '' === $pattern->post_password ) {
					self::collectFonts( parse_blocks( $pattern->post_content ), $urls, array_merge( $patterns, [ $id ] ) );
				}
				continue;
			}

			// `smbLayer`: the name builds before the 2.1.0 release saved (see src/Layers/layerAttributes.js).
			$typo = $inner['attrs']['stmbLayer']['typo'] ?? ( $inner['attrs']['smbLayer']['typo'] ?? null );

			if ( is_array( $typo ) ) {
				foreach ( self::fontUrls( $typo ) as $url ) {
					$urls[] = $url;
				}
			}

			if ( ! empty( $inner['innerBlocks'] ) ) {
				self::collectFonts( $inner['innerBlocks'], $urls, $patterns );
			}
		}
	}
}

StickyMenuBlock_Layers::init();
