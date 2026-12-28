/**
 * Google fonts of the layer system, editor side. They follow the "Load Google Fonts" setting
 * (Sticky Content > Help And Demo > Settings), printed as window.stmbGoogleFonts by
 * includes/class-smb-settings.php. Where it is missing, they stay off.
 * Frontend counterpart: StickyMenuBlock_Layers::enqueueFonts() in includes/Layers.php.
 */
const { enabled = false, settingsUrl = '' } = window.stmbGoogleFonts || {};

export const GOOGLE_FONTS = { enabled: true === enabled, settingsUrl };

/** Google Fonts stylesheet URLs for a Typography value: the family (regular) plus the chosen weight/italic,
 * each as its own URL so a variant the font lacks cannot break the others. PHP twin: StickyMenuBlock_Layers::fontUrls(). */
export const fontUrls = typo => {
	const family = typo?.fontFamily;

	if (!family || 'Default' === family || false === typo?.isUploadFont || !/^[A-Za-z][A-Za-z0-9 -]{0,50}$/.test(family)) {
		return [];
	}

	const name = family.split(' ').join('+');
	const variant = String(typo.fontVariant ?? typo.fontWeight ?? 400);
	const weight = Math.min(900, Math.max(100, parseInt(variant, 10) || 400));
	const italic = /i$/.test(variant) || 'italic' === typo.fontStyle;

	const urls = [`https://fonts.googleapis.com/css2?family=${name}&display=swap`];
	if (400 !== weight) urls.push(`https://fonts.googleapis.com/css2?family=${name}:wght@${weight}&display=swap`);
	if (italic) urls.push(`https://fonts.googleapis.com/css2?family=${name}:ital,wght@1,${weight}&display=swap`);

	return urls;
};
