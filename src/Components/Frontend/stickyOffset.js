/**
 * F3 — Flexible Offsets & Admin-Bar Awareness.
 *
 * `stickyOffset` = { desktop, tablet, mobile, adminBar }
 *  - desktop/tablet/mobile: extra space above the sticky content, in px, rem,
 *    em, vh or % (of the viewport height). Empty tablet/mobile = inherit.
 *  - adminBar: add the WordPress admin bar height for logged-in visitors,
 *    only while that bar is fixed (it scrolls away below 600px).
 *
 * Everything resolves to px, so all engines and the anchor offset use the
 * same number. Blocks without the attribute resolve to 0 (unchanged).
 */
import { MOBILE_BREAKPOINT, TABLET_BREAKPOINT } from '../../utils/data';

export const getAdminBarHeight = () => {
	const bar = document.getElementById('wpadminbar');
	if (!bar) {
		return 0;
	}
	const cs = getComputedStyle(bar);
	if ('fixed' !== cs.position || 'none' === cs.display || 'hidden' === cs.visibility) {
		return 0;
	}
	return Math.round(bar.getBoundingClientRect().height);
};

const getDeviceValue = (offset) => {
	const w = window.innerWidth;
	const { desktop = '', tablet = '', mobile = '' } = offset || {};
	if (w <= MOBILE_BREAKPOINT) {
		return mobile || tablet || desktop;
	}
	if (w <= TABLET_BREAKPOINT) {
		return tablet || desktop;
	}
	return desktop;
};

export const toPx = (value, el) => {
	if (value === undefined || value === null || '' === value) {
		return 0;
	}
	const n = parseFloat(value);
	if (!Number.isFinite(n)) {
		return 0;
	}
	const unit = String(value).trim().replace(/^-?[\d.]+/, '').toLowerCase() || 'px';
	switch (unit) {
		case 'rem':
			return n * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
		case 'em':
			return n * (parseFloat(getComputedStyle(el || document.documentElement).fontSize) || 16);
		case 'vh':
		case '%':
			return (n * window.innerHeight) / 100;
		default:
			return n;
	}
};

// Extra top distance (px) for this block: device offset + admin bar.
export const getExtraTop = (attrs, el) => {
	const offset = attrs?.stickyOffset || {};
	const value = toPx(getDeviceValue(offset), el);
	return Math.max(0, Math.round(value + (offset.adminBar ? getAdminBarHeight() : 0)));
};
