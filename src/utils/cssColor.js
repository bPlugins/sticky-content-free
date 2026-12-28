/** A plain colour (hex, rgb(), hsl()), else the fallback. The same check as $smb_css_color in render.php. */
export const cssColor = (value, fallback = '') =>
	'string' === typeof value && /^(#([\da-f]{3}){1,2}|(rgba?|hsla?)\([\d.,%\s]+\))$/i.test(value.trim()) ? value.trim() : fallback;
