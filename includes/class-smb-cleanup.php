<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Version 2.0.4 and earlier shipped an opt-in SDK that stored data nothing reads any more. This removes it
 * once, the first time an administrator opens wp-admin:
 *
 * - option `sticky-menu-block-redirect`;
 * - this plugin's own entries in `fs_lite_accounts`. That option is shared with other plugins, so their
 *   entries and the shared `users` section stay.
 *
 * It also moves the two options that development builds of 2.1.0 stored under a shorter name, values unchanged.
 * Posts, blocks and settings are never touched.
 */
class StickyMenuBlock_Cleanup {
	const OPTION  = 'stmb_cleanup_version';
	const VERSION = 1;
	const SLUG    = 'sticky-menu-block';

	public static function init() {
		add_action( 'admin_init', [ __CLASS__, 'run' ] );
	}

	public static function run() {
		if ( (int) get_option( self::OPTION, 0 ) >= self::VERSION || wp_doing_ajax() || ! current_user_can( 'manage_options' ) ) {
			return;
		}

		delete_option( self::SLUG . '-redirect' );

		$accounts = get_option( 'fs_lite_accounts' );

		if ( is_array( $accounts ) ) {
			$changed = false;

			foreach ( $accounts as $section => $entries ) {
				if ( 'users' !== $section && is_array( $entries ) && array_key_exists( self::SLUG, $entries ) ) {
					unset( $accounts[ $section ][ self::SLUG ] );
					$changed = true;
				}
			}

			if ( $changed ) {
				update_option( 'fs_lite_accounts', $accounts );
			}
		}

		$settings = get_option( 'smb_settings', null );

		if ( null !== $settings ) {
			add_option( StickyMenuBlock_Settings::OPTION, $settings );
			delete_option( 'smb_settings' );
		}

		delete_option( 'smb_cleanup_version' );

		update_option( self::OPTION, self::VERSION );
	}
}

StickyMenuBlock_Cleanup::init();
