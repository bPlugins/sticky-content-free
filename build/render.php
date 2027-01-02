<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- WordPress includes this file inside a function, so these variables are local.

// The Classic engine (src/Components/Frontend/classicEngine.js) needs jQuery. No-Jump does not.
if ( 'noJump' !== ( $attributes['stickyEngine'] ?? 'classic' ) ) {
	wp_enqueue_script( 'jquery' );
}

$prefix = 'smbStickyMenu';
$id = wp_unique_id( "$prefix-" );

global $allowedposttags;

// Google fonts picked in the Typography panel of blocks inside this block (src/Layers).
if ( isset( $block ) && class_exists( 'StickyMenuBlock_Layers' ) ) {
	StickyMenuBlock_Layers::enqueueFonts( $block );
}

// One saved setting as text or number. Anything else (a list or object where a value belongs) gives the default.
$smb_get = static function ( $settings, $key, $default ) {
	$value = is_array( $settings ) ? ( $settings[ $key ] ?? $default ) : $default;

	return is_scalar( $value ) ? $value : $default;
};

// The settings view.js and src/Components/Frontend read; nothing else is printed. A list names the parts of a group
// they read, true prints the setting as it is. Add a key here when a script needs a new one.
$smb_view_keys = [
	'stickyEngine'   => true,
	'topPosition'    => true,
	'minScreenWidth' => true,
	'maxScreenWidth' => true,
	'background'     => true,
	'padding'        => true,
	'reducedMotion'  => true,
	'stickyOffset'   => [ 'desktop', 'tablet', 'mobile', 'adminBar' ],
	'anchorOffset'   => [ 'enabled', 'extra' ],
	'stickyStop'     => [ 'at', 'selector', 'px', 'pushUp' ],
	'smartHeader'    => [ 'enabled' ],
	'stickyEdge'     => [ 'edge', 'gap', 'reserveSpace' ],
	'sidebarMode'    => [ 'enabled', 'bottomGap' ],
	'dismiss'        => [ 'enabled' ],
];

// Text in an attribute. WordPress runs shortcodes in attributes too, so "[" is printed as an entity; the browser reads the same text.
$smb_attr = static function ( $text ) {
	return str_replace( [ '[', ']' ], [ '&#091;', '&#093;' ], esc_attr( $text ) );
};
$smb_view_data = [];
foreach ( array_intersect_key( $attributes, $smb_view_keys ) as $smb_key => $smb_value ) {
	$smb_parts                 = $smb_view_keys[ $smb_key ];
	$smb_view_data[ $smb_key ] = is_array( $smb_parts ) ? array_intersect_key( (array) $smb_value, array_flip( $smb_parts ) ) : $smb_value;
}

// Entities in saved text (WordPress stores "&" as "&amp;" for some roles) are decoded here,
// as the browser did when it read the attribute, so a quote among them cannot break the JSON.
$smb_view_data = map_deep( $smb_view_data, static function ( $value ) {
	return is_string( $value ) ? html_entity_decode( $value, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) : $value;
} );

// A CSS colour, theme palette values included, else ''. The same check as src/utils/cssColor.js.
$smb_css_color = static function ( $v ) {
	$v = trim( (string) $v );
	if ( substr_count( $v, '(' ) !== substr_count( $v, ')' ) || preg_match( '/url\s*\(/i', $v ) ) {
		return '';
	}
	return preg_match( '/^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|[a-z]{3,20}|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|var)\([-\w#.,%\s\/()]+\))$/iD', $v ) ? $v : '';
};

