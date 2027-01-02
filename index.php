<?php
/**
 * Plugin Name: Sticky Content – Make Any Section Sticky on Scroll
 * Description: Stick element to top when reached at top.
 * Version: 2.1.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: sticky-menu-block
 */

// Prevent direct access
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/*
 * Whether Sticky Content Pro is active on this site (single site or network-wide). Pro replaces this free
 * plugin and uses the same block, post type and shortcode, so while it is active the free code
 * does not load at all. Pro normally loads first and defines smb_fs(); the folder check also covers a
 * network-active free plugin, which loads before a site-active Pro.
 */
$sticky_menu_block_pro_active = ( static function () {
    if ( function_exists( 'smb_fs' ) ) {
        return true;
    }

    $active = (array) get_option( 'active_plugins', [] );

    if ( is_multisite() ) {
        $active = array_merge( $active, array_keys( (array) get_site_option( 'active_sitewide_plugins', [] ) ) );
    }

    foreach ( $active as $plugin ) {
        if ( is_string( $plugin ) && preg_match( '#^(sticky-content|sticky-menu-block)-(pro|premium)/#', $plugin ) && file_exists( WP_PLUGIN_DIR . '/' . $plugin ) ) {
            return true;
        }
    }

    return false;
} )();

if ( ! $sticky_menu_block_pro_active ) {

    define( 'STMB_DIR_PATH', plugin_dir_path( __FILE__ ) );
    define( 'STMB_DIR_URL', plugin_dir_url( __FILE__ ) );
    define( 'STMB_VERSION', '2.1.0' );

    /**
     * Tells Pro that the free plugin is already loaded in this request. While an administrator activates Pro,
     * WordPress loads Pro's code next to this plugin; Pro then only calls smb_fs()->set_basename() instead of
     * loading its own copy of the block next to this one. From the next request on Pro runs alone.
     *
     * The name is fixed: installed copies of Pro check for exactly this function.
     */
    function smb_fs() {
        static $loaded = null;

        if ( null === $loaded ) {
            $loaded = new class() {
                public function set_basename() {}
            };
        }

        return $loaded;
    }

		require_once STMB_DIR_PATH . '/includes/class-smb-rest-controller.php';
		require_once STMB_DIR_PATH . '/includes/ShortCode.php';
		require_once STMB_DIR_PATH . '/includes/Layers.php'; // Inner-block layers (Typography, Animation, Hover, Position...)
		require_once STMB_DIR_PATH . '/includes/class-smb-settings.php'; // "Load Google Fonts"
		require_once STMB_DIR_PATH . '/includes/class-smb-cleanup.php';
        require_once STMB_DIR_PATH . '/includes/ProAdminMenu.php';

    require_once plugin_dir_path( __FILE__ ) . 'includes/class-smbStickyContent.php';

    // Initialize main plugin
    new StickyMenuBlock_Loader();

    function sticky_menu_block_action_links( $links, $file ) {
        if ( plugin_basename( __FILE__ ) === $file ) {
            $links['help-and-demos'] = sprintf(
                '<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>',
                esc_url( 'https://bplugins.com/products/sticky-menu-block/pricing/?utm_source=admin&utm_medium=plugins' ),
                esc_html__( 'Upgrade to Pro', 'sticky-menu-block' )
            );
        }

        return $links;
    }

    add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'sticky_menu_block_action_links', 10, 2 );
}

unset( $sticky_menu_block_pro_active );
