/**
 * F9 — Sticky Sidebar Mode.
 *
 * `sidebarMode` = { enabled, bottomGap }
 *
 * The block sticks inside its parent column (native CSS sticky) and is let
 * go at the end of the column. A sidebar taller than the screen scrolls
 * inside itself.
 *
 * Uses Top Position + the F3 top offset (getExtraTop).
 */
import { getExtraTop } from './stickyOffset';

export const isSidebar = (attrs) => !!attrs?.sidebarMode?.enabled;

const allowedHere = (attrs) => {
	const w = window.innerWidth;
	const min = parseFloat(attrs?.minScreenWidth) || 0;
	const max = parseFloat(attrs?.maxScreenWidth) || 99999;
	return w >= min && w <= max;
};

export const initSidebar = (blockEl, attrs) => {
	const cfg = attrs.sidebarMode || {};
	const bottomGap = Math.max(0, parseFloat(cfg.bottomGap) || 0);
	const getTop = () => (parseFloat(attrs.topPosition) || 0) + getExtraTop(attrs, blockEl);
	blockEl.dataset.stmbEngine = 'sidebar';

	let ticking = false;

	const clear = () => {
		['position', 'top', 'max-height', 'overflow-y', 'align-self', 'z-index'].forEach((p) => blockEl.style.removeProperty(p));
		blockEl.classList.remove('stmb-is-stuck', 'stmb-is-sticky-state');
	};

	const update = () => {
		ticking = false;
		if (!allowedHere(attrs)) {
			clear();
			return;
		}
		const top = getTop();
		blockEl.style.position = 'sticky';
		blockEl.style.alignSelf = 'flex-start'; // stretch would leave no room to stick
		blockEl.style.zIndex = blockEl.style.zIndex || '5';
		blockEl.style.maxHeight = `calc(100vh - ${top + bottomGap}px)`;
		blockEl.style.overflowY = 'auto';
		blockEl.style.top = `${Math.round(top)}px`;

		const stuck = window.scrollY > 0 && Math.abs(blockEl.getBoundingClientRect().top - top) < 1.5;
		blockEl.classList.toggle('stmb-is-stuck', stuck);
		blockEl.classList.toggle('stmb-is-sticky-state', stuck);
	};

	const schedule = () => {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	};
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	update();
};
