/**
 * Classic sticky engine: every block saved before the No-Jump engine existed.
 *
 * Written from Sticky Anything 2.0.1 by Mark Senff (https://github.com/senff/Sticky-Anything), GPL-2.0-or-later,
 * and maintained here as part of this plugin. The behaviour is kept exactly, because existing pages depend on it:
 *  - the element is pinned with position: fixed and a placeholder takes its place in the page;
 *  - it is checked every 10 ms;
 *  - the `sticky-element-*` class names stay, because site CSS may use them. They are aliases: every element also
 *    has the plugin's own `stmb-element-*` class.
 *
 * Needs jQuery, which render.php loads on pages with such a block.
 */
const CHECK_MS = 10;

// Both names of a state, for addClass() and removeClass().
const both = (name) => `sticky-element-${name} stmb-element-${name}`;

// Finds only our own bars: another plugin on the page can use the class names of the original.
// A block whose id is on the page twice (view.js) works alone, so typed markup cannot stop the real bar.
const ALL_BARS = '.wp-block-smb-sticky:not([data-stmb-uid])';
const finder = (scope) => (name) => `${scope} .stmb-element-${name}`;

// Shared by all classic bars on a page, as in the original.
const shared = { styles: {}, inlineStyle: '' };

const readStyles = ($el) => ({
	display: $el.css('display'),
	float: $el.css('float'),
	flex: $el.css('flex'),
	'box-sizing': $el.css('box-sizing'),
	clear: $el.css('clear'),
	overflow: $el.css('overflow'),
	transform: $el.css('transform'),
});

const check = ($, own, original, { top, minScreenWidth, maxScreenWidth, zIndex }) => {
	// The element that holds the place in the page now: the bar itself, or the placeholder while the bar is pinned.
	const $active = $(own('active'));
	const activeOffset = $active.offset();
	if (!activeOffset) {
		return; // The bar was removed from the page.
	}
	const viewport = window.innerWidth;

	if ($(window).scrollTop() >= activeOffset.top - top && viewport >= minScreenWidth && viewport <= maxScreenWidth) {
		const $original = $(own('original'));
		const $placeholder = $(own('placeholder'));
		const left = activeOffset.left;
		const placeholderWidth = $active[0].getBoundingClientRect().width || $active.css('width');
		const placeholderHeight = $active[0].getBoundingClientRect().height || $active.css('height');

		let width = $original.css('width');
		if ('0px' === width) {
			width = $original[0].getBoundingClientRect().width;
		}

		const padding = ['top', 'right', 'bottom', 'left'].map((side) => $original.css(`padding-${side}`)).join(' ');
		const margin = ['top', 'right', 'bottom', 'left'].map((side) => $active.css(`margin-${side}`)).join(' ');

		let placeholderStyle = '';
		Object.keys(original.styles).forEach((name) => {
			placeholderStyle += 'inline' === original.styles[name] ? `${name}:inline-block; ` : `${name}:${original.styles[name]}; `;
		});
		placeholderStyle += `width:${placeholderWidth}px; height:${placeholderHeight}px; margin:${margin};`;

		$original
			.removeClass(both('not-sticky'))
			.addClass(both('sticky'))
			.removeClass(both('active'))
			.css('position', 'fixed')
			.css('left', `${left}px`)
			.css('top', `${top}px`)
			.css('width', width)
			.css('margin-left', 0)
			.css('padding', padding)
			.css('margin-top', 0)
			.css('z-index', zIndex);

		if (!$placeholder.hasClass('sticky-element-active')) {
			$placeholder.addClass(both('active')).attr('style', placeholderStyle);
		}
		return;
	}

	$(own('original'))
		.addClass(both('not-sticky'))
		.removeClass(both('sticky'))
		.addClass(both('active'))
		.attr('style', original.inlineStyle);

	if ($(own('placeholder')).hasClass('sticky-element-active')) {
		$(own('placeholder'))
			.removeClass(both('active'))
			.removeAttr('style')
			.css('width', '0')
			.css('height', '0')
			.css('margin', '0')
			.css('padding', '0');
	}
};

/** Makes the one element that `selector` finds sticky. `scope`: a selector of the one block this bar works in. */
export const initClassic = ($, selector, { top = 0, minScreenWidth = 0, maxScreenWidth = 99999, zIndex = 1, scope = '' } = {}) => {
	const $bar = $(selector);

	if (1 !== $bar.length) {
		return;
	}

	$bar.addClass(both('original')).addClass(both('not-sticky'));

	const own = finder(scope || ALL_BARS);
	const original = scope ? { ...shared } : shared;

	original.styles = readStyles($bar);
	original.inlineStyle = $(own('original')).attr('style') ?? '';

	$(own('original'))
		.addClass(both('active'))
		.before(`<div class="${both('placeholder')}" style="width:0; height:0; margin:0; padding:0; visibility:hidden;"></div>`);

	setInterval(() => check($, own, original, { top, minScreenWidth, maxScreenWidth, zIndex }), CHECK_MS);
};
