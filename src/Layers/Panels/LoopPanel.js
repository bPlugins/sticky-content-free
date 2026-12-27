import { __ } from '@wordpress/i18n';
import { SelectControl } from '@wordpress/components';
import { AdvertiseCard } from '../../../../bpl-tools/ProControls';
import { loopEffectOpt, loopSpeedOpt, PLAN_LINK } from '../options';
import { isEntryEffect, isLoopEffect } from '../utils';

/** Free: Pulse, Bounce and Speed. */
const LoopPanel = ({ layer, update }) => {
	const loop = layer.loop || {};
	const hasLoop = isLoopEffect(loop.effect);

	return <>
		<SelectControl
			label={__('Loop animation', 'sticky-menu-block')}
			value={hasLoop ? loop.effect : ''}
			options={loopEffectOpt}
			onChange={val => update('loop', { effect: val })}
		/>

		{hasLoop && <>
			<SelectControl
				className='mt15'
				label={__('Speed', 'sticky-menu-block')}
				value={String(loop.speed ?? 2)}
				options={loopSpeedOpt.map(o => ({ ...o, value: String(o.value) }))}
				onChange={val => update('loop', { speed: parseFloat(val) })}
			/>

			{isEntryEffect(layer.entry?.effect) && <p className='smblHint'>{__('Starts after the entry animation finishes.', 'sticky-menu-block')}</p>}
		</>}

		<AdvertiseCard className='mt15' planLink={PLAN_LINK} />
	</>;
};

export default LoopPanel;
