<?php

    if ( !defined( 'ABSPATH' ) ) { exit; }
class StickyMenuBlock_Shortcode {
    private $post_type = 'smb';

	/** Ids being rendered right now, so a shortcode inside its own content cannot loop. */
	private $rendering = [];

    	public function __construct() {
		add_shortcode( 'smb', [$this, 'onAddShortcode'] );
		add_action( 'admin_enqueue_scripts', [$this, 'adminEnqueueScripts'] );
		add_action( 'init', [$this, 'onInit'] );
		add_filter( 'manage_smb_posts_columns', [$this, 'manageSMBPostsColumns'], 10 );
		add_action( 'manage_smb_posts_custom_column', [$this, 'manageSMBPostsCustomColumns'], 10, 2 );
		add_action( 'use_block_editor_for_post', [$this, 'useBlockEditorForPost'], 999, 2 );
	}

	function onInit(){


		register_post_type( 'smb', [
			'labels'				=> [
				'name'			=> __( 'ShortCodes', 'sticky-menu-block' ),
				'singular_name'	=> __( 'ShortCode', 'sticky-menu-block' ),
				'add_new'		=> __( 'Add New', 'sticky-menu-block' ),
				'add_new_item'	=> __( 'Add New ShortCode', 'sticky-menu-block' ),
				'edit_item'		=> __( 'Edit ShortCode', 'sticky-menu-block' ),
				'new_item'		=> __( 'New ShortCode', 'sticky-menu-block' ),
				'view_item'		=> __( 'View ShortCode', 'sticky-menu-block' ),
				'search_items'	=> __( 'Search ShortCodes', 'sticky-menu-block' ),
				'not_found'		=> __( 'Sorry, we couldn\'t find the ShortCode you are looking for.', 'sticky-menu-block' )
			],
			'public'				=> false,
			'show_ui'				=> true,
			'show_in_rest'			=> true,
			'rest_controller_class'	=> 'StickyMenuBlock_REST_Controller',
			'publicly_queryable'	=> false,
			'show_in_menu'			=> 'sticky-content-dashboard',
			'exclude_from_search'	=> true,
			'menu_position'			=> 14,
			'has_archive'			=> false,
			'hierarchical'			=> false,
			'capability_type'		=> 'page',
			'rewrite'				=> false,
			'supports'				=> [ 'title', 'editor' ],
			'template' => [ [ 'smb/sticky', [ 'stickyEngine' => 'noJump', 'anchorOffset' => [ 'enabled' => true, 'extra' => 0 ], 'stickyOffset' => [ 'desktop' => '', 'tablet' => '', 'mobile' => '', 'adminBar' => true ] ] ] ],
			'template_lock'			=> "all",
		] );
	}
	
	function onAddShortcode( $atts ) {
		$atts = shortcode_atts( [ 'id' => 0 ], $atts, 'smb' );

		// Without an id, get_post() would return the current post and render it inside itself.
		$post_id = is_scalar( $atts['id'] ) ? (int) $atts['id'] : 0;
		if ( $post_id <= 0 || isset( $this->rendering[ $post_id ] ) ) {
			return '';
		}

		$post = get_post( $post_id );

		// ShortCodes posts, and types a visitor can open anyway (pages, posts). Hidden types stay hidden.
		if ( ! $post || ( $this->post_type !== $post->post_type && ! is_post_type_viewable( $post->post_type ) ) ) {
			return '';
		}

		if ( post_password_required( $post ) ) {
			return get_the_password_form( $post );
		}

		switch ( $post->post_status ) {
			case 'publish':
				return $this->displayContent( $post );

			case 'private':
				if ( current_user_can( 'read_post', $post_id ) ) {
					return $this->displayContent( $post );
				}
				return '';

			case 'draft':
			case 'pending':
			case 'future':
				if ( current_user_can( 'edit_post', $post_id ) ) {
					return $this->displayContent( $post );
				}
				return '';

			default:
				return '';
		}
	}

	function displayContent( $post ) {
    $this->rendering[ $post->ID ] = true;

    try {
        // A ShortCodes post is printed as it is. From any other post only its Sticky Content blocks.
        $source  = $this->post_type === $post->post_type ? $post->post_content : $this->stickyBlocks( parse_blocks( $post->post_content ) );
        $content = '' === $source ? '' : apply_filters( 'the_content', $source );
    } finally {
        unset( $this->rendering[ $post->ID ] );
    }

    return $content;
}

	/** The Sticky Content blocks among these blocks, at any depth and inside synced patterns, as block markup. */
	private function stickyBlocks( $blocks, $patterns = [] ) {
		$found = '';

		foreach ( $blocks as $block ) {
			if ( 'smb/sticky' === $block['blockName'] ) {
				$found .= serialize_block( $block );
				continue;
			}

			if ( 'core/block' === $block['blockName'] && ! empty( $block['attrs']['ref'] ) ) {
				$id      = (int) $block['attrs']['ref'];
				$pattern = in_array( $id, $patterns, true ) ? null : get_post( $id );

				if ( $pattern && 'wp_block' === $pattern->post_type && 'publish' === $pattern->post_status && '' === $pattern->post_password ) {
					$found .= $this->stickyBlocks( parse_blocks( $pattern->post_content ), array_merge( $patterns, [ $id ] ) );
				}
				continue;
			}

			$found .= $this->stickyBlocks( $block['innerBlocks'], $patterns );
		}

		return $found;
	}

	function manageSMBPostsColumns( $defaults ) {
		unset( $defaults['date'] );
		$defaults['shortcode'] = __( 'ShortCode', 'sticky-menu-block' );
		$defaults['date'] = __( 'Date', 'sticky-menu-block' );
		return $defaults;
	}

	function manageSMBPostsCustomColumns( $column_name, $post_ID ) {
		if ( $column_name == 'shortcode' ) {
			echo '<div class="stmbAdminShortcode" id="stmbAdminShortcode-' . esc_attr( $post_ID ) . '">
				<input value="[smb id=' . esc_attr( $post_ID ) . ']" onclick="stmbCopyAdminShortcode(\'' . esc_attr( $post_ID ) . '\')">
				<span class="stmbTooltip">' . esc_html__( 'Copy To Clipboard', 'sticky-menu-block' ) . '</span>
			</div>';
		}
	}

	function useBlockEditorForPost( $use, $post ){
		if ( is_object( $post ) && isset( $post->post_type ) && $this->post_type === $post->post_type ) {
			return true;
		}
		return $use;
	}
    	function adminEnqueueScripts( $hook ){
		// Only the ShortCodes list has the copy field.
		if ( 'edit.php' !== $hook || get_current_screen()->post_type !== $this->post_type ) {
			return;
		}

		$asset = require STMB_DIR_PATH . 'build/admin-post.asset.php';

		wp_enqueue_style( 'stmb-admin-post', STMB_DIR_URL . 'build/admin-post.css', [], STMB_VERSION );
		wp_enqueue_script( 'stmb-admin-post', STMB_DIR_URL . 'build/admin-post.js', $asset['dependencies'], STMB_VERSION, true );
		wp_set_script_translations( 'stmb-admin-post', 'sticky-menu-block', STMB_DIR_PATH . 'languages' );
	}

}
new StickyMenuBlock_Shortcode();