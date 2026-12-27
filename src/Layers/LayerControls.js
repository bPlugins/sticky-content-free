import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { InspectorControls } from '@wordpress/block-editor';
import { ToggleControl } from '@wordpress/components';

import { AdvertiseCard } from '../../../bpl-tools/ProControls';
import { AccordionGroup, PanelBody } from './AccordionPanel';
import { canCarryCounter, canCarryLayer, canCarryTypography, WORD_STAGGER_BLOCKS } from './allowedLayerBlocks';
import { PLAN_LINK } from './options';
import TypographyPanel from './Panels/TypographyPanel';
import AnimationPanel from './Panels/AnimationPanel';
import LoopPanel from './Panels/LoopPanel';
import InteractivityPanel from './Panels/InteractivityPanel';
import PositionPanel from './Panels/PositionPanel';
import ResponsivePanel from './Panels/ResponsivePanel';

/**
 * Layer panels, shown only on blocks that sit (at any depth) inside a Sticky Content block (`smb/sticky`).
 * Not inside a Video Background section (`vbb/video-bg`): that plugin shows its own panels there,
 * so the two panel sets never appear together.
 *
 * Free plugin: the free controls are in the panels; where Pro controls would be, an AdvertiseCard is shown.
 */
const withLayerControls = createHigherOrderComponent(BlockEdit => props => {
	const { name, clientId, attributes, setAttributes, isSelected } = props;

	const { isInsideSection, device } = useSelect(select => {
		const { getBlockParentsByBlockName } = select('core/block-editor');
		const inside = canCarryLayer(name)
			&& getBlockParentsByBlockName(clientId, 'smb/sticky').length > 0
			&& 0 === getBlockParentsByBlockName(clientId, 'vbb/video-bg').length;

		return {
			isInsideSection: inside,
			device: inside ? (select('core/editor')?.getDeviceType?.() || 'Desktop').toLowerCase() : 'desktop'
		};
	}, [name, clientId]);

	if (!isInsideSection) {
		return <BlockEdit {...props} />;
	}

	const layer = attributes?.smbLayer || {};
	const badge = __('New', 'sticky-menu-block');

	/** `replace` for controls that return their whole value (Typography), where cleared means absent. */
	const update = (section, changes, replace = false) => setAttributes({
		smbLayer: { ...layer, [section]: replace ? changes : { ...(layer[section] || {}), ...changes } }
	});

	const panelProps = { layer, update, blockName: name, clientId, device };

	return <>
		<BlockEdit {...props} />

		{/* Only while selected, or every block's panels would pile into the sidebar. */}
		{isSelected && <InspectorControls>
			<AccordionGroup>
				{canCarryTypography(name) && <PanelBody title={__('Typography', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<TypographyPanel {...panelProps} />
				</PanelBody>}

				<PanelBody title={__('Animation', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<AnimationPanel {...panelProps} />
				</PanelBody>

				<PanelBody title={__('Loop Animation', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<LoopPanel {...panelProps} />
				</PanelBody>

				{/* Pro features: the upgrade card only. */}
				{WORD_STAGGER_BLOCKS.includes(name) && <PanelBody title={__('Word by Word', 'sticky-menu-block')} initialOpen={false} badge={__('Pro', 'sticky-menu-block')}>
					<AdvertiseCard planLink={PLAN_LINK} />
				</PanelBody>}

				{canCarryCounter(name) && <PanelBody title={__('Number Counter', 'sticky-menu-block')} initialOpen={false} badge={__('Pro', 'sticky-menu-block')}>
					<AdvertiseCard planLink={PLAN_LINK} />
				</PanelBody>}

				<PanelBody title={__('Hover & Click', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<InteractivityPanel {...panelProps} />
				</PanelBody>

				<PanelBody title={__('Layout & Sizing', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<ToggleControl
						label={__('Fit to Content', 'sticky-menu-block')}
						checked={Boolean(layer.fitContent)}
						onChange={val => update('fitContent', val, true)}
						help={__('Shrinks the block to hug its content instead of stretching full width.', 'sticky-menu-block')}
					/>
				</PanelBody>

				<PanelBody title={__('Position', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<PositionPanel {...panelProps} />
				</PanelBody>

				<PanelBody title={__('Responsive', 'sticky-menu-block')} initialOpen={false} badge={badge}>
					<ResponsivePanel {...panelProps} />
				</PanelBody>
			</AccordionGroup>
		</InspectorControls>}
	</>;
}, 'withSmblLayerControls');

addFilter('editor.BlockEdit', 'smbl/layer-controls', withLayerControls);
