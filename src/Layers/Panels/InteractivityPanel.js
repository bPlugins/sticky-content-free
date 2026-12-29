import { __ } from '@wordpress/i18n';
import { RangeControl, SelectControl, TextControl, ToggleControl } from '@wordpress/components';
import { ProNote } from '../../Components/Backend/ProNote';
import { clickActionOpt, HOVER_RANGE, hoverEffectOpt } from '../options';

/**
 * Hover is a CSS transition (it undoes itself when the pointer leaves); click is one delegated listener.
 * Free: hover effects, amount, speed and click actions.
 */
const InteractivityPanel = ({ layer, update, blockName }) => {
	const hover = layer.hover || {};
	const click = layer.click || {};
	const range = HOVER_RANGE[hover.effect];
	const isAlreadyLink = ['core/button', 'core/buttons'].includes(blockName);

	return <>
		<SelectControl
			label={__('On hover', 'sticky-menu-block')}
			value={range ? hover.effect : ''}
			options={hoverEffectOpt}
			onChange={val => update('hover', { effect: val, amount: HOVER_RANGE[val]?.initial })}
		/>

		{range && <>
			<RangeControl
				className='stmb-mt15'
				label={range.label}
				value={hover.amount ?? range.initial}
				onChange={val => update('hover', { amount: val })}
				min={range.min}
				max={range.max}
				step={range.step}
			/>

			<RangeControl
				className='stmb-mt15'
				label={__('Speed (seconds)', 'sticky-menu-block')}
				value={hover.speed ?? 0.3}
				onChange={val => update('hover', { speed: val })}
				min={0.05}
				max={1.5}
				step={0.05}
			/>
		</>}

		<ProNote>{__('hover colours.', 'sticky-menu-block')}</ProNote>

		<SelectControl
			className='stmb-mt20'
			label={__('On click', 'sticky-menu-block')}
			value={click.action || ''}
			options={clickActionOpt}
			onChange={val => update('click', { action: val })}
			help={isAlreadyLink ? __('Buttons already link. Use this only to add a scroll or a second action.', 'sticky-menu-block') : undefined}
		/>

		{'url' === click.action && <>
			<TextControl
				className='stmb-mt15'
				label={__('Link', 'sticky-menu-block')}
				value={click.url || ''}
				onChange={val => update('click', { url: val })}
				placeholder='https://'
			/>
			<ToggleControl
				className='stmb-mt15'
				label={__('Open in a new tab', 'sticky-menu-block')}
				checked={Boolean(click.newTab)}
				onChange={val => update('click', { newTab: val })}
			/>
		</>}

		{'scroll' === click.action && <TextControl
			className='stmb-mt15'
			label={__('Section to scroll to', 'sticky-menu-block')}
			value={click.selector || ''}
			onChange={val => update('click', { selector: val })}
			placeholder='#contact'
			help={__('A CSS selector, usually the HTML anchor of a block, like #contact.', 'sticky-menu-block')}
		/>}
	</>;
};

export default InteractivityPanel;
