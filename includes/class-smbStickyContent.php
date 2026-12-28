<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Loads the block (smb-block.php) once every plugin is loaded. */
class StickyMenuBlock_Loader {

	public function __construct() {
		add_action( 'plugins_loaded', [ __CLASS__, 'load_dependencies' ] );
	}

	static function load_dependencies() {
		require_once STMB_DIR_PATH . 'smb-block.php';
	}
}