// F7 Bottom Sticky Bar: the position is set here (server side) so the bar is
// already in place before any script runs - no layout shift.
$smb_edge_cfg   = $attributes['stickyEdge'] ?? [];
$smb_edge       = 'bottom' === $smb_get( $smb_edge_cfg, 'edge', 'top' ) ? 'bottom' : '';
$smb_edge_class = '';
$smb_edge_css   = '';
if ( $smb_edge ) {
	$smb_gap   = max( 0, (int) $smb_get( $smb_edge_cfg, 'gap', 0 ) );
	$smb_safe  = ! empty( $smb_edge_cfg['safeArea'] );
	$smb_sel   = '#' . $id;
	$smb_inset = $smb_safe ? "calc({$smb_gap}px + env(safe-area-inset-bottom, 0px))" : "{$smb_gap}px";

	$smb_edge_class = 'stmb-edge stmb-edge-bottom';
	$smb_edge_css  .= "{$smb_sel}.stmb-edge{position:fixed;z-index:99;margin:0 !important;}";
	$smb_edge_css  .= "{$smb_sel}.stmb-edge{left:0;right:0;bottom:{$smb_inset};width:auto;max-width:none !important;}";

	// Outside the Min/Max Screen Width range: back in the normal flow.
	$smb_off = "{$smb_sel}.stmb-edge{position:static;transform:none;width:auto;max-width:none;}";
	$smb_min = (int) $smb_get( $attributes, 'minScreenWidth', 0 );
	$smb_max = (int) $smb_get( $attributes, 'maxScreenWidth', 99999 );
	if ( $smb_min > 0 ) {
		$smb_edge_css .= '@media (max-width:' . ( $smb_min - 1 ) . "px){{$smb_off}}";
	}
	if ( $smb_max < 99999 ) {
		$smb_edge_css .= '@media (min-width:' . ( $smb_max + 1 ) . "px){{$smb_off}}";
	}
}

// F11 Accessible Close Button: a real <button> rendered server side, so it
// works in every engine and is in the page before any script runs.
$smb_dismiss     = $attributes['dismiss'] ?? [];
$smb_dismiss_btn = '';
$smb_dismiss_css = '';
if ( 'Close' === $smb_get( $smb_dismiss, 'label', '' ) ) {
	$smb_dismiss['label'] = ''; // The default in block.json is English: use the translated text below.
}
if ( ! empty( $smb_dismiss['enabled'] ) ) {
	$smb_icons = [
		'x'      => '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/></svg>',
		'circle' => '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293z"/></svg>',
		'bold'   => '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
	];
	$smb_icon  = $smb_icons[ (string) $smb_get( $smb_dismiss, 'icon', 'x' ) ] ?? $smb_icons['x'];
	$smb_size  = min( 64, max( 10, (int) $smb_get( $smb_dismiss, 'size', 18 ) ) );
	$smb_label = trim( (string) $smb_get( $smb_dismiss, 'label', '' ) );
	$smb_label = '' !== $smb_label ? $smb_label : __( 'Close', 'sticky-menu-block' );
	$smb_side  = 'left' === $smb_get( $smb_dismiss, 'position', 'right' ) ? 'left' : 'right';
	$smb_color = $smb_css_color( $smb_get( $smb_dismiss, 'color', '' ) );
	$smb_pad_h = (string) $smb_get( $attributes['padding'] ?? [], 'horizontal', '' );
	$smb_pad_h = preg_match( '/^[0-9.]+(px|em|rem|%|vw)?$/', $smb_pad_h ) ? $smb_pad_h : '0px';
	$smb_box   = $smb_size + 14;
	$smb_s     = '#' . $id;

	$smb_dismiss_css  = "{$smb_s} .smbStickyMenu{position:relative;padding-{$smb_side}:max({$smb_pad_h}, " . ( $smb_box + 12 ) . 'px) !important;}';
	$smb_dismiss_css .= "{$smb_s} .stmb-dismiss{position:absolute;top:50%;{$smb_side}:6px;transform:translateY(-50%);z-index:3;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:{$smb_box}px;height:{$smb_box}px;min-width:0;margin:0;padding:0;border:0;border-radius:50%;cursor:pointer;line-height:1;box-shadow:none;text-decoration:none;";
	$smb_dismiss_css .= 'color:' . ( $smb_color ?: 'currentColor' ) . ';background:transparent;transition:color .2s,background-color .2s,opacity .2s;}';
	$smb_dismiss_css .= "{$smb_s} .stmb-dismiss svg{width:{$smb_size}px;height:{$smb_size}px;display:block;pointer-events:none;}";
	$smb_dismiss_css .= "{$smb_s} .stmb-dismiss:hover{opacity:.75;}";
	$smb_dismiss_css .= "{$smb_s} .stmb-dismiss:focus{outline:none;}{$smb_s} .stmb-dismiss:focus-visible{outline:3px solid #2563eb;outline-offset:2px;box-shadow:0 0 0 5px #fff;opacity:1;}";
	$smb_dismiss_css .= "{$smb_s}.stmb-dismissed{display:none !important;}";

	$smb_dismiss_btn = sprintf(
		'<button type="button" class="stmb-dismiss" aria-label="%1$s" title="%1$s" aria-controls="%2$s">%3$s</button>',
		$smb_attr( $smb_label ),
		esc_attr( $id ),
		$smb_icon // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed SVG from the list above.
	);
}

