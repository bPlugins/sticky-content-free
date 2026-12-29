import { addFilter } from '@wordpress/hooks';
import { canCarryLayer } from './allowedLayerBlocks';

/**
 * Adds `stmbLayer` to every layer-capable block type. Empty by default, so every existing block (inside or
 * outside a Sticky Content block) saves exactly what it did before. PHP twin: StickyMenuBlock_Layers::addAttribute().
 * Own attribute name, so it never touches Video Background's `vbbLayer` when both plugins are active.
 */
addFilter('blocks.registerBlockType', 'smbl/layer-attributes', (settings, name) => {
	if (!canCarryLayer(name) || settings?.attributes?.stmbLayer) {
		return settings;
	}

	return { ...settings, attributes: { ...settings.attributes, stmbLayer: { type: 'object', default: {} } } };
});

/**
 * Builds before the 2.1.0 release saved these settings as `smbLayer`. They are read under the new name, so such a
 * block stays valid and keeps its settings; it is written with the new name the next time the post is saved.
 */
addFilter('blocks.getBlockAttributes', 'smbl/layer-old-name', (blockAttributes, blockType, innerHTML, saved) => {
	const old = saved?.smbLayer;

	if (!old || 'object' !== typeof old || saved.stmbLayer || !canCarryLayer(blockType?.name)) {
		return blockAttributes;
	}

	return { ...blockAttributes, stmbLayer: old };
});
