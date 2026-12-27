import { __ } from '@wordpress/i18n';

import './post.scss';

window.smbCopyAdminShortcode = id => {
	var input = document.querySelector('#bPlAdminShortcode-' + id + ' input');
	var tooltip = document.querySelector('#bPlAdminShortcode-' + id + ' .smbTooltip');
	input.select();
	input.setSelectionRange(0, 30);
	document.execCommand('copy');
	tooltip.innerHTML = __('Copied Successfully!', 'sticky-menu-block');
	setTimeout(() => {
		tooltip.innerHTML = __('Copy To Clipboard', 'sticky-menu-block');
	}, 1500);
}