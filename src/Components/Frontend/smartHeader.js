/**
 * F5 — Smart Header (Show on Scroll Up).
 *
 * `smartHeader` = { enabled }
 *  Hides the pinned bar while scrolling down and brings it back as soon as
 *  the visitor scrolls up; always visible near the top (it is only ever
 *  hidden while pinned). Slides out and in (0.3s).
 *
 * Works on top of both engines via the shared bar shift (no layout change).
 */
import { getStuckBar, setShift, getShift, getTotalShiftY } from './barShift';

const JITTER = 4; // px of movement ignored, so tiny scroll noise does nothing
const SPEED = 0.3; // seconds

export const initSmartHeader = (blockEl, attrs) => {
	const sh = attrs?.smartHeader || {};
	if (!sh.enabled || !blockEl) {
		return;
	}

	let current = null;
	let isHidden = false;
	let lastY = window.scrollY;
	let travel = 0; // distance scrolled in the current direction
	let ticking = false;
	let timer = null;

	const withTransition = (el, fn) => {
		el.style.setProperty('transition', `translate ${SPEED}s ease, opacity ${SPEED}s ease`);
		fn();
		clearTimeout(timer);
		// Only animate our own toggle - other features (stop points) track
		// the scroll and must not lag behind.
		timer = setTimeout(() => {
			el.style.removeProperty('transition');
			if (isHidden) {
				const s = getShift(el, 'smart');
				if (s) setShift(el, 'smart', { ...s, hidden: true });
			}
		}, SPEED * 1000 + 30);
	};

	const hide = (bar) => {
		const rect = bar.getBoundingClientRect();
		// Where the bar sits without any feature's shift.
		const naturalBottom = rect.bottom - getTotalShiftY(bar);
		isHidden = true;
		blockEl.classList.add('stmb-is-hidden');
		// Slide fully out above the screen (any top offset included).
		withTransition(bar, () => setShift(bar, 'smart', { y: -(Math.max(naturalBottom, rect.height) + 2), hidden: false }));
	};

	const show = (bar, instant = false) => {
		if (!isHidden) {
			return;
		}
		isHidden = false;
		blockEl.classList.remove('stmb-is-hidden');
		const reset = () => setShift(bar, 'smart', null);
		if (instant) {
			clearTimeout(timer);
			bar.style.removeProperty('transition');
			reset();
		} else {
			// make it visible first, then animate back in
			const s = getShift(bar, 'smart');
			if (s) setShift(bar, 'smart', { ...s, hidden: false });
			withTransition(bar, reset);
		}
	};

	const update = () => {
		ticking = false;
		const y = window.scrollY;
		const delta = y - lastY;
		lastY = y;

		const bar = getStuckBar(blockEl);
		if (bar !== current) {
			// Not pinned any more (or a different element): always visible.
			if (current) {
				const prev = current;
				isHidden = true;
				show(prev, true);
			}
			current = bar;
			travel = 0;
			// Just pinned: start counting from here, so the scroll that made it
			// stick does not hide it straight away (same for both engines).
			return;
		}
		if (!bar || !delta) {
			return;
		}
		travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;

		if (travel > 0 && !isHidden && travel > JITTER) {
			hide(bar);
		} else if (travel < 0 && isHidden && -travel > JITTER) {
			show(bar);
		}
	};

	const schedule = () => {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	};

	window.addEventListener('scroll', schedule, { passive: true });
	// Keyboard users tabbing into a hidden bar get it back.
	blockEl.addEventListener('focusin', () => current && show(current));
};
