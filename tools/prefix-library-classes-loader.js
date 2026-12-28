/** Webpack loader (see webpack.config.js): gives the shared bpl-tools classes this plugin's prefix. See library-classes.js. */
const { prefixLibraryClasses } = require( './library-classes' );

module.exports = ( source ) => prefixLibraryClasses( source );
