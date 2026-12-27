<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Plugin settings (option smb_settings): "Load Google Fonts".
 *
 * A font chosen in the Typography panel of a block inside a Sticky Content block loads from Google only
 * while this is on. Off on a new site; on from the start for a site whose content already shows such a font.
 */
class SMB_Settings {
	const OPTION = 'smb_settings';
	const NONCE  = 'smb_google_fonts';

	public static function init() {
		add_action( 'init', [ __CLASS__, 'maybeAddGoogleFonts' ], 5 );
		add_action( 'init', [ __CLASS__, 'printForEditor' ], 20 );
		add_action( 'wp_ajax_smbSaveGoogleFonts', [ __CLASS__, 'saveGoogleFonts' ] );
	}

	private static function get() {
		$options = get_option( self::OPTION, [] );

		return is_array( $options ) ? $options : [];
	}

	/** Whether the plugin may load fonts from fonts.googleapis.com. */
	public static function googleFonts() {
		return ! empty( self::get()['google_fonts'] );
	}

	/** Gives the setting its first value, once per site. */
	public static function maybeAddGoogleFonts() {
		$options = self::get();

		if ( array_key_exists( 'google_fonts', $options ) ) {
			return;
		}

		$options['google_fonts'] = self::siteShowsGoogleFont();
		update_option( self::OPTION, $options );
	}

	/** True when saved content (posts, pages, shortcode posts, patterns, templates, block widgets) loads a Google font today. */
	private static function siteShowsGoogleFont() {
		global $wpdb;

		// One-time scan, so no cache.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$ids = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s AND post_content LIKE %s AND post_type <> 'revision' AND post_status NOT IN ( 'trash', 'auto-draft' )",
				'%' . $wpdb->esc_like( '<!-- wp:smb/sticky' ) . '%',
				'%' . $wpdb->esc_like( '"smbLayer"' ) . '%'
			)
		);

		foreach ( $ids as $id ) {
			$post = get_post( $id );

			if ( $post && SMB_Layers::contentHasGoogleFont( $post->post_content ) ) {
				return true;
			}
		}

		foreach ( (array) get_option( 'widget_block', [] ) as $widget ) {
			if ( is_array( $widget ) && isset( $widget['content'] ) && is_string( $widget['content'] ) && SMB_Layers::contentHasGoogleFont( $widget['content'] ) ) {
				return true;
			}
		}

		return false;
	}

	/** window.smbGoogleFonts, read by src/Layers/googleFonts.js. The settings link is for administrators only. */
	public static function printForEditor() {
		wp_add_inline_script(
			'smb-sticky-editor-script',
			'window.smbGoogleFonts = ' . wp_json_encode( [
				'enabled'     => self::googleFonts(),
				'settingsUrl' => current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=sticky-content-dashboard#/settings' ) : '',
			] ) . ';',
			'before'
		);
	}

	/** Saves the dashboard toggle: reads $_POST['nonce'] and $_POST['enabled']. */
	public static function saveGoogleFonts() {
		$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) );

		if ( ! wp_verify_nonce( $nonce, self::NONCE ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'sticky-menu' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'sticky-menu' ) ], 403 );
		}

		$enabled = 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ?? '' ) );

		update_option( self::OPTION, array_merge( self::get(), [ 'google_fonts' => $enabled ] ) );

		wp_send_json_success( [
			'enabled' => $enabled,
			'message' => $enabled
				? __( 'Google Fonts are on. Fonts chosen in a block now load from Google.', 'sticky-menu' )
				: __( 'Google Fonts are off. Nothing is loaded from Google.', 'sticky-menu' ),
		] );
	}
}

SMB_Settings::init();
