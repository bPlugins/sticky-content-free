import { __, sprintf } from '@wordpress/i18n';
import { PanelRow, RangeControl, ToggleControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';
import { Device, Label } from '../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit } from '../../../../bpl-tools/utils/options';
import { DEVICES } from '../options';

/** Absolute placement inside the whole section; tablet and mobile fall back to the larger screen. */
const PositionPanel = ({ layer, update, device = 'desktop' }) => {
	const position = layer.position || {};
	const current = DEVICES.find(d => d.key === device) || DEVICES[0];
	const values = position[current.key] || {};

	const setAxis = (axis, val) => update('position', {
		[current.key]: { ...values, [axis]: val || undefined }
	});

	return <>
		<ToggleControl
			label={__('Absolute position', 'sticky-menu-block')}
			checked={Boolean(position.absolute)}
			onChange={val => update('position', { absolute: val })}
			help={__('Takes the block out of the content flow and places it by X and Y inside the section.', 'sticky-menu-block')}
		/>

		{position.absolute && <>
			<PanelRow className='mt15'>
				<Label>{sprintf(__('Offset (%s)', 'sticky-menu-block'), current.label)}</Label>
				<Device />
			</PanelRow>

			<UnitControl
				className='mt10'
				label={__('From left (X)', 'sticky-menu-block')}
				labelPosition='left'
				value={values.x || ''}
				onChange={val => setAxis('x', val)}
				units={[pxUnit(), perUnit(), emUnit()]}
			/>

			<UnitControl
				className='mt10'
				label={__('From top (Y)', 'sticky-menu-block')}
				labelPosition='left'
				value={values.y || ''}
				onChange={val => setAxis('y', val)}
				units={[pxUnit(), perUnit(), emUnit()]}
			/>

			{'desktop' !== current.key && <p className='smblHint'>{__('Empty values use the larger screen\'s position.', 'sticky-menu-block')}</p>}

			<RangeControl
				className='mt15'
				label={__('Layer order (z-index)', 'sticky-menu-block')}
				value={position.z ?? 11}
				onChange={val => update('position', { z: val })}
				min={0}
				max={99}
				step={1}
				help={__('Higher numbers sit on top. The overlay is 5 and the content is 10. Inside a group or columns, the order applies within that group.', 'sticky-menu-block')}
			/>
		</>}
	</>;
};

export default PositionPanel;
