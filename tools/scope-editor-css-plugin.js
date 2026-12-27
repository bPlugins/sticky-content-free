/**
 * Limits the shared bpl-tools rules in build/index.css to this plugin.
 *
 * index.css is the block's editorStyle, so it loads on every block editor screen, and bpl-tools'
 * Components/style.scss holds rules with generic selectors that reach other plugins and core. bpl-tools is
 * shared and not edited; the emitted file is rewritten instead (as click-to-copy and chart-block do):
 *
 * - `svg.bPlBlockIcon` (icon colour) becomes `svg.smbBlockIcon`, the class of this block's icon (src/utils/icons.js).
 * - `.bPlNowEditing`, `.onSale` and `.edit-post-visual-editor .editor-styles-wrapper` are
 *   dropped: nothing in this plugin uses them, and the last one changed the canvas of every post.
 * - `[data-align=full]` applies to this block only.
 * - `.gap*`, `.mt*`, `.mb*`, `.ml*`, `.mr*` and `.components-button.has-icon .dashicon` apply only inside this
 *   plugin's panels and bpl-tools popovers. `:where()` keeps their specificity.
 */
const postcss = require( 'postcss' );

const INSIDE = ':where(.bPlTabPanel,.smbLayerPanel,.smbDisplayRulesPanel,.bPlDropdownPopover,.bPlColorPopover)';
const DROP = /\.bPlNowEditing\b|\.onSale\b|^\.edit-post-visual-editor \.editor-styles-wrapper$/;
const FULL = /^\.(block-editor-block-list__block|wp-block)\[data-align=['"]?full['"]?\]$/;
const UTILITY = /^\.(gap|mt|mb|ml|mr)\d+$|^\.components-button\.has-icon \.dashicon$/;

const scopeSelector = ( selector ) => {
	const s = selector.trim();
	if ( s.endsWith( 'svg.bPlBlockIcon' ) ) return s.replace( 'bPlBlockIcon', 'smbBlockIcon' );
	if ( DROP.test( s ) ) return null;
	if ( FULL.test( s ) ) return '.wp-block-smb-sticky[data-align=full]';
	return UTILITY.test( s ) ? `${ INSIDE } ${ s }` : s;
};

const scopeCss = ( css ) => {
	const root = postcss.parse( css );
	root.walkRules( ( rule ) => {
		if ( 'atrule' === rule.parent?.type && /keyframes/i.test( rule.parent.name ) ) return;
		const next = [ ...new Set( rule.selectors.map( scopeSelector ).filter( Boolean ) ) ];
		if ( next.length ) rule.selectors = next;
		else rule.remove();
	} );
	return root.toString();
};

class ScopeEditorCssPlugin {
	apply( compiler ) {
		const { Compilation, sources } = compiler.webpack;
		compiler.hooks.thisCompilation.tap( 'ScopeEditorCssPlugin', ( compilation ) => {
			compilation.hooks.processAssets.tap(
				{ name: 'ScopeEditorCssPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE },
				( assets ) => {
					if ( assets[ 'index.css' ] ) {
						const css = assets[ 'index.css' ].source().toString();
						compilation.updateAsset( 'index.css', new sources.RawSource( scopeCss( css ) ) );
					}
				}
			);
		} );
	}
}

module.exports = ScopeEditorCssPlugin;
