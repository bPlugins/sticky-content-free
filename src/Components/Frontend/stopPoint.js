/**
 * F4 — End Triggers (Stop Points).
 *
 * `stickyStop` = { at, selector, px, pushUp }
 *  at: 'never' | 'parent' | 'container' | 'element' | 'px' | 'footer'
 *
 * Works on top of both engines (Classic and No-Jump): it
 * never changes the engine's state, it only moves the stuck bar with the CSS
 * `translate` property, which composes with the existing `transform`
 * (Offset X/Y centring) and with the sticky animations.
 *  - pushUp: the bar is pushed up by the stop point and scrolls away with it.
 *  - otherwise the bar is let go (moved out of view) once it reaches the stop.
 * Nothing is moved in the page itself, so there is no layout jump.
 */

import { getStuckBar as getStuckBarOf, setShift, getTotalShiftY } from './barShift';

const FOOTER_SELECTORS = ['footer.wp-block-template-part', 'body footer', '[role="contentinfo"]', '.site-footer', '#colophon'];

const query = (selector) => {
	if (!selector) {
		return null;
	}
	try {
		return document.querySelector(selector);
	} catch (e) {
		return null; // invalid selector
	}
};

const findFooter = () => {
	for (const sel of FOOTER_SELECTORS) {
		const el = query(sel);
		if (el) {
			return el;
		}
	}
	return null;
};

export const initStopPoint = (blockEl, attrs) => {
	const stop = attrs?.stickyStop || {};
	const at = stop.at || 'never';
	if ('never' === at || !blockEl) {
		return;
	}
	const distance = Math.max(0, parseFloat(stop.px) || 0);
	let naturalDocTop = null; // block top in the page while not stuck
	let needMeasure = true; // re-measured after a resize, while not stuck
	let current = null;
	let ticking = false;
	let checkedBar = null; // the stuck bar (or null) at the last check

	const getStuckBar = () => getStuckBarOf(blockEl);

	const clear = () => {
		if (current) {
			setShift(current, 'stop', null);
			blockEl.classList.remove('stmb-is-stopped');
			current = null;
		}
	};

	const shiftBar = (el, value, hide) => {
		if (current && current !== el) {
			clear();
		}
		current = el;
		setShift(el, 'stop', { y: value, hidden: hide });
		blockEl.classList.add('stmb-is-stopped');
	};

	// Where the stop line is, in viewport px (null = not found).
	const getStopLine = (barHeight) => {
		switch (at) {
			case 'parent': {
				const parent = blockEl.parentElement;
				if (!parent) {
					return null;
				}
				const pad = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
				return parent.getBoundingClientRect().bottom - pad;
			}
			case 'container':
				return query(stop.selector)?.getBoundingClientRect().bottom ?? null;
			case 'element':
				return query(stop.selector)?.getBoundingClientRect().top ?? null;
			case 'footer':
				return findFooter()?.getBoundingClientRect().top ?? null;
			case 'px':
				// Stay stuck for `distance` px of scrolling after it sticks.
				return null === naturalDocTop ? null : naturalDocTop + distance + barHeight - window.scrollY;
			default:
				return null;
		}
	};

	const update = () => {
		ticking = false;
		const bar = getStuckBar();
		checkedBar = bar;
		if (!bar) {
			clear();
			if (needMeasure) {
				naturalDocTop = blockEl.getBoundingClientRect().top + window.scrollY;
				needMeasure = false;
			}
			return;
		}

		const rect = bar.getBoundingClientRect();
		// Where the bar is without any feature's shift (F4 or F5).
		const bottom = rect.bottom - getTotalShiftY(bar);
		const line = getStopLine(rect.height);
		if (null === line || bottom <= line) {
			clear();
			return;
		}
		const overflow = bottom - line;
		if (stop.pushUp) {
			shiftBar(bar, -overflow, false);
		} else {
			// Let go: out of view in one step.
			shiftBar(bar, -(bottom + 1), true);
		}
	};

	const schedule = () => {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	};

	// Measure the natural position now, before any engine pins the block.
	if (!getStuckBar()) {
		naturalDocTop = blockEl.getBoundingClientRect().top + window.scrollY;
		needMeasure = false;
	}

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', () => {
		needMeasure = true;
		schedule();
	});
	// Images and fonts above the block move it while the page loads.
	window.addEventListener('load', () => {
		needMeasure = true;
		schedule();
	});
	// An engine can pin the bar after the check for that scroll has run (Classic does it on a timer). When the page
	// jumped past the stop there may be no other scroll, so check again as soon as the bar is pinned or let go.
	if ('undefined' !== typeof MutationObserver) {
		new MutationObserver(() => {
			if (getStuckBar() !== checkedBar) {
				schedule();
			}
		}).observe(blockEl, { attributes: true, attributeFilter: ['class'], subtree: true });
	}
	// The engines render/pin asynchronously; check again once they have.
	setTimeout(schedule, 0);
	setTimeout(schedule, 300);
};
