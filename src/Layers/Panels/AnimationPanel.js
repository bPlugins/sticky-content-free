import { __ } from '@wordpress/i18n';
import { Button, SelectControl } from '@wordpress/components';
import { ProNote } from '../../Components/Backend/ProNote';
import { entryDelayOpt, entryEffectOpt } from '../options';
import { isEntryEffect } from '../utils';

/** The block's element on the editor canvas (iframed or not). */
const getCanvasBlock = clientId => {
	const selector = `[data-block="${clientId}"]`;
	const canvas = document.querySelector('iframe[name="editor-canvas"]');

	return canvas?.contentDocument?.querySelector(selector) || document.querySelector(selector);
};

/** Plays the entry once on the canvas; the canvas otherwise keeps everything still so it stays editable. */
const previewEntry = (clientId, effect) => {
	const el = getCanvasBlock(clientId);
	if (!el || !isEntryEffect(effect)) return;

	// Finish any earlier preview first, so its listener and safety timer cannot cut this one short.
	el._smblPreviewDone?.();

	const classes = ['smbl-previewing', 'smbl-anim', `smbl-anim--${effect}`];
	el.classList.remove(...classes);
	void el.offsetWidth;
	el.classList.add(...classes);

	let timer = null;
	const done = () => {
		clearTimeout(timer);
		el.classList.remove(...classes);
		el.removeEventListener('animationend', onEnd);
		if (el._smblPreviewDone === done) el._smblPreviewDone = null;
	};
	const onEnd = e => {
		if (e.target === el) done();
	};

	el._smblPreviewDone = done;
	el.addEventListener('animationend', onEnd);
	// Safety net if the animation never fires (e.g. reduced motion).
	timer = setTimeout(done, 12000);
};

const PRESET_DELAYS = entryDelayOpt.map(o => o.value);

/** Free: the basic effects (played once, when the block scrolls into view), "Start after" presets and Preview. */
const AnimationPanel = ({ layer, update, clientId }) => {
	const entry = layer.entry || {};
	const hasEffect = isEntryEffect(entry.effect);

	return <>
		<SelectControl
			label={__('Entry animation', 'sticky-menu-block')}
			value={hasEffect ? entry.effect : ''}
			options={entryEffectOpt}
			onChange={val => update('entry', { effect: val })}
			help={hasEffect ? __('Plays once, when the block scrolls into view.', 'sticky-menu-block') : undefined}
		/>

		{hasEffect && <>
			<SelectControl
				className='stmb-mt15'
				label={__('Start after', 'sticky-menu-block')}
				value={String(PRESET_DELAYS.includes(entry.delay) ? entry.delay : 0)}
				options={entryDelayOpt.map(o => ({ ...o, value: String(o.value) }))}
				onChange={val => update('entry', { delay: parseFloat(val) || undefined })}
			/>

			<Button className='stmb-mt15' variant='secondary' onClick={() => previewEntry(clientId, entry.effect)}>
				{__('Preview animation', 'sticky-menu-block')}
			</Button>

			<p className='smblHint'>{__('Animations play on the published page. The editor stays still so the block remains editable.', 'sticky-menu-block')}</p>
		</>}

		<ProNote>{__('more entry effects, exact timing, and playing every time or repeatedly.', 'sticky-menu-block')}</ProNote>
	</>;
};

export default AnimationPanel;
