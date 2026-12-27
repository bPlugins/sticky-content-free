<?php
/**
 * F15 WooCommerce Sticky Add-to-Cart is a Pro feature.
 *
 * The free plugin only adds its admin page (same slug, title and position as in Pro) with a short
 * description and an upgrade card. No settings, no frontend output, no AJAX.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class StickyMenuBlock_Woo_Sticky_Cart_Advert {
	const PAGE = 'smb-woo-sticky-cart';

	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ], 30 );
	}

	public function adminMenu() {
		// Like Pro: the page is only listed when WooCommerce is active.
		if ( ! apply_filters( 'smb_woo_sticky_cart_advert', class_exists( 'WooCommerce' ) ) ) {
			return;
		}

		add_submenu_page(
			'sticky-content-dashboard',
			__( 'Sticky Add to Cart', 'sticky-menu-block' ),
			__( 'Sticky Add to Cart', 'sticky-menu-block' ),
			'manage_options',
			self::PAGE,
			[ $this, 'renderPage' ],
			5
		);
	}

	public function renderPage() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$pricing  = admin_url( 'admin.php?page=sticky-content-dashboard#/pricing' );
		$features = [
			__( 'A bar slides in on single product pages once the main Add to Cart button scrolls out of view.', 'sticky-menu-block' ),
			__( 'Shows the product image, title, price and rating, with quantity and variation selects.', 'sticky-menu-block' ),
			__( 'Stays in sync with the real product form, so every WooCommerce validation and variation rule still applies.', 'sticky-menu-block' ),
			__( 'Top or bottom position, AJAX add to cart, colors, mobile layout and per-product / per-category control.', 'sticky-menu-block' ),
		];
		?>
		<div class="wrap smb-woo-sticky-cart-advert">
			<h1><?php esc_html_e( 'Sticky Add to Cart', 'sticky-menu-block' ); ?></h1>
			<p style="max-width:720px;font-size:14px;"><?php esc_html_e( 'Keep the Add to Cart button in reach on WooCommerce product pages: a sticky bar follows the shopper while they read the description and reviews.', 'sticky-menu-block' ); ?></p>

			<div style="max-width:720px;margin-top:20px;padding:28px 30px;border-radius:12px;background:linear-gradient(135deg,#4527a4 0%,#6d4fd8 100%);color:#fff;box-shadow:0 10px 30px rgba(69,39,164,.25);">
				<span style="display:inline-block;padding:3px 10px;border-radius:20px;background:rgba(255,255,255,.18);font-size:12px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;"><?php esc_html_e( 'Pro feature', 'sticky-menu-block' ); ?></span>
				<h2 style="color:#fff;margin:12px 0 10px;font-size:22px;"><?php esc_html_e( 'WooCommerce Sticky Add to Cart is available in Sticky Content Pro', 'sticky-menu-block' ); ?></h2>
				<ul style="margin:0 0 22px;padding:0;list-style:none;">
					<?php foreach ( $features as $feature ) : ?>
						<li style="margin:0 0 8px;padding-left:22px;position:relative;font-size:14px;line-height:1.5;"><span style="position:absolute;left:0;">&#10003;</span><?php echo esc_html( $feature ); ?></li>
					<?php endforeach; ?>
				</ul>
				<a href="<?php echo esc_url( $pricing ); ?>" class="button button-hero" style="background:#fff;color:#4527a4;border-color:#fff;font-weight:600;"><?php esc_html_e( 'Upgrade to Pro', 'sticky-menu-block' ); ?></a>
			</div>
		</div>
		<?php
	}
}

new StickyMenuBlock_Woo_Sticky_Cart_Advert();
