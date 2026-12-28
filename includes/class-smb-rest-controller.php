<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * REST access to ShortCodes posts (/wp/v2/smb). The post type is not public, so only people who can edit these
 * posts may read them here; the block editor needs it for them. Visitors see the content through [smb].
 */
class StickyMenuBlock_REST_Controller extends WP_REST_Posts_Controller {
	private function forbidden() {
		return new WP_Error( 'rest_forbidden', __( 'Sorry, you are not allowed to do that.', 'sticky-menu-block' ), [ 'status' => rest_authorization_required_code() ] );
	}

	public function get_items_permissions_check( $request ) {
		return current_user_can( 'edit_pages' ) ? parent::get_items_permissions_check( $request ) : $this->forbidden();
	}

	public function get_item_permissions_check( $request ) {
		return current_user_can( 'edit_pages' ) ? parent::get_item_permissions_check( $request ) : $this->forbidden();
	}
}
