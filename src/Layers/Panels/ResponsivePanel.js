import { __, sprintf } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import { DEVICES } from '../options';

/** Per-device hide and no-motion flags, as plain classes; breakpoints are SMBL's (1024 / 767). */
const ResponsivePanel = ({ layer, update }) => {
	const visibility = layer.visibility || {};
	const hideOn = visibility.hideOn || {};
	const stillOn = visibility.stillOn || {};

	const setFlag = (map, key, value) => update('visibility', {
		[map]: { ...(visibility[map] || {}), [key]: value }
	});

	const hasMotion = Boolean(layer.entry?.effect || layer.loop?.effect || layer.hover?.effect);

	return <>
		{DEVICES.map(({ key, label }, index) => <ToggleControl
			key={key}
			className={index ? 'stmb-mt15' : ''}
			/* translators: %s: Desktop, Tablet or Mobile. */
			label={sprintf(__('Hide on %s', 'sticky-menu-block'), label)}
			checked={Boolean(hideOn[key])}
			onChange={val => setFlag('hideOn', key, val)}
		/>)}

		{hasMotion && DEVICES.map(({ key, label }) => <ToggleControl
			key={`motion-${key}`}
			className='stmb-mt15'
			/* translators: %s: Desktop, Tablet or Mobile. */
			label={sprintf(__('Animate on %s', 'sticky-menu-block'), label)}
			checked={false !== stillOn[key]}
			onChange={val => setFlag('stillOn', key, val)}
			disabled={Boolean(hideOn[key])}
		/>)}

		<p className='smblHint'>{__('Hidden blocks stay visible (faded) in the editor so you can still edit them.', 'sticky-menu-block')}</p>
	</>;
};

export default ResponsivePanel;
