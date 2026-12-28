/**
 * F11 — Accessible Close Button.
 *
 * `dismiss` = { enabled, label, icon, size, color, position }
 *
 * The <button class="stmb-dismiss"> is rendered by render.php inside the
 * block's content, so it is in the page before any script runs.
 * Real button (aria-label, focus ring, Enter/Space, Esc inside the bar);
 * the bar stays closed for this page view.
 */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Keyboard users would lose their place when the focused bar disappears:
// move focus to the next focusable element after the bar.
const moveFocusAfter = (blockEl) => {
	const all = [...document.querySelectorAll(FOCUSABLE)];
	const next = all.find(
		(el) =>
			!blockEl.contains(el) &&
			blockEl.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING &&
			el.offsetParent !== null
	);
	if (next) {
		next.focus({ preventScroll: true });
	} else {
		document.body.setAttribute('tabindex', '-1');
		document.body.focus({ preventScroll: true });
		document.body.removeAttribute('tabindex');
	}
};

const dismissBlock = (blockEl, btn) => {
	if (!blockEl || blockEl.classList.contains('stmb-dismissed')) return;
	const hadFocus = blockEl.contains(document.activeElement) || btn === document.activeElement;
	blockEl.classList.add('stmb-dismissed');
	if (hadFocus) moveFocusAfter(blockEl);
	blockEl.dispatchEvent(new CustomEvent('stmb:dismiss', { bubbles: true }));
	// let the anchor offset, bottom-bar space etc. recalculate
	window.dispatchEvent(new Event('resize'));
	window.dispatchEvent(new Event('scroll'));
};

const blockOf = (el) => el?.closest?.('.wp-block-smb-sticky');

let listening = false;
export const initDismiss = () => {
	if (listening) return;
	listening = true;

	document.addEventListener('click', (e) => {
		const btn = e.target.closest?.('.stmb-dismiss');
		if (!btn) return;
		e.preventDefault();
		e.stopPropagation();
		dismissBlock(blockOf(btn), btn);
	});

	// Esc closes the bar the keyboard focus is in.
	document.addEventListener('keydown', (e) => {
		if ('Escape' !== e.key) return;
		const blockEl = blockOf(document.activeElement);
		const btn = blockEl?.querySelector('.stmb-dismiss');
		if (btn && blockOf(btn) === blockEl) {
			dismissBlock(blockEl, btn);
		}
	});
};
