/**
 * F7 — Bottom Sticky Bar.
 *
 * `stickyEdge` = { edge: 'top'|'bottom', gap, safeArea, reserveSpace }
 *
 * The position itself comes from render.php (server side, no layout shift).
 * A bar on an edge is pinned all the time, so the top-sticky engines are not
 * used for it. Here we only:
 *  - mark the block as being in the sticky state,
 *  - for a bottom bar, reserve its height at the end of the page so the last
 *    content is never hidden behind it.
 */

export const getEdge = (attrs) => {
	const edge = attrs?.stickyEdge?.edge;
	return 'bottom' === edge ? edge : null;
};

const bottomBars = new Set();
let bodyBase = null;
let themeScrollPadding = null;

const updateBodySpace = () => {
	if (null === bodyBase) {
		bodyBase = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
	}
	let space = 0;
	bottomBars.forEach((entry) => {
		space = Math.max(space, entry.space());
	});
	if (space > 0) {
		document.body.style.setProperty('padding-bottom', `${Math.round(bodyBase + space)}px`);
	} else {
		document.body.style.removeProperty('padding-bottom');
	}

	// An element that gets the keyboard focus stops above the bar, not under it. A larger value of the theme stays.
	const html = document.documentElement;
	if (null === themeScrollPadding) {
		themeScrollPadding = parseFloat(getComputedStyle(html).scrollPaddingBottom) || 0;
	}
	if (space > themeScrollPadding) {
		html.style.setProperty('scroll-padding-bottom', `${Math.round(space)}px`);
	} else {
		html.style.removeProperty('scroll-padding-bottom');
	}
};

export const initEdgeSticky = (blockEl, attrs) => {
	const edge = getEdge(attrs);
	if (!edge || !blockEl) {
		return;
	}
	const cfg = attrs.stickyEdge || {};
	const gap = Math.max(0, parseFloat(cfg.gap) || 0);
	blockEl.dataset.stmbEngine = `edge-${edge}`;

	// Pinned on this device? (render.php puts it back in the flow where
	// sticky is switched off.)
	const isPinned = () => !blockEl.classList.contains('stmb-dismissed') && 'fixed' === getComputedStyle(blockEl).position;

	const entry = {
		space: () => (isPinned() ? blockEl.getBoundingClientRect().height + gap : 0),
	};

	const refresh = () => {
		const pinned = isPinned();
		blockEl.classList.toggle('stmb-is-sticky-state', pinned);
		blockEl.classList.toggle('stmb-is-stuck', pinned);
		if (false !== cfg.reserveSpace) {
			updateBodySpace();
		}
	};

	if (false !== cfg.reserveSpace) {
		bottomBars.add(entry);
	}
	refresh();
	window.addEventListener('resize', refresh);
	if ('undefined' !== typeof ResizeObserver) {
		new ResizeObserver(refresh).observe(blockEl);
	}
};
