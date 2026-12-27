import { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';

import useWPAjax from '../../../../bpl-tools/hooks/useWPAjax';
import { checkCircleIcon, closeIcon } from '../../../../bpl-tools/Admin/utils/icons';
import '../../../../bpl-tools/Admin/Settings/style.scss';

/**
 * Settings page: the "Load Google Fonts" setting (same look as the bpl-tools Settings page).
 *
 * Off on a new site: a Google font chosen in the Typography of a block inside Sticky Content loads from Google only after an
 * administrator turns this on. A site that already showed a Google font before this setting existed
 * starts with it on (includes/class-smb-settings.php), so its blocks look the same after the update.
 * Saved by the AJAX action smbSaveGoogleFonts.
 */
const GoogleFontsSetting = ({ version, googleFonts = false, googleFontsNonce = '' }) => {
	const [enabled, setEnabled] = useState(true === googleFonts);
	const [notice, setNotice] = useState('');

	const { data, saveData, isLoading, error } = useWPAjax('smbSaveGoogleFonts', { nonce: googleFontsNonce }, false) || {};

	useEffect(() => {
		if (data) {
			setEnabled(true === data.enabled);
			setNotice(data.message || '');
			const t = setTimeout(() => setNotice(''), 4000);
			return () => clearTimeout(t);
		}
	}, [data]);

	useEffect(() => {
		if (error) {
			setNotice(__('Failed to save setting.', 'sticky-menu-block'));
		}
	}, [error]);

	const toggle = () => {
		if (isLoading || !saveData) {
			return;
		}
		setNotice('');
		saveData({ enabled: String(!enabled) });
	};

	return <div className='bPlDashboardSettings smbSettings'>
		<header className='settingsHero'>
			<span className='settingsEyebrow'>{__('Settings', 'sticky-menu-block')}</span>
			<h1>{__('Manage plugin preferences', 'sticky-menu-block')}</h1>
			<p>{__('Control how Sticky Content behaves on your site.', 'sticky-menu-block')}</p>
		</header>

		<section className='settingsCard'>
			<header className='settingsCardHead'>
				<div>
					<h2>{__('Load Google Fonts', 'sticky-menu-block')}</h2>
					<p>{__('When this is on, a Google font chosen in the Typography of a block inside Sticky Content is loaded from Google Fonts (fonts.googleapis.com and fonts.gstatic.com) on the pages that show the block and in the editor. Each visitor\'s browser then sends its IP address and the requested font to Google. When it is off, nothing is loaded from Google and the text uses the font only if the theme or the visitor\'s device has it.', 'sticky-menu-block')}</p>
				</div>
			</header>

			<footer className='settingsCardFoot'>
				<div className='toggleRow'>
					<label className='settingsToggle'>
						<input
							type='checkbox'
							checked={enabled}
							onChange={toggle}
							disabled={isLoading}
							aria-label={__('Load Google Fonts', 'sticky-menu-block')}
						/>
						<span className='toggleSlider' />
					</label>

					<div className='toggleLabel'>
						<strong>{enabled ? __('Google Fonts are ON', 'sticky-menu-block') : __('Google Fonts are OFF', 'sticky-menu-block')}</strong>
						<span>{enabled ? __('Chosen fonts load from Google', 'sticky-menu-block') : __('Nothing is loaded from Google', 'sticky-menu-block')}</span>
					</div>
				</div>

				{isLoading && <span className='settingsSaving'>{__('Saving…', 'sticky-menu-block')}</span>}
				{version && <span className='settingsVer'>v{version}</span>}
			</footer>
		</section>

		{notice && <div className='settingsToast success' role='status'>
			{checkCircleIcon}
			<span>{notice}</span>
			<button onClick={() => setNotice('')} aria-label={__('Dismiss', 'sticky-menu-block')}>
				{closeIcon}
			</button>
		</div>}
	</div>;
};

export default GoogleFontsSetting;
