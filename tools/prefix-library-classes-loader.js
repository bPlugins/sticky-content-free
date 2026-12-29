/**
 * Webpack loader (see webpack.config.js): gives the shared bpl-tools classes this plugin's prefix. See library-classes.js.
 */
const { prefixLibraryClasses, prefixGenericClassNames } = require( './library-classes' );

module.exports = function prefixClasses( source ) {
	const out = prefixLibraryClasses( source );

	return /[\\/]bpl-tools[\\/]Components[\\/]/.test( this.resourcePath ) ? prefixGenericClassNames( out ) : out;
};
