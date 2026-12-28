/**
 * Limits the shared bpl-tools rules in build/index.css and build/admin-dashboard.css to this plugin.
 *
 * index.css is the block's editorStyle, so it loads on every block editor screen, and bpl-tools'
 * Components/style.scss holds rules with generic selectors that reach other plugins and core. bpl-tools is
 * shared and not edited; the emitted file is rewritten instead (as click-to-copy and chart-block do):
 *
 * - `svg.bPlBlockIcon` (icon colour) becomes `svg.stmbBlockIcon`, the class of this block's icon (src/utils/icons.js).
 * - `.bPlNowEditing`, `.onSale` and `.edit-post-visual-editor .editor-styles-wrapper` are
 *   dropped: nothing in this plugin uses them, and the last one changed the canvas of every post.
 * - `[data-align=full]` applies to this block only.
 * - `.gap*`, `.mt*`, `.mb*`, `.ml*`, `.mr*` and `.components-button.has-icon .dashicon` apply only inside this
 *   plugin's panels and bpl-tools popovers. `:where()` keeps their specificity.
 *
 * In both files:
 *
 * - rules for bpl-tools components that this plugin does not use (DEAD) are dropped.
 * - keyframes nobody uses are dropped, the others get this plugin's prefix, and `--bpl-dashboard-*` becomes
 *   `--stmb-dashboard-*` (`--accent` becomes `--stmb-accent`): these names are global and other bPlugins products
 *   use the same ones.
 *
 * In index.css the classes of the bpl-tools components get this plugin's prefix. See library-classes.js.
 */
const postcss = require( 'postcss' );
const { prefixLibraryClasses } = require( './library-classes' );

const INSIDE = ':where(.bPlTabPanel,.stmbLayerPanel,.bPlDropdownPopover)';
const DROP = /\.bPlNowEditing\b|\.onSale\b|^\.edit-post-visual-editor \.editor-styles-wrapper$/;
const FULL = /^\.(block-editor-block-list__block|wp-block)\[data-align=['"]?full['"]?\]$/;
const UTILITY = /^\.(gap|mt|mb|ml|mr)\d+$|^\.components-button\.has-icon \.dashicon$/;

const DEAD = {
	'index.css': /\.(components-(toggle-group-control|datetime|form-token-field)|CalendarDay|DayPicker|bPl(ColorPopover|MediaArea|MediaPlaceholder|UrlInput|AutoTab|Toolbar|CustomPopover)|bpl(ItemTitle|MediaAreaErrorMessage)|mediaAreaContainer|addItem|itemAction|duplicateItem|removeItem|rateUs)/,
	'admin-dashboard.css': /\.(bPlVideoModal|bPlDashboard(Container|Buttons|DemosGallery|PricingLoading|FeatureCompareLoading)\b|pricing(LoadingSpinner|License|MultiPlanFeatures|FeatureCheck)|fcSpinner|dangerZone|dangerBadge|isArmed|cleanup(Label|List|Dot)|settings(Status|Warn|Confirm|CardBody)|confirm(Backdrop|Content|Icon|Close|Body|Callout|Field|Cancel|Action))/,
};

const scopeSelector = ( selector ) => {
	const s = selector.trim();
	if ( s.endsWith( 'svg.bPlBlockIcon' ) ) return s.replace( 'bPlBlockIcon', 'stmbBlockIcon' );
	if ( DROP.test( s ) ) return null;
	if ( FULL.test( s ) ) return '.wp-block-smb-sticky[data-align=full]';
	return UTILITY.test( s ) ? `${ INSIDE } ${ s }` : s;
};

const isKeyframes = ( node ) => 'atrule' === node?.type && /keyframes$/i.test( node.name );

/** Drops the DEAD rules and unused keyframes, and prefixes the global names that are left. */
const cleanCss = ( css, file ) => {
	const root = postcss.parse( css );
	root.walkRules( ( rule ) => {
		if ( isKeyframes( rule.parent ) ) return;
		const next = rule.selectors.filter( ( s ) => ! DEAD[ file ].test( s ) );
		if ( ! next.length ) rule.remove();
		else if ( next.length < rule.selectors.length ) rule.selectors = next;
	} );
	root.walkAtRules( ( atRule ) => {
		if ( atRule.nodes && ! atRule.nodes.length ) atRule.remove();
	} );

	const names = new Set();
	root.walkAtRules( ( atRule ) => {
		if ( isKeyframes( atRule ) ) names.add( atRule.params );
	} );
	const used = new Set();
	root.walkDecls( /^(-webkit-)?animation(-name)?$/, ( decl ) => {
		decl.value = decl.value.replace( /[\w-]+/g, ( word ) => {
			if ( ! names.has( word ) ) return word;
			used.add( word );
			return `stmb-${ word }`;
		} );
	} );
	root.walkAtRules( ( atRule ) => {
		if ( ! isKeyframes( atRule ) ) return;
		if ( used.has( atRule.params ) ) atRule.params = `stmb-${ atRule.params }`;
		else atRule.remove();
	} );
	return root.toString().replace( /--bpl-dashboard-/g, '--stmb-dashboard-' ).replace( /--accent\b/g, '--stmb-accent' );
};

const scopeCss = ( css ) => {
	const root = postcss.parse( css );
	root.walkRules( ( rule ) => {
		if ( isKeyframes( rule.parent ) ) return;
		const next = [ ...new Set( rule.selectors.map( scopeSelector ).filter( Boolean ) ) ];
		if ( next.length ) rule.selectors = next;
		else rule.remove();
	} );

	const out = prefixLibraryClasses( root.toString() );
	const left = out.match( /\.bpl[A-Z]?[\w-]*/gi );
	if ( left ) {
		throw new Error( `scope-editor-css-plugin: add to library-classes.js: ${ [ ...new Set( left ) ].join( ', ' ) }` );
	}
	return out;
};

class ScopeEditorCssPlugin {
	apply( compiler ) {
		const { Compilation, sources } = compiler.webpack;
		compiler.hooks.thisCompilation.tap( 'ScopeEditorCssPlugin', ( compilation ) => {
			compilation.hooks.processAssets.tap(
				{ name: 'ScopeEditorCssPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE },
				( assets ) => {
					Object.keys( DEAD ).filter( ( file ) => assets[ file ] ).forEach( ( file ) => {
						const css = cleanCss( assets[ file ].source().toString(), file );
						compilation.updateAsset( file, new sources.RawSource( 'index.css' === file ? scopeCss( css ) : css ) );
					} );
				}
			);
		} );
	}
}

module.exports = ScopeEditorCssPlugin;
