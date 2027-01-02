import { isEntryEffect, isLoopEffect, num, sanitizeHref } from './utils';

/** Nothing set on this layer, so its block must save exactly what it always did. */
export const isEmptyLayer = layer => !layer || 'object' !== typeof layer || 0 === Object.keys(layer).length;

/** A CSS length the position controls may write ("20px", "-5%", "3rem"); anything else is dropped. */
const cssLength = value => {
	if ('number' === typeof value && Number.isFinite(value)) return `${value}px`;
	if ('string' !== typeof value) return '';
	const v = value.trim();
	return /^-?\d*\.?\d+(px|%|em|rem|vw|vh)?$/.test(v) ? (/[a-z%]$/.test(v) ? v : `${v}px`) : '';
};

const withUnit = size => ('number' === typeof size ? `${size}px` : cssLength(size || ''));

const isFontFamily = value => 'string' === typeof value && /^[A-Za-z][A-Za-z0-9 -]{0,50}$/.test(value);

/**
 * The class, inline style and data attributes one layer's settings come to.
 *
 * Used by both `blocks.getSaveContent.extraProps` (what is written into post_content) and
 * `editor.BlockListBlock` (what the canvas shows), so the editor and the site cannot drift.
 *
 * Must stay a PURE function of `layer`: extraProps runs again during block validation on every
 * editor load, and output that differs from what was saved marks the block invalid.
 * Defaults emit nothing, so an untouched block keeps byte-identical markup.
 *
 * Free plugin: only the free settings are written. Values that only the Pro plugin sets are ignored here.
 */
export const buildLayerProps = layer => {
	if (isEmptyLayer(layer)) {
		return { className: '', style: {}, dataAttrs: {} };
	}

	// A saved value of the wrong type (null) counts as not set, or the editor stops on that block.
	const part = key => layer[key] || {};
	const [entry, loop, hover, click, visibility, typo, position] = ['entry', 'loop', 'hover', 'click', 'visibility', 'typo', 'position'].map(part);
	const { fitContent } = layer;

	const classNames = ['smbl-layer'];
	const style = {};
	const dataAttrs = {};

	if (fitContent) {
		classNames.push('smbl-fit-content');
	}

	// Entry animation, played once by Layers/runtime.js when the block scrolls into view.
	const hasEntry = isEntryEffect(entry.effect);

	if (hasEntry) {
		dataAttrs['data-smbl-entry'] = entry.effect;

		const delay = num(entry.delay);
		if (delay) style['--smbl-anim-delay'] = `${delay}s`;
	}

	// Loop animation.
	if (isLoopEffect(loop.effect)) {
		const speed = num(loop.speed);
		if (speed) style['--smbl-loop-duration'] = `${speed}s`;

		if (hasEntry) {
			// Both need `animation-name` on the same element, so the runtime starts the loop once the entry ends.
			dataAttrs['data-smbl-loop'] = loop.effect;
		} else {
			// Nothing to wait for: pure CSS, which also works where the script never runs.
			// These names are stored in posts and Sticky Content Pro saves the same ones. Changing them would make
			// those blocks invalid, so they stay; Layers/style.scss styles them only on `.smbl-layer`.
			classNames.push('animate__animated', 'smbl-loop', `animate__${loop.effect}`);
		}
	}

	// Hover: plain CSS transitions; these carry only the numbers.
	const hasHover = ['scale', 'lift', 'fade'].includes(hover.effect);

	if (hasHover) {
		classNames.push(`smbl-hover--${hover.effect}`);

		const amount = num(hover.amount);
		if (undefined !== amount) style['--smbl-hover-amount'] = String(amount);

		const hoverSpeed = num(hover.speed);
		if (hoverSpeed) style['--smbl-hover-speed'] = `${hoverSpeed}s`;
	}

	// Click action, handled by one delegated listener in the runtime.
	if ('url' === click.action || 'scroll' === click.action) {
		classNames.push('smbl-click');
		dataAttrs['data-smbl-click'] = click.action;

		if ('url' === click.action && click.url) {
			dataAttrs['data-smbl-click-url'] = sanitizeHref(click.url);
			if (click.newTab) dataAttrs['data-smbl-click-newtab'] = 'true';
		}

		if ('scroll' === click.action && click.selector) {
			dataAttrs['data-smbl-click-selector'] = String(click.selector);
		}
	}

	// Position: absolute inside the sticky content, per device (breakpoints 1024 / 767).
	if (position.absolute) {
		classNames.push('smbl-pos-abs');

		[['desktop', ''], ['tablet', '-t'], ['mobile', '-m']].forEach(([device, suffix]) => {
			const x = cssLength(position[device]?.x);
			const y = cssLength(position[device]?.y);

			if (x) style[`--smbl-pos-x${suffix}`] = x;
			if (y) style[`--smbl-pos-y${suffix}`] = y;
		});

		const z = num(position.z);
		if (undefined !== z) style['--smbl-pos-z'] = String(Math.round(z));
	}

	// Responsive: hide written only when true, "still" only when explicitly false.
	const hideOn = visibility.hideOn || {};
	const stillOn = visibility.stillOn || {};

	['desktop', 'tablet', 'mobile'].forEach(device => {
		if (hideOn[device]) classNames.push(`smbl-hide-${device}`);
		if (false === stillOn[device]) classNames.push(`smbl-still-${device}`);
	});

	// Typography as inline style (a layer has no selector of its own); smaller screens via custom properties.
	const { fontFamily, fontCategory = 'sans-serif', fontWeight, fontSize, fontStyle, textTransform, textDecoration, lineHeight, letterSpace } = typo;

	if (isFontFamily(fontFamily) && 'Default' !== fontFamily) {
		style.fontFamily = `'${fontFamily}', ${/^[a-z-]{1,20}$/.test(fontCategory) ? fontCategory : 'sans-serif'}`;
	}

	if (fontWeight) style.fontWeight = String(fontWeight);
	if (fontStyle) style.fontStyle = String(fontStyle);
	if (textTransform) style.textTransform = String(textTransform);
	if (textDecoration) style.textDecoration = String(textDecoration);
	if (lineHeight) style.lineHeight = String(lineHeight);
	if (letterSpace) style.letterSpacing = withUnit(letterSpace) || String(letterSpace);

	const sizes = 'object' === typeof fontSize && null !== fontSize ? fontSize : { desktop: fontSize };

	if (withUnit(sizes.desktop)) style.fontSize = withUnit(sizes.desktop);
	if (withUnit(sizes.tablet)) style['--smbl-font-size-tablet'] = withUnit(sizes.tablet);
	if (withUnit(sizes.mobile)) style['--smbl-font-size-mobile'] = withUnit(sizes.mobile);

	if (style['--smbl-font-size-tablet'] || style['--smbl-font-size-mobile']) {
		classNames.push('smbl-layer-typo');
	}

	return { className: classNames.join(' '), style, dataAttrs };
};
