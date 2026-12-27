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

/** A finite number or undefined. */
export const num = value => {
	if ('' === value || null === value || undefined === value) return undefined;
	const n = Number(value);
	return Number.isFinite(n) ? n : undefined;
};
