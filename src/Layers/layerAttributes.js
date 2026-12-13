import { addFilter } from '@wordpress/hooks';
import { canCarryLayer } from './allowedLayerBlocks';

/**
 * Adds `smbLayer` to every layer-capable block type. Empty by default, so every existing block (inside or
 * outside a Sticky Content block) saves exactly what it did before. PHP twin: SMBL_Layers::addAttribute().
 * Own attribute name, so it never touches Video Background's `vbbLayer` when both plugins are active.
 */
addFilter('blocks.registerBlockType', 'smbl/layer-attributes', (settings, name) => {
	if (!canCarryLayer(name) || settings?.attributes?.smbLayer) {
		return settings;
	}

	return { ...settings, attributes: { ...settings.attributes, smbLayer: { type: 'object', default: {} } } };
});
