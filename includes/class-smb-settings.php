<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Plugin settings (option stmb_settings): "Load Google Fonts".
 *
 * A font chosen in the Typography panel of a block inside a Sticky Content block loads from Google only
 * while this is on. Off until an administrator turns it on.
 */
class StickyMenuBlock_Settings {
	const OPTION = 'stmb_settings';
	const NONCE  = 'stmb_google_fonts';

	public static function init() {
		add_action( 'init', [ __CLASS__, 'printForEditor' ], 20 );
		add_action( 'wp_ajax_stmbSaveGoogleFonts', [ __CLASS__, 'saveGoogleFonts' ] );
	}

	private static function get() {
		// Development builds of 2.1.0 used the name smb_settings; class-smb-cleanup.php moves it.
		$options = get_option( self::OPTION, null ) ?? get_option( 'smb_settings', [] );

		return is_array( $options ) ? $options : [];
	}

	/** Whether the plugin may load fonts from fonts.googleapis.com. */
	public static function googleFonts() {
		return ! empty( self::get()['google_fonts'] );
	}

	/**
	 * window.stmbGoogleFonts (src/Layers/googleFonts.js) and window.stmbPricingUrl (src/utils/pricingUrl.js).
	 * Only administrators can open the dashboard, so others get no settings link and the public pricing page.
	 */
	public static function printForEditor() {
		$is_admin = current_user_can( 'manage_options' );

		wp_add_inline_script(
			'smb-sticky-editor-script',
			'window.stmbGoogleFonts = ' . wp_json_encode( [
				'enabled'     => self::googleFonts(),
				'settingsUrl' => $is_admin ? admin_url( 'admin.php?page=sticky-content-dashboard#/settings' ) : '',
			] ) . ';window.stmbPricingUrl = ' . wp_json_encode( $is_admin ? admin_url( 'admin.php?page=sticky-content-dashboard#/pricing' ) : 'https://bplugins.com/products/sticky-menu-block/pricing/' ) . ';',
			'before'
		);
	}

	/** Saves the dashboard toggle: reads $_POST['nonce'] and $_POST['enabled']. */
	public static function saveGoogleFonts() {
		$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) );

		if ( ! wp_verify_nonce( $nonce, self::NONCE ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'sticky-menu-block' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'sticky-menu-block' ) ], 403 );
		}

		$enabled = 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ?? '' ) );

		update_option( self::OPTION, array_merge( self::get(), [ 'google_fonts' => $enabled ] ) );

		wp_send_json_success( [
			'enabled' => $enabled,
			'message' => $enabled
				? __( 'Google Fonts are on. Fonts chosen in a block now load from Google.', 'sticky-menu-block' )
				: __( 'Google Fonts are off. Nothing is loaded from Google.', 'sticky-menu-block' ),
		] );
	}
}

StickyMenuBlock_Settings::init();
