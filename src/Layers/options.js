import { __ } from '@wordpress/i18n';

import { PRICING_URL } from '../utils/pricingUrl';

/** Where the upgrade cards (AdvertiseCard) in the layer panels point. */
export const PLAN_LINK = PRICING_URL;

/*
 * Free plugin: only the free layer options live here. Pro options (rotate / spin / flip entries, every-time and
 * repeat play, fine-tune timing, more loop effects, loop count, Word by Word, Number Counter, hover colours)
 * are replaced by an AdvertiseCard in the panels and are ignored by the runtime.
 */

/** Effect names are animate.css-style names without the `animate__` prefix; keyframes are in Layers/style.scss.
 * Keep in step with ENTRY_EFFECTS / LOOP_EFFECTS in ./utils.js. */
export const entryEffectOpt = [
	{ label: __('None', 'sticky-menu-block'), value: '' },
	{ label: __('Fade In', 'sticky-menu-block'), value: 'fadeIn' },
	{ label: __('Fade In Up', 'sticky-menu-block'), value: 'fadeInUp' },
	{ label: __('Fade In Down', 'sticky-menu-block'), value: 'fadeInDown' },
	{ label: __('Fade In Left', 'sticky-menu-block'), value: 'fadeInLeft' },
	{ label: __('Fade In Right', 'sticky-menu-block'), value: 'fadeInRight' },
	{ label: __('Zoom In', 'sticky-menu-block'), value: 'zoomIn' },
	{ label: __('Slide In Up', 'sticky-menu-block'), value: 'slideInUp' },
	{ label: __('Slide In Down', 'sticky-menu-block'), value: 'slideInDown' },
	{ label: __('Slide In Left', 'sticky-menu-block'), value: 'slideInLeft' },
	{ label: __('Slide In Right', 'sticky-menu-block'), value: 'slideInRight' },
	{ label: __('Bounce In', 'sticky-menu-block'), value: 'bounceIn' },
	{ label: __('Flip In', 'sticky-menu-block'), value: 'flipInX' }
];

/** "Start after" presets. */
export const entryDelayOpt = [
	{ label: __('None', 'sticky-menu-block'), value: 0 },
	{ label: '0.2s', value: 0.2 },
	{ label: '0.5s', value: 0.5 },
	{ label: '1s', value: 1 }
];

export const loopEffectOpt = [
	{ label: __('None', 'sticky-menu-block'), value: '' },
	{ label: __('Pulse', 'sticky-menu-block'), value: 'pulse' },
	{ label: __('Bounce', 'sticky-menu-block'), value: 'bounce' }
];

export const loopSpeedOpt = [
	{ label: __('Slow', 'sticky-menu-block'), value: 3 },
	{ label: __('Normal', 'sticky-menu-block'), value: 2 },
	{ label: __('Fast', 'sticky-menu-block'), value: 1.2 }
];

export const hoverEffectOpt = [
	{ label: __('None', 'sticky-menu-block'), value: '' },
	{ label: __('Grow', 'sticky-menu-block'), value: 'scale' },
	{ label: __('Lift', 'sticky-menu-block'), value: 'lift' },
	{ label: __('Fade', 'sticky-menu-block'), value: 'fade' }
];

/** What each hover effect's number means, and its sensible range. */
export const HOVER_RANGE = {
	scale: { label: __('Amount', 'sticky-menu-block'), min: 1, max: 1.4, step: 0.01, initial: 1.05 },
	lift: { label: __('Distance (px)', 'sticky-menu-block'), min: 2, max: 24, step: 1, initial: 6 },
	fade: { label: __('Opacity', 'sticky-menu-block'), min: 0.2, max: 1, step: 0.05, initial: 0.7 }
};

export const clickActionOpt = [
	{ label: __('Nothing', 'sticky-menu-block'), value: '' },
	{ label: __('Open a link', 'sticky-menu-block'), value: 'url' },
	{ label: __('Scroll to a section', 'sticky-menu-block'), value: 'scroll' }
];

export const DEVICES = [
	{ key: 'desktop', label: __('Desktop', 'sticky-menu-block') },
	{ key: 'tablet', label: __('Tablet', 'sticky-menu-block') },
	{ key: 'mobile', label: __('Mobile', 'sticky-menu-block') }
];
