/**
 * Frontend runtime for layer settings saved by Layers/layerProps.js.
 *
 * Started by src/view.js (initLayers) at the end of its DOMContentLoaded handler.
 * Entry animations play once, when the layer scrolls into view; a loop (if any) starts when the entry ends.
 * Only the effects this plugin knows are played: any other saved value is ignored and the block simply shows.
 */
import { isEntryEffect, isLoopEffect, sanitizeHref } from './utils';

const SECTION = '.wp-block-smb-sticky';
/** Classes this script adds. The editor saves a loop without an entry under other names, see layerProps.js. */
const ANIMATED = 'smbl-anim';
const READY = 'smbl-anim-ready';
const PENDING = 'smbl-anim-pending';

const prefersReducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Layers that belong to this Sticky Content block, not to one nested inside it. */
const ownLayers = (section, selector) => [...section.querySelectorAll(selector)].filter(el => el.closest(SECTION) === section);

const removeAnimationClasses = el => {
	[...el.classList]
		.filter(name => ANIMATED === name || name.startsWith(`${ANIMATED}--`))
		.forEach(name => el.classList.remove(name));
	el.classList.remove('smbl-loop');
};

/** Starts the loop animation once the entry is done (both need `animation-name` on the element). */
const startLoop = el => {
	const loop = el.dataset.smblLoop;
	if (!isLoopEffect(loop)) return;
	el.classList.add(ANIMATED, 'smbl-loop', `${ANIMATED}--${loop}`);
};

/** Plays the entry once, then the loop. */
const playEntry = el => {
	if (el._smblPlayed) return;
	el._smblPlayed = true;

	const effect = el.dataset.smblEntry;

	removeAnimationClasses(el);
	void el.offsetWidth;
	el.classList.remove(PENDING);
	el.classList.add(ANIMATED, `${ANIMATED}--${effect}`);

	const onEnd = e => {
		if (e.target !== el) return;
		el.removeEventListener('animationend', onEnd);
		removeAnimationClasses(el);
		startLoop(el);
	};
	el.addEventListener('animationend', onEnd);
};

/* ---------- Click actions ---------- */

// Elements with a use of their own keep it. A button without a link (core/button) has none.
const OWN_USE = 'a[href], input, textarea, select, option, label, summary, button:not(.wp-block-button__link), form button, video[controls], audio[controls], [contenteditable]';

const onClick = e => {
	const el = e.target.closest?.('[data-smbl-click]');
	if (!el || !el.closest(SECTION)) return;

	const own = e.target.closest(OWN_USE);
	if (own && el !== own && el.contains(own)) return;

	const action = el.dataset.smblClick;

	if ('url' === action && el.dataset.smblClickUrl) {
		const href = sanitizeHref(el.dataset.smblClickUrl);
		if ('#' === href) return;
		if ('true' === el.dataset.smblClickNewtab) {
			window.open(href, '_blank', 'noopener,noreferrer');
		} else {
			window.location.href = href;
		}
		return;
	}

	if ('scroll' === action && el.dataset.smblClickSelector) {
		try {
			document.querySelector(el.dataset.smblClickSelector)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
		} catch (err) {
			// A hand-typed selector may be invalid.
		}
	}
};

const onKey = e => {
	if (('Enter' === e.key || ' ' === e.key) && e.target.matches?.('[data-smbl-click]') && !e.target.matches('a[href], button')) {
		e.preventDefault();
		onClick(e);
	}
};

/* ---------- Boot ---------- */

const LAYER_SELECTOR = '[data-smbl-entry], [data-smbl-click]';
const VISIBLE_RATIO = 0.1;

/**
 * Sets up the layers of one Sticky Content block that were not set up yet. Safe to call again: the Advanced
 * engine renders the content with React (a copy of the saved HTML, or the original nodes moved in), so
 * layers can appear after the first scan.
 */
const scanSection = (section, observer) => {
	const take = (selector, key) => ownLayers(section, selector).filter(el => {
		if (el[key]) return false;
		el[key] = true;
		return true;
	});

	// Unknown effects (e.g. saved by another edition of the plugin) are left alone: the block just shows.
	const entries = take('[data-smbl-entry]', '_smblEntryInit').filter(el => isEntryEffect(el.dataset.smblEntry));

	// Keyboard reach for click layers that are not already links or buttons.
	take('[data-smbl-click]', '_smblClickInit').forEach(el => {
		if (el.matches('a[href], button') || el.querySelector('a[href], button')) return;
		el.setAttribute('role', 'button');
		el.setAttribute('tabindex', '0');
	});

	if (!entries.length || prefersReducedMotion()) return; // Reduced motion: content stays visible and still.

	section.classList.add(READY);
	entries.forEach(el => {
		el.classList.add(PENDING);
		// Each layer is watched on its own (not the whole block): a pinned bar stays on screen while the
		// block's place in the page scrolls away, and a bottom bar sits at the very edge of the viewport.
		observer.observe(el);
	});
};

const onIntersect = (changes, observer) => {
	changes.forEach(({ target: el, isIntersecting, intersectionRatio, boundingClientRect }) => {
		// A block taller than ten screens never shows a tenth of itself: there any part in view counts.
		if (isIntersecting && (intersectionRatio >= VISIBLE_RATIO || boundingClientRect.height * VISIBLE_RATIO > window.innerHeight)) {
			observer.unobserve(el);
			playEntry(el);
		}
	});
};

/** Re-scans a block when layer elements are added to it later (React render of the Advanced engine). */
const watchSection = (section, observer) => {
	if (section._smblWatched || !('MutationObserver' in window)) return;
	section._smblWatched = true;

	let frame = 0;
	new MutationObserver(records => {
		const added = records.some(r => [...r.addedNodes].some(n => 1 === n.nodeType && (n.matches(LAYER_SELECTOR) || n.querySelector(LAYER_SELECTOR))));
		if (!added || frame) return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			scanSection(section, observer);
		});
	}).observe(section, { childList: true, subtree: true });
};

let sharedObserver = null;

/**
 * Called by src/view.js once its engines have taken their copy of each block's HTML (so the copy is the
 * saved markup, never one this runtime already changed). Only acts on blocks that carry layer settings.
 */
export const initLayers = () => {
	const sections = [...document.querySelectorAll(SECTION)];
	if (!sections.length) return;

	if (!document.documentElement._smblClickBound) {
		document.documentElement._smblClickBound = true;
		document.addEventListener('click', onClick);
		document.addEventListener('keydown', onKey);
	}

	if (!('IntersectionObserver' in window)) {
		// Without the observer nothing is ever hidden, so content simply shows.
		return;
	}

	sharedObserver = sharedObserver || new IntersectionObserver(onIntersect, { threshold: [0, VISIBLE_RATIO] });
	sections.forEach(section => {
		scanSection(section, sharedObserver);
		watchSection(section, sharedObserver);
	});
};
