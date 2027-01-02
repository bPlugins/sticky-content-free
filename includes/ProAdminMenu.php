<?php


if ( !defined( 'ABSPATH' ) ) { exit; } 

class StickyMenuBlock_Admin_Menu {
	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ] );
		add_action( 'admin_enqueue_scripts', [$this, 'adminEnqueueScripts'] );
	}

	
	public function adminMenu(){
					$icon = "
					<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 388.266 388.266' fill='currentColor' color='rgba(240, 246, 252, .6)'>
					<path d='M388.172,55.218L116.189,1.089l-0.654-0.128L26.397,1.125L0,1.089v386.216h388.266V64.598L388.172,55.218z 
					M319.291,144.434C293.78,121.517,213.527,66.745,159.834,30.772l206.154,42.069C361.865,90.479,350.016,126.11,319.291,144.434z 
					M321.917,166.114c21.45-10.299,36.072-26.548,45.986-43.079v243.904H20.362V21.497l4.5-0.011l84.381,0.112 
					c67.822,44.747,184.602,123.856,200.608,142.056l5.089,5.787L321.917,166.114z'/>
					</svg>
					";

	
		add_menu_page(
			__('Sticky Content- bPlugins', 'sticky-menu-block'),
			__('Sticky Content', 'sticky-menu-block'),
			'edit_pages', // The right of the ShortCodes list below it. The dashboard page keeps manage_options.
			'sticky-content-dashboard',
			'',
			'data:image/svg+xml;base64,' . base64_encode( $icon ),
			20.7 // Between Pages (20) and Comments (25), without sharing a core position.
		);
		add_submenu_page(
			'sticky-content-dashboard',
			__('Help And Demo - bPlugins', 'sticky-menu-block'),
			__('Help And Demo', 'sticky-menu-block'),
			'manage_options',
			'sticky-content-dashboard',
			[$this, 'renderDashboardPage'],
			1
		);
	
	} 


	public function renderDashboardPage(){ ?>
	
			<div
			id='stmb_dashboard'
			data-info='<?php echo esc_attr( wp_json_encode( [
				'version' => STMB_VERSION,
				'startUrl' => StickyMenuBlock_Plugin::startUrl(),
				'adminUrl' => admin_url(),
				'googleFonts' => StickyMenuBlock_Settings::googleFonts(),
				'googleFontsNonce' => wp_create_nonce( StickyMenuBlock_Settings::NONCE ),
			] ) ); ?>'
		></div>

	<?php }

	function adminEnqueueScripts( $hook ) {
		if ( 'toplevel_page_sticky-content-dashboard' !== $hook ) {
			return;
		}

		$asset = require STMB_DIR_PATH . 'build/admin-dashboard.asset.php';

		wp_enqueue_style( 'stmb-admin-dashboard', STMB_DIR_URL . 'build/admin-dashboard.css', [], STMB_VERSION );
		wp_enqueue_script( 'stmb-admin-dashboard', STMB_DIR_URL . 'build/admin-dashboard.js', array_merge( $asset['dependencies'], [ 'wp-util' ] ), STMB_VERSION, true );
		wp_set_script_translations( 'stmb-admin-dashboard', 'sticky-menu-block', STMB_DIR_PATH . 'languages' );
	}
}
new StickyMenuBlock_Admin_Menu();
