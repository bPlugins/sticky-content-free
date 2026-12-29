/**
 * CSS classes of the bpl-tools editor components in this plugin's build. Other bPlugins blocks ship the same
 * components, and each plugin's rules would restyle the panels of the others. The build gives these classes this
 * plugin's prefix, in the script (prefix-library-classes-loader.js) and in the style (scope-editor-css-plugin.js).
 * bpl-tools is shared and not edited. The build fails when index.css holds a bpl-tools class that is not listed.
 */
const LIBRARY_CLASSES = [
	'bPlBtnGroup', 'bPlColor', 'bPlColorActive', 'bPlColorButton', 'bPlColorButtonContainer', 'bPlColorCustomize',
	'bPlColorGroup', 'bPlColorGroupHead', 'bPlColorPalette', 'bPlColorTabs', 'bPlDeviceControl', 'bPlDeviceControlList',
	'bPlDeviceControlVertical', 'bPlDropdown', 'bPlDropdownContainer', 'bPlDropdownPopover', 'bPlHelpPanel',
	'bPlInlineMediaUpload', 'bPlInspectorInfo', 'bPlLabel', 'bPlPanelBody', 'bPlResetVal', 'bPlSpaceControl',
	'bPlTabPanel', 'bPlThemeColors', 'bPlTypoFont', 'bPlTypoFontLists', 'bPlTypoFontNote', 'bPlTypoFontSelect',
	'bPlTypoFontTitle',
];

/**
 * Class names of the same components that say nothing about whose they are. In the script they are changed only
 * inside a className. The build fails when index.js uses a spacing class (mt20, gap10…) that is not listed.
 */
const GENERIC_CLASSES = [
	'mt5', 'mt10', 'mt15', 'mt20', 'mb5',
	'helpItems', 'twoColumn', 'fourColumn', 'side2', 'scrollIcon', 'sideScrollIcon', 'bDevice', 'bDevicePopup', 'iconButton',
];

const SPACING = /^(gap|mt|mb|ml|mr)\d+$/;

const PATTERN = new RegExp( `(?<![\\w-])(${ LIBRARY_CLASSES.join( '|' ) })(?![\\w-])`, 'g' );

const prefixLibraryClasses = ( source ) => source.replace( PATTERN, 'stmb-$1' );

/** `.mt20` in a selector becomes `.stmb-mt20`. */
const prefixGenericSelector = ( selector ) =>
	selector.replace( /\.([A-Za-z][\w-]*)/g, ( all, name ) => GENERIC_CLASSES.includes( name ) ? `.stmb-${ name }` : all );

/** className='mt20 mb5' in a component becomes className='stmb-mt20 stmb-mb5'. */
const prefixGenericClassNames = ( source ) =>
	source.replace( /(\bclassName\s*=\s*\{?\s*)(['"`])([^'"`]*)\2/g, ( all, start, quote, value ) => start + quote + value.replace( /[^\s]+/g, ( name ) => GENERIC_CLASSES.includes( name ) ? `stmb-${ name }` : name ) + quote );

module.exports = { SPACING, prefixLibraryClasses, prefixGenericSelector, prefixGenericClassNames };
