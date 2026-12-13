/** Shared helpers for the layer system (editor and frontend). */

/** Entry effects this plugin plays (keyframes in Layers/style.scss). Keep in step with entryEffectOpt in ./options.js. */
export const ENTRY_EFFECTS = ['fadeIn', 'fadeInUp', 'fadeInDown', 'fadeInLeft', 'fadeInRight', 'zoomIn', 'slideInUp', 'slideInDown', 'slideInLeft', 'slideInRight', 'bounceIn', 'flipInX'];

/** Loop effects this plugin plays. Keep in step with loopEffectOpt in ./options.js. */
export const LOOP_EFFECTS = ['pulse', 'bounce'];

/** Only known effect names are used (they become class names); any other saved value is ignored. */
export const isEntryEffect = value => ENTRY_EFFECTS.includes(value);
export const isLoopEffect = value => LOOP_EFFECTS.includes(value);

/** Only safe link protocols and relative URLs; anything else becomes '#'. */
export const sanitizeHref = url => {
	if (!url) return '#';

	const raw = String(url).trim();
	const lowered = raw.toLowerCase();

	if (lowered.startsWith('javascript:') || lowered.startsWith('data:') || lowered.startsWith('vbscript:')) {
		return '#';
	}

	if (lowered.startsWith('http://') || lowered.startsWith('https://') || lowered.startsWith('mailto:') || lowered.startsWith('tel:') || raw.startsWith('/') || raw.startsWith('#')) {
		return raw;
	}

	// "www.example.com" typed without a protocol.
	if (/^www\.[^\s]+$/i.test(raw)) {
		return `https://${raw}`;
	}

	return '#';
};

/** Google Fonts stylesheet URLs for a Typography value: the family (regular) plus the chosen weight/italic,
 * each as its own URL so a variant the font lacks cannot break the others. PHP twin: SMB_Layers::fontUrls(). */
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

/** A finite number or undefined. */
export const num = value => {
	if ('' === value || null === value || undefined === value) return undefined;
	const n = Number(value);
	return Number.isFinite(n) ? n : undefined;
};
