/**
 * F2 — Auto Anchor Offset.
 *
 * When a visitor follows a link to a section (#pricing, a table of contents
 * link, ...), the browser stops the target below the sticky bar instead of
 * underneath it. Done with `scroll-padding-top` on <html>, computed from the
 * measured height of every sticky block that has the option on, and kept up
 * to date when a bar changes size, is closed, or is turned off for the device.
 *
 * A scroll-padding-top the theme already sets is respected: the larger of the
 * two values wins, and ours is removed again when nothing needs it.
 */
import { getExtraTop } from './stickyOffset';

const entries = new Set();
let themeValue = null;
let scheduled = false;
let listening = false;
let hashHandled = false;

const readThemeValue = () => {
	if (null !== themeValue) {
		return;
	}
	const v = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
	themeValue = Number.isFinite(v) ? v : 0;
};

const watch = (entry, node) => {
	if (node && entry.ro && !entry.watched.has(node)) {
		entry.watched.add(node);
		entry.ro.observe(node);
	}
};

// Bottom edge (px from the top of the viewport) of the bar once it is stuck.
const getBarBottom = (entry) => {
	const { el, attrs } = entry;

	const minW = parseFloat(attrs.minScreenWidth) || 0;
	const maxW = parseFloat(attrs.maxScreenWidth) || 99999;
	if (window.innerWidth < minW || window.innerWidth > maxW) {
		return 0;
	}
	if (el.classList.contains('stmb-dismissed')) {
		return 0;
	}
	const menu = el.querySelector('.smbStickyMenu');
	watch(entry, menu);
	let height = menu ? menu.getBoundingClientRect().height : 0;
	if (!height) {
		height = entry.lastHeight;
	}
	const top = parseFloat(attrs.topPosition) || 0;

	if (height > 0) {
		entry.lastHeight = height;
	}
	// F3: flexible offset + admin bar move the bar down too.
	return height > 0 ? top + getExtraTop(attrs, el) + height : 0;
};

const update = () => {
	scheduled = false;
	let offset = 0;
	entries.forEach((entry) => {
		const bottom = getBarBottom(entry);
		if (bottom > 0) {
			offset = Math.max(offset, bottom + entry.extra);
		}
	});
	offset = Math.round(offset);

	const html = document.documentElement;
	if (offset > themeValue) {
		html.style.setProperty('scroll-padding-top', `${offset}px`);
	} else {
		html.style.removeProperty('scroll-padding-top');
	}
	return offset;
};

const schedule = () => {
	if (!scheduled) {
		scheduled = true;
		window.requestAnimationFrame(update);
	}
};

// A page opened with #hash was scrolled by the browser before the offset
// existed, so line the target up once more.
const handleInitialHash = () => {
	if (hashHandled) {
		return;
	}
	hashHandled = true;
	if (!window.location.hash || update() <= 0) {
		return;
	}
	let target = null;
	try {
		target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
	} catch (e) {
		target = null;
	}
	if (target) {
		target.scrollIntoView({ block: 'start' });
	}
};

// The jump itself can make a bar stick, and the Classic engine then lifts
// the page by the bar's height - which would put the target back under it.
// Once things settle, line the target up again (only if it is hidden).
const realignTarget = (id) => {
	let target = null;
	try {
		target = id ? document.getElementById(decodeURIComponent(id)) : null;
	} catch (e) {
		target = null;
	}
	if (!target) {
		return;
	}
	const check = () => {
		const offset = update();
		if (offset > 0 && target.getBoundingClientRect().top < offset - 2) {
			target.scrollIntoView({ block: 'start' });
		}
	};
	window.addEventListener('scrollend', check, { once: true });
	setTimeout(check, 150);
	setTimeout(check, 600);
};

const onLinkClick = (e) => {
	const link = e.target?.closest?.('a[href*="#"]');
	if (!link || e.defaultPrevented || link.target === '_blank') {
		return;
	}
	const samePage = link.origin === window.location.origin && link.pathname === window.location.pathname && link.search === window.location.search;
	if (samePage && link.hash.length > 1) {
		realignTarget(link.hash.slice(1));
	}
};

export const registerAnchorOffset = (el, attrs) => {
	const settings = attrs?.anchorOffset || {};
	if (!settings.enabled || !el) {
		return;
	}
	// F7: a bottom bar does not cover headings at the top.
	if ('bottom' === attrs?.stickyEdge?.edge) {
		return;
	}
	readThemeValue();

	const entry = {
		el,
		attrs,
		extra: Math.max(0, parseFloat(settings.extra) || 0),
		lastHeight: 0,
		watched: new Set(),
		ro: 'undefined' !== typeof ResizeObserver ? new ResizeObserver(schedule) : null,
	};
	entries.add(entry);
	watch(entry, el);

	if (!listening) {
		listening = true;
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		document.addEventListener('click', onLinkClick);
		window.addEventListener('hashchange', () => realignTarget(window.location.hash.slice(1)));
		const onLoaded = () => setTimeout(handleInitialHash, 150);
		if ('complete' === document.readyState) {
			onLoaded();
		} else {
			window.addEventListener('load', onLoaded, { once: true });
		}
	}
	schedule();
};
