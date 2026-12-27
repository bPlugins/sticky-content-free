/**
 * Webpack loader (see webpack.config.js) for a few upgrade texts and icons of bpl-tools.
 *
 * WordPress.org flags "unlock" wording, crowns and padlocks: they suggest that the free plugin holds locked
 * features. bpl-tools is shared by other bPlugins products and is not edited, so this loader changes only
 * these pieces in this plugin's build. When bpl-tools changes and a piece is not found, the build fails.
 */
const REWORD = {
	'ProControls/AdvertiseCard/index.js': [
		[ "'Remove barriers and unlock premium features.'", "'More sticky options and controls in Sticky Content Pro.'" ],
	],
	'Admin/Header/Free.js': [
		[ '{upgradeProIcon}', '' ],
		[ "import { upgradeProIcon } from '../utils/icons';", '' ],
	],
	'Admin/Welcome/Overview/Free.js': [
		[ '{crownIcon}', '' ],
		[ '{ crownIcon, arrowRightIcon }', '{ arrowRightIcon }' ],
	],
};

module.exports = function rewordBplTools( source ) {
	const file = this.resourcePath.split( /[\\/]/ ).join( '/' );
	const key = Object.keys( REWORD ).find( ( k ) => file.endsWith( '/bpl-tools/' + k ) );

	return ( REWORD[ key ] || [] ).reduce( ( out, [ from, to ] ) => {
		if ( ! out.includes( from ) ) {
			throw new Error( `reword-bpl-tools-loader: ${ from } not found in ${ key }` );
		}
		return out.split( from ).join( to );
	}, source );
};
