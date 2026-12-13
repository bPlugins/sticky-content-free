/**
 * Which blocks inside a Sticky Content block can carry layer settings.
 * Mirrors SMBL_Layers::INCAPABLE_BLOCKS in includes/Layers.php — keep the two lists in sync.
 */

/** The Sticky Content block itself, Video Background's section (it has its own layer system), and blocks that save no root element for extraProps to decorate. */
export const LAYER_INCAPABLE_BLOCKS = ['smb/sticky', 'vbb/video-bg', 'core/shortcode', 'core/html', 'core/freeform', 'core/missing'];

/** Whether this block type can be given layer settings at all. */
export const canCarryLayer = name => Boolean(name) && !LAYER_INCAPABLE_BLOCKS.includes(name);

/** Blocks offered the Word by Word panel (a Pro feature: the free plugin shows an upgrade card there). */
export const WORD_STAGGER_BLOCKS = ['core/heading', 'core/paragraph'];

/** Blocks offered the Number Counter panel (a Pro feature: the free plugin shows an upgrade card there). */
export const COUNTER_BLOCKS = ['core/heading', 'core/paragraph'];

export const canCarryCounter = name => COUNTER_BLOCKS.includes(name);

/** Blocks with text of their own, offered the Typography panel. */
export const TEXT_LAYER_BLOCKS = [
	'core/heading',
	'core/paragraph',
	'core/list',
	'core/list-item',
	'core/quote',
	'core/pullquote',
	'core/verse',
	'core/preformatted',
	'core/button',
	'core/post-title',
	'core/post-excerpt',
	'core/post-date',
	'core/post-author',
	'core/post-terms'
];

export const canCarryTypography = name => TEXT_LAYER_BLOCKS.includes(name);