// F16 Scroll Progress Bar & Back-to-Top (free). Markup is server side; the
// fill uses CSS scroll-driven animations, scrollHelpers.js is the fallback.
$smb_sp          = $attributes['scrollProgress'] ?? [];
$smb_progress_in = '';
$smb_progress_pg = '';
if ( ! empty( $smb_sp['enabled'] ) ) {
	$smb_sp_pos   = $smb_get( $smb_sp, 'position', 'barBottom' );
	$smb_sp_pos   = in_array( $smb_sp_pos, [ 'barTop', 'barBottom', 'pageTop', 'pageBottom' ], true ) ? $smb_sp_pos : 'barBottom';
	$smb_sp_vars  = '--stmb-p-h:' . min( 20, max( 1, (int) $smb_get( $smb_sp, 'thickness', 4 ) ) ) . 'px;';
	$smb_sp_vars .= '--stmb-p-color:' . ( $smb_css_color( $smb_get( $smb_sp, 'color', '' ) ) ?: '#2563eb' ) . ';';
	if ( $smb_css_color( $smb_get( $smb_sp, 'track', '' ) ) ) {
		$smb_sp_vars .= '--stmb-p-track:' . $smb_css_color( $smb_get( $smb_sp, 'track', '' ) ) . ';';
	}
	$smb_sp_cls  = [
		'barTop'     => 'stmb-progress-bar stmb-progress-top',
		'barBottom'  => 'stmb-progress-bar stmb-progress-bottom',
		'pageTop'    => 'stmb-progress-page stmb-progress-top',
		'pageBottom' => 'stmb-progress-page stmb-progress-bottom',
	][ $smb_sp_pos ];
	$smb_sp_html = sprintf( '<div class="stmb-progress %1$s" style="%2$s" aria-hidden="true"><span class="stmb-progress-fill"></span></div>', esc_attr( $smb_sp_cls ), esc_attr( $smb_sp_vars ) );
	if ( 0 === strpos( $smb_sp_pos, 'bar' ) ) {
		$smb_progress_in = $smb_sp_html;
	} else {
		$smb_progress_pg = $smb_sp_html;
	}
}

