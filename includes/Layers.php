<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Server side of the layer system (src/Layers):
 * blocks inside a Sticky Content block can carry a `smbLayer` attribute with animation, typography, hover/click, position and responsive settings.
 *
 * The settings are written into each block's saved HTML by the editor (classes, data-*, inline
 * custom properties), so PHP only has to (1) register the attribute and (2) load Google fonts.
 */
// Guarded: the Pro edition declares the same class.
if ( ! class_exists( 'SMB_Layers' ) ) {

class SMB_Layers {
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

		if ( ! isset( $args['attributes']['smbLayer'] ) ) {
			$args['attributes']['smbLayer'] = [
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
		if ( ! SMB_Settings::googleFonts() || ! ( $block instanceof \WP_Block ) || empty( $block->parsed_block['innerBlocks'] ) ) {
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
		$variant = (string) ( $typo['fontVariant'] ?? ( $typo['fontWeight'] ?? 400 ) );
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

	/** Whether enqueueFonts() would load a font for a Sticky Content block in this saved content. */
	public static function contentHasGoogleFont( $content ) {
		if ( false === strpos( $content, 'wp:smb/sticky' ) || false === strpos( $content, '"smbLayer"' ) ) {
			return false;
		}

		return self::blocksHaveGoogleFont( parse_blocks( $content ) );
	}

	private static function blocksHaveGoogleFont( $blocks ) {
		foreach ( $blocks as $block ) {
			$urls = [];

			if ( 'smb/sticky' === $block['blockName'] ) {
				self::collectFonts( $block['innerBlocks'], $urls );
			}

			if ( $urls || self::blocksHaveGoogleFont( $block['innerBlocks'] ) ) {
				return true;
			}
		}

		return false;
	}

	private static function collectFonts( $blocks, &$urls ) {
		foreach ( (array) $blocks as $inner ) {
			$typo = $inner['attrs']['smbLayer']['typo'] ?? null;

			if ( is_array( $typo ) ) {
				foreach ( self::fontUrls( $typo ) as $url ) {
					$urls[] = $url;
				}
			}

			if ( ! empty( $inner['innerBlocks'] ) ) {
				self::collectFonts( $inner['innerBlocks'], $urls );
			}
		}
	}
}

SMB_Layers::init();

}
