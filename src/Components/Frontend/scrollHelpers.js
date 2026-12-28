/**
 * F16 — Scroll Progress Bar & Back-to-Top (free).
 *
 * `scrollProgress` = { enabled, position: 'barTop'|'barBottom'|'pageTop'|'pageBottom',
 *                      color, track, thickness }
 * `backToTop`      = { enabled, showAfter, icon, side, size, offsetX, offsetY,
 *                      color, bg, radius, smooth, label }
 *
 * The markup comes from render.php. The progress fill is a CSS scroll-driven
 * animation where the browser supports it (style.scss); everywhere else this
 * file writes the page progress into --stmb-progress on <html>.
 * One delegated setup for the whole page, so it also works for the copy of
 * the content the Advanced engine renders.
 */

let started = false;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const initScrollHelpers = () => {
	if (started) return;
	const hasProgress = !!document.querySelector('.stmb-progress');
	const buttons = [...document.querySelectorAll('.stmb-to-top')];
	if (!hasProgress && !buttons.length) return;
	started = true;

	const root = document.documentElement;
	const cssDriven = !!window.CSS?.supports?.('animation-timeline: scroll()');
	// One back-to-top button per page, even when several blocks ask for it.
	buttons.slice(1).forEach((b) => b.remove());
	const btn = buttons[0] || null;
	const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

	const progress = () => {
		const max = root.scrollHeight - window.innerHeight;
		return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
	};

	let shown = null;
	let ticking = false;
	const update = () => {
		ticking = false;
		if (hasProgress && !cssDriven) {
			root.style.setProperty('--stmb-progress', progress().toFixed(4));
		}
		if (btn) {
			const show = window.scrollY > (parseInt(btn.dataset.after, 10) || 0);
			if (show !== shown) {
				shown = show;
				btn.classList.toggle('stmb-to-top-show', show);
				// Hidden button = not reachable by keyboard / screen readers.
				btn.setAttribute('aria-hidden', show ? 'false' : 'true');
				btn.tabIndex = show ? 0 : -1;
			}
		}
	};
	const schedule = () => {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	};
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	if ('undefined' !== typeof ResizeObserver) {
		new ResizeObserver(schedule).observe(document.body);
	}
	update();

	if (btn) {
		btn.addEventListener('click', (e) => {
			e.preventDefault();
			const smooth = '1' === btn.dataset.smooth && !reduceMotion?.matches;
			const hadFocus = document.activeElement === btn;
			window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
			// Keyboard users continue from the top of the page.
			if (hadFocus) {
				const first = [...document.querySelectorAll(FOCUSABLE)].find(
					(el) => el !== btn && el.offsetParent !== null
				);
				(first || document.body).focus({ preventScroll: true });
			}
		});
	}
};
