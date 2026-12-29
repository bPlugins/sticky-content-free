import { sanitizeCSSValue } from '../../../bpl-tools/utils/common';

/**
 * Whether a saved CSS value ends where it should: every ( and [ is closed, quotes are in pairs and no comment
 * starts. sanitizeCSSValue() leaves these alone, and one open bracket would take the rest of the block's style with it.
 */
export const isClosedCss = (value) => {
	const css = sanitizeCSSValue(value);
	const open = [];
	let quote = '';

	for (const c of css) {
		if (quote) {
			quote = c === quote ? '' : quote;
		} else if ('"' === c || "'" === c) {
			quote = c;
		} else if ('(' === c || '[' === c) {
			open.push(c);
		} else if ((')' === c && '(' !== open.pop()) || (']' === c && '[' !== open.pop())) {
			return false;
		}
	}

	return !quote && !open.length && !css.includes('/*');
};

/** The Background setting without the values that are not closed. All other values stay as saved. */
export const closedBackground = (background) => {
	if (!background || 'object' !== typeof background) return background;

	const next = { ...background };
	['color', 'gradient', 'overlayColor', 'position', 'size', 'repeat', 'attachment'].forEach((key) => {
		if ('string' === typeof next[key] && !isClosedCss(next[key])) next[key] = '';
	});

	// A backslash would escape the closing quote of url(''). In a web address it means "/".
	if ('string' === typeof next.image?.url && next.image.url.includes('\\')) {
		next.image = { ...next.image, url: next.image.url.replace(/\\/g, '/') };
	}

	return next;
};

/** Whether every part of a Padding setting is closed. */
export const isClosedSpace = (space) =>
	['vertical', 'horizontal', 'top', 'right', 'bottom', 'left'].every((key) => 'string' !== typeof space?.[key] || isClosedCss(space[key]));
