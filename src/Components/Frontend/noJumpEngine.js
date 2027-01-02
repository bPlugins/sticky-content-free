/**
 * F1 — No-Jump Sticky Engine (Default mode, free).
 *
 * Works directly on the server-rendered markup (nothing is re-created, so
 * scripts of nested blocks keep working) and keeps the page perfectly still:
 *  - "native": CSS position: sticky on the block itself, whenever the parent
 *    layout allows it (no scroll-container ancestor and enough room).
 *  - "fixed":  position: fixed on the content, while the block stays in the
 *    flow as an invisible placeholder that reserves the exact height.
 *  - "off":    outside the Min/Max Screen Width range.
 *
 * Exposes CSS variables for themes:
 *  - --stmb-height        on each block: current height of its sticky content
 *  - --stmb-stack-height  on :root: total height of the elements stuck now
 */

const STUCK_CLASS = 'stmb-is-stuck';
const Z_INDEX = 99;
const SCROLL_CONTAINER_OVERFLOW = ['hidden', 'auto', 'scroll', 'overlay'];

const instances = new Set();

const updateStackHeight = () => {
	let total = 0;
	instances.forEach((inst) => {
		if (inst.isStuck()) {
			total += inst.getHeight();
		}
	});
	document.documentElement.style.setProperty('--stmb-stack-height', `${total}px`);
};

const isScrollContainer = (el) => {
	const cs = getComputedStyle(el);
	return SCROLL_CONTAINER_OVERFLOW.includes(cs.overflowX) || SCROLL_CONTAINER_OVERFLOW.includes(cs.overflowY);
};

// Native sticky only works when no ancestor is a scroll container. <body>'s
// overflow is moved to the viewport while <html> keeps overflow: visible, so
// in that case <body> does not count.
const hasScrollContainerAncestor = (el) => {
	const html = document.documentElement;
	const htmlCs = getComputedStyle(html);
	const htmlVisible = 'visible' === htmlCs.overflowX && 'visible' === htmlCs.overflowY;

	for (let node = el.parentElement; node && node !== html; node = node.parentElement) {
		if (node === document.body && htmlVisible) {
			continue;
		}
		if (isScrollContainer(node)) {
			return true;
		}
	}
	return false;
};

// Room the block has to travel inside its parent before native sticky lets go.
const getRoomInParent = (el) => {
	const parent = el.parentElement;
	if (!parent) {
		return 0;
	}
	const pcs = getComputedStyle(parent);
	const ecs = getComputedStyle(el);
	const parentBottom = parent.getBoundingClientRect().bottom - (parseFloat(pcs.paddingBottom) || 0) - (parseFloat(pcs.borderBottomWidth) || 0);
	const elBottom = el.getBoundingClientRect().bottom + (parseFloat(ecs.marginBottom) || 0);
	return parentBottom - elBottom;
};