$smb_btt      = $attributes['backToTop'] ?? [];
$smb_btt_html = '';
if ( 'Back to top' === $smb_get( $smb_btt, 'label', '' ) ) {
	$smb_btt['label'] = ''; // The default in block.json, as above.
}
if ( ! empty( $smb_btt['enabled'] ) ) {
	$smb_btt_icons = [
		'arrow'   => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		'chevron' => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		'caret'   => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 7l7 9H5z" fill="currentColor"/></svg>',
		'double'  => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12l6-6 6 6M6 18l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	];
	$smb_btt_side  = 'left' === $smb_get( $smb_btt, 'side', 'right' ) ? 'left' : 'right';
	$smb_btt_size  = min( 90, max( 28, (int) $smb_get( $smb_btt, 'size', 46 ) ) );
	$smb_btt_vars  = "--stmb-tt-size:{$smb_btt_size}px;";
	$smb_btt_vars .= '--stmb-tt-x:' . min( 300, max( 0, (int) $smb_get( $smb_btt, 'offsetX', 24 ) ) ) . 'px;';
	$smb_btt_vars .= '--stmb-tt-y:' . min( 300, max( 0, (int) $smb_get( $smb_btt, 'offsetY', 24 ) ) ) . 'px;';
	$smb_btt_vars .= '--stmb-tt-radius:' . min( 50, max( 0, (int) $smb_get( $smb_btt, 'radius', 50 ) ) ) . '%;';
	$smb_btt_vars .= '--stmb-tt-color:' . ( $smb_css_color( $smb_get( $smb_btt, 'color', '' ) ) ?: '#ffffff' ) . ';';
	$smb_btt_vars .= '--stmb-tt-bg:' . ( $smb_css_color( $smb_get( $smb_btt, 'bg', '' ) ) ?: '#1e293b' ) . ';';
	$smb_btt_label = trim( (string) $smb_get( $smb_btt, 'label', '' ) );
	$smb_btt_label = '' !== $smb_btt_label ? $smb_btt_label : __( 'Back to top', 'sticky-menu-block' );
	$smb_btt_html  = sprintf(
		'<button type="button" class="stmb-to-top stmb-to-top-%1$s" aria-label="%2$s" title="%2$s" data-after="%3$d" data-smooth="%4$d" style="%5$s" tabindex="-1" aria-hidden="true">%6$s</button>',
		esc_attr( $smb_btt_side ),
		$smb_attr( $smb_btt_label ),
		max( 0, (int) $smb_get( $smb_btt, 'showAfter', 400 ) ),
		false === $smb_get( $smb_btt, 'smooth', true ) ? 0 : 1,
		esc_attr( $smb_btt_vars ),
		$smb_btt_icons[ (string) $smb_get( $smb_btt, 'icon', 'arrow' ) ] ?? $smb_btt_icons['arrow'] // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed SVG.
	);
}
?>
<?php if ( $smb_dismiss_css ) : ?>
<style id="<?php echo esc_attr( $id ); ?>-dismiss"><?php echo wp_strip_all_tags( $smb_dismiss_css ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from validated numbers, colours and keywords above. ?></style>
<?php endif; ?>
<?php if ( $smb_edge_css ) : ?>
<style id="<?php echo esc_attr( $id ); ?>-edge"><?php echo wp_strip_all_tags( $smb_edge_css ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built only from validated numbers/keywords above. ?></style>
<?php endif; ?>
<div 
  <?php echo get_block_wrapper_attributes( $smb_edge_class ? [ 'class' => $smb_edge_class ] : [] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WordPress escapes every attribute in this function. ?> 
  id="<?php echo esc_attr( $id ); ?>" 
  data-attributes="<?php echo $smb_attr( wp_json_encode( $smb_view_data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- esc_attr() in $smb_attr. ?>" 
  
>


	<div class='<?php echo esc_attr( $prefix ); ?>'>
		<?php
		echo $smb_dismiss_btn; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped when built above.
		echo $smb_progress_in; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- F16, escaped when built above.
		// F1 No-Jump engine: inner blocks are output as WordPress rendered them
		// (like core/group does), so forms, sliders, mini-carts etc. keep their
		// markup. The classic engine keeps its existing filtering unchanged.
		if ( 'noJump' === $smb_get( $attributes, 'stickyEngine', 'classic' ) ) {
			echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner blocks HTML, already rendered and sanitised by WordPress.
		} else {
		?>
		<?php echo wp_kses( $content, wp_parse_args( [
			'style' => [],
			'iframe' => [
				'allowfullscreen' => true,
				'allowpaymentrequest' => true,
				'height' => true,
				'loading' => true,
				'name' => true,
				'referrerpolicy' => true,
				'sandbox' => true,
				'src' => true,
				'srcdoc' => true,
				'width' => true,
				'aria-controls' => true,
				'aria-current' => true,
				'aria-describedby' => true,
				'aria-details' => true,
				'aria-expanded' => true,
				'aria-hidden' => true,
				'aria-label' => true,
				'aria-labelledby' => true,
				'aria-live' => true,
				'class' => true,
				'data-*' => true,
				'dir' => true,
				'hidden' => true,
				'id' => true,
				'lang' => true,
				'style' => true,
				'title' => true,
				'role' => true,
				'xml:lang' => true
			],
			'svg' => [
				'xmlns' => [],
				'viewBox' => [],
				'width' => [],
				'height' => [],
				'fill' => [],
				'class' => [],
				'style' => [],
			],
			'g' => [
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'path' => [
				'd' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
				'stroke-width' => []
			],
			'circle' => [
				'cx' => [],
				'cy' => [],
				'r' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'rect' => [
				'x' => [],
				'y' => [],
				'width' => [],
				'height' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'ellipse' => [
				'cx' => [],
				'cy' => [],
				'rx' => [],
				'ry' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'line' => [
				'x1' => [],
				'y1' => [],
				'x2' => [],
				'y2' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'polyline' => [
				'points' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			],
			'polygon' => [
				'points' => [],
				'fill' => [],
				'stroke' => [],
				'class' => [],
				'style' => [],
			]
		], $allowedposttags ) ); ?>
		<?php } ?>
	</div>
</div>
<?php
// F16: fixed page elements sit outside the block, so no sticky transform can
// trap their position:fixed.
echo $smb_progress_pg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped when built above.
echo $smb_btt_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped when built above.
