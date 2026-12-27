<?php
/**
 * Uninstall Sticky Content Block.
 *
 * WordPress runs this file, when it exists, instead of an uninstall callback. Version 2.0.4 and earlier could
 * store a callback of an SDK that is no longer shipped, and calling it would make deleting the plugin fail.
 *
 * No data is deleted: blocks, ShortCodes posts and settings stay, as in every earlier version.
 */
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
