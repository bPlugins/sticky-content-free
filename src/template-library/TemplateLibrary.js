import { __ } from '@wordpress/i18n';
import { useState, useRef, useLayoutEffect, cloneElement } from '@wordpress/element';

import BPLTemplateLibrary from '../../../bpl-tools/TemplateLibrary';

import { stickyIcon } from '../utils/icons';

/** Wiring for bpl-tools TemplateLibrary; `prefix` must match the smb_* AJAX actions and option in includes/Templates/Templates.php. */

/** The logo carries `smbTplLogo`, so style.scss can find our modal inside the body portal every bpl-tools library shares. */
const logo = cloneElement(stickyIcon, { className: 'bPlBlockIcon smbTplLogo' });

/** A lookalike button until clicked: the shared component fetches on mount, so it only mounts on demand. */
const TemplateLibrary = () => {
	const [opened, setOpened] = useState(false);

	if (!opened) {
		return <button className='bPlTemplatesButton' onClick={() => setOpened(true)}>
			{logo}
			{__('Sticky Content Templates', 'sticky-menu')}
		</button>;
	}

	return <Library />;
};

/**
 * Mounts the real library and presses its button once (layout effect, so there is no flash).
 * The patterns are bundled with the plugin (no outside server), so no `consent` prop is needed.
 * Pro patterns come without `original_content`, so the library's default `canImport` shows them
 * with "Get Access", linking to the pricing page.
 */
const Library = () => {
	const { nonce = '', pricingUrl = '/wp-admin/admin.php?page=sticky-content-dashboard#/pricing' } = window.smbTemplateLibrary || {};
	const ref = useRef();

	useLayoutEffect(() => {
		ref.current?.querySelector('.bPlTemplatesButton')?.click();
	}, []);

	return <div ref={ref} style={{ display: 'contents' }}><BPLTemplateLibrary
		prefix='smb'
		logo={logo}
		buttonLabel={__('Sticky Content Templates', 'sticky-menu')}
		modalTitle={__('Sticky Content Templates', 'sticky-menu')}

		// One tab: each template is one ready-made sticky bar (or a sticky sidebar layout).
		types={['patterns']}
		perPage={9}

		pricingUrl={pricingUrl}

		ajaxActionMain='smb_templates_main'
		ajaxActionTemplates='smb_templates'
		ajaxActionImport='smb_template_import'
		ajaxActionCounts='smb_template_counts'

		nonce={nonce}
	/></div>;
};

export default TemplateLibrary;
