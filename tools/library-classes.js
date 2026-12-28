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

const PATTERN = new RegExp( `(?<![\\w-])(${ LIBRARY_CLASSES.join( '|' ) })(?![\\w-])`, 'g' );

const prefixLibraryClasses = ( source ) => source.replace( PATTERN, 'stmb-$1' );

module.exports = { prefixLibraryClasses };
