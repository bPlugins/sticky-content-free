const COLOR = /^(#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]{3,20}|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|var)\([-\w#.,%\s/()]+\))$/i;

/** A CSS colour, theme palette values included, else the fallback. The same check as $smb_css_color in render.php. */
export const cssColor = (value, fallback = '') => {
	const v = 'string' === typeof value ? value.trim() : '';

	return COLOR.test(v) && v.split('(').length === v.split(')').length && !/url\s*\(/i.test(v) ? v : fallback;
};
