import { __ } from '@wordpress/i18n';

import './post.scss';

window.stmbCopyAdminShortcode = id => {
	var input = document.querySelector('#stmbAdminShortcode-' + id + ' input');
	var tooltip = document.querySelector('#stmbAdminShortcode-' + id + ' .stmbTooltip');
	input.select();
	input.setSelectionRange(0, 30);
	document.execCommand('copy');
	tooltip.textContent = __('Copied Successfully!', 'sticky-menu-block');
	setTimeout(() => {
		tooltip.textContent = __('Copy To Clipboard', 'sticky-menu-block');
	}, 1500);
}