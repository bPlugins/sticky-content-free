<?php
/**
 * Plugin Name: Sticky Content Block
 * Description: Stick element to top when reached at top.
 * Version: 2.0.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3
 * License URI: https://www.gnu.org/licenses/gpl-3.0.txt
 * Text Domain: sticky-menu
 * @fs_free_only /vendor/freemius-lite
 */

// Prevent direct access
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}



    if ( function_exists( 'smb_fs' ) ) {
    smb_fs()->set_basename( true, __FILE__ );
}



else {

   
    define( 'SMB_DIR_PATH', plugin_dir_path( __FILE__ ) );
    define( 'SMB_DIR_URL', plugin_dir_url( __FILE__ ) );
    define( 'SMB_VERSION', '2.0.4' );

    if ( ! function_exists( 'smb_fs' ) ) {

        function smb_fs() {
            global $smb_fs;

            if ( ! isset( $smb_fs ) ) {

             
                    require_once dirname( __FILE__ ) . '/vendor/freemius-lite/start.php';
                

                $apbConfig = array(
                    'id'                  => '21019',
                    'slug'                => 'sticky-menu-block',
                    'type'                => 'plugin',
                    'public_key'          => 'pk_3476589b8a3f4f7302274ae5e0e0f',
                    'is_premium'          => false,
                    'premium_suffix'      => 'Pro',
                    'has_premium_version' => true,
                    'has_addons'          => false,
                    'has_paid_plans'      => true,
                    'menu'                => array(
                            'slug'       => 'sticky-content-dashboard',
                            'first-path' => 'admin.php?page=sticky-content-dashboard#/welcome',
                            'support'    => false,
                        ) 
                       
                );

                $smb_fs = fs_lite_dynamic_init( $apbConfig );
            }

            return $smb_fs;
        }

        // Initialize Freemius
        smb_fs();
        do_action( 'smb_fs_loaded' );
    }

    // Helper function to check premium

		require_once SMB_DIR_PATH . '/includes/ShortCode.php';
		require_once SMB_DIR_PATH . '/includes/Layers.php'; // Inner-block layers (Typography, Animation, Hover, Position...)
		require_once SMB_DIR_PATH . '/includes/Templates/Templates.php'; // F24 Presets & Pattern Library (Sticky Content Templates)
		require_once SMB_DIR_PATH . '/includes/WooStickyCart.php'; // F15 WooCommerce Sticky Add-to-Cart (Pro) - upgrade page only
        require_once SMB_DIR_PATH . '/includes/ProAdminMenu.php';
        require_once SMB_DIR_PATH . 'includes/class-smb-promo-banner.php';
        require_once SMB_DIR_PATH . 'includes/admin/Deal.php';

	

   
    require_once plugin_dir_path( __FILE__ ) . 'includes/class-smbStickyContent.php';

    // Initialize main plugin
    new SMBStickyContent();

    function smbPluginActionLinks( $links, $file ) {
        if ( plugin_basename( __FILE__ ) === $file ) {
            if ( \SMB\Admin\Deal::isActive() ) {
                $links['help-and-demos'] = sprintf(
                    '<a href="%s" style="%s">%s</a>',
                    esc_url( \SMB\Admin\Deal::url() ),
                    'color: #dc2626; font-weight: 700;',
                    sprintf(
                        /* translators: %s: The discount, e.g. "45%" or "up to 60%". */
                        __( 'Get Pro Now and Save %s in this BFCM!', 'sticky-menu' ),
                        \SMB\Admin\Deal::offText()
                    )
                );
            } else {
                $goProLink = 'https://bplugins.com/products/sticky-menu-block/pricing/?utm_source=admin&utm_medium=plugins&utm_campaign=bfcm2026';

                $links['help-and-demos'] = sprintf(
                    '<a href="%s" target="_blank" rel="noopener noreferrer" style="%s">%s</a>',
                    esc_url( $goProLink ),
                    'color:#d63638;font-weight:bold;',
                    __( 'Upgrade to Pro', 'sticky-menu' )
                );
            }
        }

        return $links;
    }

    add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'smbPluginActionLinks', 10, 2 );



}


