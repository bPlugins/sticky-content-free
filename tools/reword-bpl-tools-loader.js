/**
 * Webpack loader (see webpack.config.js) for a few texts, icons, helpers and one HTML output of bpl-tools.
 *
 * WordPress.org flags "unlock" wording, crowns and padlocks: they suggest that the free plugin holds locked
 * features. The plans are lifetime plans, so renewal and prorating texts do not apply, and an unused helper that
 * fetches a file by URL is left out. bpl-tools is shared by other bPlugins products and is not edited, so this
 * loader changes only these pieces in this plugin's build. When a piece is not found, the build fails.
 */
const icon = ( name ) => new RegExp( `export const ${ name } = <svg[\\s\\S]*?</svg>;?` );

const REWORD = {
	'Admin/Header/Free.js': [
		[ '{upgradeProIcon}', '' ],
		[ "import { upgradeProIcon } from '../utils/icons';", '' ],
	],
	'Admin/Welcome/Overview/Free.js': [
		[ '{crownIcon}', '' ],
		[ '{ crownIcon, arrowRightIcon }', '{ arrowRightIcon }' ],
	],
	// Free users get updates too. App.js gives this page its own text; this is the default behind it.
	'Admin/FeatureCompare/Base.js': [ [ 'every feature, future updates, and priority support', 'every Pro feature and priority support' ] ],
	'Admin/Pricing/Base.js': [
		[ 'chatIcon, lockIcon }', 'chatIcon }' ],
		[ 'icon: lockIcon', 'icon: checkCircleIcon' ],
		[ ' We prorate the difference automatically.', '' ],
		[ /isLifetimeOnly \? (\{\s*q: [\s\S]*?\n\t\t\}) : \{\s*q: [\s\S]*?\n\t\t\}/, '$1' ],
	],
	// The steps are translated, and a translation must not reach the page as raw HTML.
	'Admin/Welcome/GettingStarted/index.js': [
		[ "import { getVideoLink }", "import SafeHTML from '../../../Components/SafeHTML/SafeHTML';\nimport { getVideoLink }" ],
		[ 'const GettingStarted =', "const STEP_TAGS = ['strong', 'code', 'pre'];\n\nconst GettingStarted =" ],
		[ '<p dangerouslySetInnerHTML={{ __html: step.body }} />', "<SafeHTML as='p' tags={STEP_TAGS} html={step.body} />" ],
	],
	// A global custom property name; the stylesheet gets the same one in scope-editor-css-plugin.js.
	'Admin/Demos/index.js': [ [ /'--accent'/g, "'--stmb-accent'" ] ],
	'Admin/utils/icons.js': [ 'crownIcon', 'upgradeProIcon', 'lockIcon', 'keyIcon' ].map( ( name ) => [ icon( name ), '' ] ),
	'utils/icons.js': [ [ icon( 'crownIcon' ), '' ] ],
	// The device names on the buttons. `label` stays English: the editor needs that value.
	'Components/Device/Device.js': [
		[ "import { compose }", "import { __ } from '@wordpress/i18n';\nimport { compose }" ],
		[ 'const Device = ({', "const deviceText = ( name ) => ( { desktop: __( 'Desktop', 'sticky-menu-block' ), tablet: __( 'Tablet', 'sticky-menu-block' ), mobile: __( 'Mobile', 'sticky-menu-block' ) }[ name ] );\n\nconst Device = ({" ],
		[ 'aria-label={label}', 'aria-label={deviceText( name )}' ],
		[ 'title={label}', 'title={deviceText( name )}' ],
	],
	'Components/Notice/index.js': [
		[ /import \{ crownIcon \} from '[^']+';/, '' ],
		[ 'premium: crownIcon', 'premium: null' ],
	],
	'utils/common.js': [ [ 'svgSanitizer = new SVGSanitizer()', 'svgSanitizer = /* @__PURE__ */ new SVGSanitizer()' ], [ /\t\/\/ Sanitize from a File object \/ URL\s*async sanitizeFile\(file\) \{[\s\S]*?\n\t\}\n/, '' ] ],
};

module.exports = function rewordBplTools( source ) {
	const file = this.resourcePath.split( /[\\/]/ ).join( '/' );
	const key = Object.keys( REWORD ).find( ( k ) => file.endsWith( '/bpl-tools/' + k ) );

	return ( REWORD[ key ] || [] ).reduce( ( out, [ from, to ] ) => {
		const next = out.replace( from, to );
		if ( next === out ) {
			throw new Error( `reword-bpl-tools-loader: ${ from } not found in ${ key }` );
		}
		return next;
	}, source.replace( /\r\n/g, '\n' ) );
};