export const initNoJump = (blockEl, { top = 0, minScreenWidth = 0, maxScreenWidth = 99999 } = {}) => {
	const content = blockEl.querySelector(':scope > .smbStickyMenu');
	if (!content) {
		return null;
	}

	// `top` may be a number or a function (F3: units, per-device value and
	// admin bar can change with the viewport).
	const getOffset = 'function' === typeof top ? top : () => parseFloat(top) || 0;
	let offset = getOffset();
	const minW = parseFloat(minScreenWidth) || 0;
	const maxW = parseFloat(maxScreenWidth) || 99999;

	let mode = null;
	let stuck = false;
	let height = 0;
	let extraHeight = 0; // block height that is not the content (kept while fixed)
	let reserved = 0; // placeholder height while fixed
	let ticking = false;

	const setStuck = (value) => {
		if (stuck === value) {
			return;
		}
		stuck = value;
		blockEl.classList.toggle(STUCK_CLASS, value);
		updateStackHeight();
	};

	const measure = () => {
		height = Math.round(content.getBoundingClientRect().height);
		blockEl.style.setProperty('--stmb-height', `${height}px`);
		content.style.setProperty('--stmb-height', `${height}px`);
	};

	// --- fixed + placeholder ---------------------------------------------
	const stickFixed = () => {
		const rect = blockEl.getBoundingClientRect();
		extraHeight = Math.max(0, Math.round(rect.height) - height);
		reserved = height + extraHeight;
		blockEl.style.height = `${reserved}px`; // the placeholder
		content.style.position = 'fixed';
		content.style.top = `${offset}px`;
		content.style.left = `${rect.left}px`;
		content.style.width = `${rect.width}px`;
		content.style.zIndex = Z_INDEX;
		content.style.boxSizing = 'border-box';
		setStuck(true);
	};

	const unstickFixed = () => {
		['height'].forEach((p) => blockEl.style.removeProperty(p));
		['position', 'top', 'left', 'width', 'z-index', 'box-sizing'].forEach((p) => content.style.removeProperty(p));
		setStuck(false);
	};

	const alignFixed = () => {
		const rect = blockEl.getBoundingClientRect();
		content.style.left = `${rect.left}px`;
		content.style.width = `${rect.width}px`;
	};

	// --- native sticky ----------------------------------------------------
	const applyNative = () => {
		blockEl.style.position = 'sticky';
		blockEl.style.top = `${offset}px`;
		blockEl.style.zIndex = Z_INDEX;
	};

	const clearNative = () => {
		['position', 'top', 'z-index'].forEach((p) => blockEl.style.removeProperty(p));
	};

	const reset = () => {
		if ('fixed' === mode && stuck) {
			unstickFixed();
		}
		clearNative();
		setStuck(false);
	};

	const chooseMode = () => {
		const vw = window.innerWidth;
		if (vw < minW || vw > maxW) {
			return 'off';
		}
		if (hasScrollContainerAncestor(blockEl)) {
			return 'fixed';
		}
		// Native sticky lets go at the end of the parent; only use it when the
		// parent gives at least one screen of room, otherwise keep it stuck
		// with fixed + placeholder (same reach as the classic engine).
		return getRoomInParent(blockEl) >= window.innerHeight ? 'native' : 'fixed';
	};

	// Inside a closed tab or accordion there is nothing to pin and nothing to measure.
	const isHidden = () => 0 === blockEl.getClientRects().length;
	let wasHidden = false;

	const update = () => {
		ticking = false;
		if (isHidden()) {
			if ('fixed' === mode && stuck) {
				unstickFixed();
			}
			wasHidden = true;
			return;
		}
		if ('fixed' === mode) {
			const placeholderTop = blockEl.getBoundingClientRect().top;
			if (!stuck && placeholderTop <= offset) {
				stickFixed();
			} else if (stuck && placeholderTop > offset) {
				unstickFixed();
			} else if (stuck) {
				alignFixed();
			}
		} else if ('native' === mode) {
			const rect = blockEl.getBoundingClientRect();
			setStuck(Math.abs(rect.top - offset) < 1 && window.scrollY > 0);
		}
	};

	const onScroll = () => {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	};

	const setup = () => {
		reset();
		offset = getOffset();
		// measure in the natural (un-stuck) state
		measure();
		mode = chooseMode();
		blockEl.dataset.stmbEngine = mode;
		if ('native' === mode) {
			applyNative();
		}
		update();
	};

	let resizeTicking = false;
	const onResize = () => {
		if (resizeTicking) {
			return;
		}
		resizeTicking = true;
		window.requestAnimationFrame(() => {
			resizeTicking = false;
			const next = chooseModeAfterReset();
			if (next !== mode || getOffset() !== offset) {
				setup();
			} else if ('fixed' === mode && stuck) {
				alignFixed();
			}
		});
	};

	// The mode is decided on the natural layout, so measure it without our
	// own sticky styles in the way.
	const chooseModeAfterReset = () => {
		const wasStuckFixed = 'fixed' === mode && stuck;
		if ('native' === mode) {
			clearNative();
		}
		if (wasStuckFixed) {
			blockEl.style.removeProperty('height');
			content.style.removeProperty('position');
		}
		const next = chooseMode();
		if ('native' === mode) {
			applyNative();
		}
		if (wasStuckFixed) {
			blockEl.style.height = `${reserved}px`;
			content.style.position = 'fixed';
		}
		return next;
	};

	// Live height: responsive changes, font loading, images, nested blocks.
	if ('undefined' !== typeof ResizeObserver) {
		new ResizeObserver(() => {
			const before = height;
			measure();
			if ('fixed' === mode && stuck) {
				reserved = height + extraHeight;
				blockEl.style.height = `${reserved}px`;
			}
			if (before !== height && stuck) {
				updateStackHeight();
			}
		}).observe(content);
	}

	const instance = {
		isStuck: () => stuck,
		getHeight: () => height,
	};
	instances.add(instance);

	// The tab or accordion was opened: measure and start again.
	if ('undefined' !== typeof ResizeObserver) {
		new ResizeObserver(() => {
			if (wasHidden && !isHidden()) {
				wasHidden = false;
				setup();
			}
		}).observe(blockEl);
	}

	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onResize);

	setup();
	updateStackHeight();

	return instance;
};
