/**
 * Shared helpers for features that move the pinned bar (F4 stop points,
 * F5 smart header). Each feature registers its own shift under a key; the
 * shifts are added up, so the features never overwrite each other.
 *
 * Uses the CSS `translate` / `opacity` / `visibility` properties only, which
 * compose with the `transform` used for Offset X/Y and with the animations.
 */

// The element that is pinned right now (or null) for a block.
export const getStuckBar = (blockEl) => {
	const menu = blockEl.querySelector('.smbStickyMenu');
	if (!menu) {
		return null;
	}
	const fixed = 'fixed' === getComputedStyle(menu).position;
	return fixed || blockEl.classList.contains('stmb-is-stuck') ? menu : null;
};

const apply = (el) => {
	const shifts = el.__stmbShifts || {};
	let y = 0;
	let hidden = false;
	let opacity = 1;
	Object.values(shifts).forEach((s) => {
		y += s.y || 0;
		hidden = hidden || !!s.hidden;
		if (null !== s.opacity && undefined !== s.opacity) {
			opacity = Math.min(opacity, s.opacity);
		}
	});

	if (y) {
		el.style.setProperty('translate', `0 ${y}px`);
	} else {
		el.style.removeProperty('translate');
	}
	if (hidden) {
		el.style.setProperty('visibility', 'hidden');
	} else {
		el.style.removeProperty('visibility');
	}
	if (opacity < 1) {
		el.style.setProperty('opacity', String(opacity));
	} else {
		el.style.removeProperty('opacity');
	}
};

// shift = { y, hidden, opacity } or null to remove this feature's shift.
export const setShift = (el, key, shift) => {
	if (!el) {
		return;
	}
	el.__stmbShifts = el.__stmbShifts || {};
	if (shift) {
		el.__stmbShifts[key] = shift;
	} else {
		delete el.__stmbShifts[key];
	}
	apply(el);
};

export const getShift = (el, key) => el?.__stmbShifts?.[key] || null;

// Total vertical shift currently applied by all features.
export const getTotalShiftY = (el) =>
	Object.values(el?.__stmbShifts || {}).reduce((sum, s) => sum + (s.y || 0), 0);
